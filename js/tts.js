/*
 * Giọng đọc AI Kokoro (mã nguồn mở, miễn phí) — tạo âm thanh cho từng câu rồi lưu lại để đọc ngay lần sau.
 *  - Máy "tạo giọng" (mặc định: máy tính) chạy mô hình trong js/kokoro-worker.js, nén MP3 rồi lưu
 *    vào máy (IndexedDB) và vào tài khoản (Firestore users/{uid}/tts/{khoá}).
 *  - Máy khác (iPhone) chỉ tải file MP3 từ tài khoản về. Câu chưa có → app tạm đọc bằng giọng của máy.
 * Khoá của một câu = <giọng>-<mã băm của câu> → sửa câu thì tự tạo lại, câu giống nhau dùng chung.
 */
(function (root) {
  "use strict";
  const VOICES = [
    { id: "af_heart", name: "Heart", desc: "Nữ · giọng Mỹ · tự nhiên nhất" },
    { id: "af_bella", name: "Bella", desc: "Nữ · giọng Mỹ · ấm, rõ" },
    { id: "bf_emma", name: "Emma", desc: "Nữ · giọng Anh" },
    { id: "am_michael", name: "Michael", desc: "Nam · giọng Mỹ" },
    { id: "am_puck", name: "Puck", desc: "Nam · giọng Mỹ · trẻ" }
  ];
  const SAMPLE = "Hi! I feel happy to help you practice your English every day.";
  const LAME = "https://cdnjs.cloudflare.com/ajax/libs/lamejs/1.2.1/lame.min.js";
  const MOBILE = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const CAN_GEN = typeof Worker !== "undefined" && /^https?:$/.test(location.protocol) && typeof WebAssembly === "object";
  const LOADED_FLAG = "chunking-tts-loaded"; // máy này đã từng tải xong mô hình (không đồng bộ)
  const script = document.currentScript;
  const WORKER_URL = script ? new URL("kokoro-worker.js" + new URL(script.src).search, script.src).href : "js/kokoro-worker.js";
  const IDLE_STOP = 5 * 60 * 1000; // rảnh 5 phút → tắt mô hình cho nhẹ máy

  const norm = s => String(s || "").replace(/\s+/g, " ").trim();
  function hash(str) { // cyrb53
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  const keyOf = (voice, text) => voice + "-" + hash(norm(text));
  const later = (ms, v) => new Promise(r => setTimeout(() => r(v), ms));
  const withTimeout = (p, ms, v) => Promise.race([p, later(ms, v)]);
  const toBuf = u8 => u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength);
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } };

  // ---------- Lưu trong máy (IndexedDB) ----------
  // bản ghi = { a: ArrayBuffer (mp3), d: độ dài ms, t: câu, v: giọng, u: 1 nếu đã lên tài khoản }
  let dbp = null;
  function idb() {
    if (!dbp) dbp = new Promise(res => {
      try {
        const rq = indexedDB.open("chunking-tts", 1);
        rq.onupgradeneeded = () => rq.result.createObjectStore("clips");
        rq.onsuccess = () => res(rq.result);
        rq.onerror = () => res(null);
      } catch (e) { res(null); }
    });
    return dbp;
  }
  async function idbReq(mode, fn) {
    const db = await idb();
    if (!db) return undefined;
    return new Promise(res => {
      try {
        const rq = fn(db.transaction("clips", mode).objectStore("clips"));
        rq.onsuccess = () => res(rq.result);
        rq.onerror = () => res(undefined);
      } catch (e) { res(undefined); }
    });
  }
  const idbGet = k => idbReq("readonly", s => s.get(k));
  const idbPut = (k, v) => idbReq("readwrite", s => s.put(v, k));
  async function idbNotUploaded() {
    const db = await idb();
    if (!db) return [];
    return new Promise(res => {
      const out = [];
      try {
        const rq = db.transaction("clips").objectStore("clips").openCursor();
        rq.onsuccess = () => {
          const c = rq.result;
          if (!c) return res(out);
          if (!c.value.u && c.value.t) out.push(c.key);
          c.continue();
        };
        rq.onerror = () => res(out);
      } catch (e) { res(out); }
    });
  }

  const have = new Set();       // khoá đã có trong máy
  const ready = idbReq("readonly", s => s.getAllKeys()).then(ks => { (ks || []).forEach(k => have.add(k)); emit(); });
  async function save(k, rec) {
    if ((await idbPut(k, rec)) !== undefined) have.add(k);
  }

  // Bộ nhớ tạm: khoá → { url, d } (giữ ~80 câu gần nhất)
  const mem = new Map();
  function remember(k, rec) {
    if (mem.has(k)) return mem.get(k);
    const c = { url: URL.createObjectURL(new Blob([rec.a], { type: "audio/mpeg" })), d: rec.d };
    mem.set(k, c);
    if (mem.size > 80) {
      const [old, v] = mem.entries().next().value;
      URL.revokeObjectURL(v.url);
      mem.delete(old);
    }
    return c;
  }

  // ---------- Tài khoản (Firestore, qua js/sync.js) ----------
  let cloud = "unknown"; // ok | off (chưa đăng nhập) | denied (quy tắc Firebase chưa cho) | unknown
  const cloudMiss = new Set(); // khoá đã biết là chưa có trên tài khoản (trong lần mở app này)
  let deniedAt = 0; // bị từ chối → 2 phút sau thử lại (vd. vừa sửa quy tắc Firebase)
  const hasCloud = () => (cloud !== "denied" || Date.now() - deniedAt > 120000) && root.Sync && Sync.ttsGet;
  function noteErr(e) {
    if (e && e.code === "permission-denied") { cloud = "denied"; deniedAt = Date.now(); emit(); }
  }
  async function cloudGet(k) {
    if (!hasCloud()) return undefined;
    try {
      const r = await Sync.ttsGet(k);
      cloud = r === undefined ? "off" : "ok";
      return r;
    } catch (e) { noteErr(e); return undefined; }
  }
  function upload(k, rec) {
    if (!hasCloud()) return Promise.resolve(false);
    return Sync.ttsPut(k, { t: rec.t, v: rec.v, d: rec.d, a: new Uint8Array(rec.a) }).then(ok => {
      cloud = ok ? "ok" : "off";
      if (ok) { rec.u = 1; idbPut(k, rec); }
      return ok;
    }).catch(e => { noteErr(e); return false; });
  }
  // Câu tạo lúc chưa đăng nhập / quy tắc chưa cho → đẩy bù lên tài khoản
  let syncingUp = false;
  async function syncUp() {
    if (syncingUp || !hasCloud()) return;
    syncingUp = true;
    try {
      for (const k of await idbNotUploaded()) {
        const rec = await idbGet(k);
        if (rec && !(await upload(k, rec))) break;
      }
    } finally { syncingUp = false; }
  }

  // ---------- Mô hình Kokoro (worker) ----------
  let genHere = false, engine = "idle", engineErr = "", prog = null, device = "";
  let worker = null, engineP = null, msgId = 0, idleTimer = 0;
  const waits = new Map();
  function killWorker() {
    if (worker) worker.terminate();
    worker = null;
    waits.forEach(w => w.reject(new Error("stopped")));
    waits.clear();
  }
  function call(msg) {
    return new Promise((resolve, reject) => {
      const id = ++msgId;
      waits.set(id, { resolve, reject });
      worker.postMessage(Object.assign({ id }, msg));
    });
  }
  function boot(conf) {
    killWorker();
    device = conf.device;
    worker = new Worker(WORKER_URL, { type: "module" });
    worker.onmessage = e => {
      const d = e.data || {};
      if (d.type === "progress") { prog = { loaded: d.loaded, total: d.total }; emit(); return; }
      const w = waits.get(d.id);
      if (!w) return;
      waits.delete(d.id);
      if (d.type === "error") w.reject(new Error(d.message)); else w.resolve(d);
    };
    worker.onerror = e => {
      e.preventDefault();
      waits.forEach(w => w.reject(new Error(e.message || "Không chạy được mô hình")));
      waits.clear();
    };
    return call({ type: "load", device: conf.device, dtype: conf.dtype });
  }
  function startEngine() {
    if (engineP) return engineP;
    engine = "loading"; engineErr = ""; prog = null;
    emit();
    engineP = (async () => {
      let gpu = false;
      if (!MOBILE && navigator.gpu) {
        try { gpu = !!(await navigator.gpu.requestAdapter()); } catch (e) { /* không có GPU */ }
      }
      try {
        await boot(gpu ? { device: "webgpu", dtype: "fp32" } : { device: "wasm", dtype: "q8" });
      } catch (e) {
        if (!gpu) throw e;
        await boot({ device: "wasm", dtype: "q8" }); // GPU lỗi → chạy bằng CPU (chậm hơn)
      }
      engine = "ready"; prog = null;
      lsSet(LOADED_FLAG, "1");
      emit();
    })();
    engineP.catch(e => {
      engine = "error"; engineErr = String((e && e.message) || e); engineP = null;
      killWorker();
      emit();
    });
    return engineP;
  }
  function stopEngine() {
    killWorker();
    engineP = null;
    if (engine !== "error") engine = "idle";
    emit();
  }

  let lameP = null;
  function lame() {
    if (root.lamejs) return Promise.resolve(root.lamejs);
    return lameP || (lameP = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = LAME;
      s.onload = () => res(root.lamejs);
      s.onerror = () => { lameP = null; rej(new Error("Không tải được bộ nén MP3")); };
      document.head.appendChild(s);
    }));
  }
  async function toMp3(pcm, rate) {
    const L = await lame();
    const enc = new L.Mp3Encoder(1, rate, 48);
    const n = pcm.length, i16 = new Int16Array(n);
    for (let i = 0; i < n; i++) { const v = pcm[i]; i16[i] = v <= -1 ? -32768 : v >= 1 ? 32767 : (v * 32767) | 0; }
    const parts = [];
    for (let i = 0; i < n; i += 1152) { const b = enc.encodeBuffer(i16.subarray(i, i + 1152)); if (b.length) parts.push(b); }
    parts.push(enc.flush());
    return new Blob(parts).arrayBuffer();
  }
  async function generate(text, voice) {
    await startEngine();
    const r = await call({ type: "gen", text, voice });
    return { a: await toMp3(r.pcm, r.rate), d: Math.round((r.pcm.length / r.rate) * 1000) };
  }

  // ---------- Hàng đợi: lấy từ tài khoản → không có thì tạo (nếu máy này được tạo) ----------
  const jobs = new Map();
  let queue = [], pumping = false, current = null;
  function enqueue(text, voice, prio) {
    const k = keyOf(voice, text);
    let j = jobs.get(k);
    if (j) { if (prio > j.prio) j.prio = prio; return j.p; }
    j = { k, text: norm(text), voice, prio };
    j.p = new Promise(r => { j.done = r; });
    jobs.set(k, j);
    queue.push(j);
    pump();
    emit();
    return j.p;
  }
  async function runJob(j) {
    if (have.has(j.k)) { const r = await idbGet(j.k); if (r) return r; have.delete(j.k); }
    if (!cloudMiss.has(j.k)) {
      const r = await withTimeout(cloudGet(j.k), 10000, undefined);
      if (r && r.a) {
        const rec = { a: toBuf(r.a), d: r.d, t: j.text, v: j.voice, u: 1 };
        await save(j.k, rec);
        return rec;
      }
      if (r === null) cloudMiss.add(j.k);
    }
    if (!genHere || engine === "error") return null;
    const g = await generate(j.text, j.voice);
    const rec = { a: g.a, d: g.d, t: j.text, v: j.voice, u: 0 };
    await save(j.k, rec);
    upload(j.k, rec);
    return rec;
  }
  async function pump() {
    if (pumping) return;
    pumping = true;
    clearTimeout(idleTimer);
    await ready;
    while (queue.length) {
      queue.sort((a, b) => b.prio - a.prio);
      const j = queue.shift();
      current = j;
      let rec = null;
      try { rec = await runJob(j); } catch (e) { console.warn("Giọng đọc:", e); }
      jobs.delete(j.k);
      current = null;
      j.done(rec);
      emit();
    }
    pumping = false;
    emit();
    if (engine === "ready") idleTimer = setTimeout(() => { if (!pumping) stopEngine(); }, IDLE_STOP);
  }

  // ---------- Sự kiện trạng thái (gom lại, tối đa ~5 lần / giây) ----------
  const listeners = new Set();
  let emitTimer = 0;
  function emit() {
    if (emitTimer) return;
    emitTimer = setTimeout(() => { emitTimer = 0; const s = status(); listeners.forEach(fn => { try { fn(s); } catch (e) { console.error(e); } }); }, 200);
  }
  function status() {
    return {
      genHere, canGen: CAN_GEN, mobile: MOBILE, engine, engineErr, prog, device,
      firstLoad: !lsGet(LOADED_FLAG),
      modelMB: !MOBILE && navigator.gpu ? 330 : 90,
      queue: queue.length + (current ? 1 : 0), cloud
    };
  }

  root.Tts = {
    VOICES, SAMPLE,
    genDefault: CAN_GEN && !MOBILE,
    status,
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    // Bật / tắt việc tạo giọng trên máy này
    setGenerate(on) {
      genHere = !!on && CAN_GEN;
      if (!genHere) stopEngine();
      else if (queue.length) pump();
      emit();
    },
    retry() { if (engine === "error") { engine = "idle"; engineErr = ""; } if (queue.length) pump(); emit(); },
    // Âm thanh của một câu → { url, d } hoặc null (chưa có: app tạm đọc bằng giọng của máy, phần chạy nền tạo / tải sau)
    async clip(text, voice) {
      const k = keyOf(voice, text);
      if (mem.has(k)) return mem.get(k);
      await ready;
      if (have.has(k)) { const r = await idbGet(k); if (r) return remember(k, r); have.delete(k); }
      // Hỏi thẳng tài khoản (không chờ hàng đợi — có thể đang bận tải mô hình)
      if (!cloudMiss.has(k) && !jobs.has(k)) {
        const r = await withTimeout(cloudGet(k), 3000, undefined);
        if (r && r.a) {
          const rec = { a: toBuf(r.a), d: r.d, t: norm(text), v: voice, u: 1 };
          save(k, rec);
          return remember(k, rec);
        }
        if (r === null) cloudMiss.add(k);
      }
      if (!genHere) return null;
      const p = enqueue(text, voice, 3); // tạo ngay khi mô hình đã sẵn sàng, không thì để lần sau
      if (engine !== "ready") return null;
      const r = await withTimeout(p, 12000, null);
      return r ? remember(k, r) : null;
    },
    // Chuẩn bị trước (chạy nền): prio cao làm trước
    want(texts, voice, prio = 1) {
      texts.forEach(t => { if (norm(t) && !have.has(keyOf(voice, t))) enqueue(t, voice, prio); });
    },
    count(texts, voice) { return texts.filter(t => have.has(keyOf(voice, t))).length; },
    syncUp,
    // Đăng xuất: xoá âm thanh lưu trong máy
    clearLocal() {
      queue = []; jobs.clear(); have.clear(); cloudMiss.clear();
      mem.forEach(v => URL.revokeObjectURL(v.url)); mem.clear();
      idbReq("readwrite", s => s.clear());
      emit();
    }
  };
})(window);
