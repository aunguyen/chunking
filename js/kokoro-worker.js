/*
 * Worker chạy mô hình Kokoro (giọng đọc AI mã nguồn mở) ngay trong trình duyệt — không chặn giao diện.
 * Nhận { id, type: "load" | "gen", text, voice } → trả { id, type: "ready" | "audio" | "error" } và { type: "progress" }.
 * Máy tính có GPU: bản fp32 (~330 MB, nhanh) · còn lại: bản q8 (~90 MB, chạy bằng CPU, chậm hơn).
 * File mô hình tải từ Hugging Face một lần rồi tự lưu vào IndexedDB (chia 32 MB / phần) —
 * bộ nhớ đệm mặc định của trình duyệt không lưu nổi file lớn như vậy.
 */
const KOKORO = "https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js";
const MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX";
const BIG = /\/onnx\/[^/?#]+\.onnx(?:[?#]|$)/;
const PART = 32 * 1024 * 1024;

// ---------- Kho mô hình riêng (IndexedDB) ----------
let dbp = null;
function db() {
  return dbp || (dbp = new Promise((res, rej) => {
    const rq = indexedDB.open("chunking-model", 1);
    rq.onupgradeneeded = () => { rq.result.createObjectStore("meta"); rq.result.createObjectStore("parts"); };
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => rej(rq.error);
  }));
}
function req(store, mode, fn) {
  return db().then(d => new Promise((res, rej) => {
    const tx = d.transaction(store, mode);
    const r = fn(tx.objectStore(store));
    tx.oncomplete = () => res(r.result);
    tx.onerror = tx.onabort = () => rej(tx.error);
  }));
}
const keyOf = url => url.split("?")[0];
async function modelGet(url) {
  try {
    const k = keyOf(url);
    const m = await req("meta", "readonly", s => s.get(k));
    if (!m) return null;
    const parts = [];
    for (let i = 0; i < m.parts; i++) {
      const p = await req("parts", "readonly", s => s.get(k + "#" + i));
      if (!p) return null;
      parts.push(p);
    }
    const blob = new Blob(parts);
    return blob.size === m.size ? blob : null;
  } catch (e) { return null; }
}
async function modelSave(url, stream) {
  const k = keyOf(url), reader = stream.getReader();
  let buf = [], len = 0, n = 0, size = 0;
  const flush = async () => {
    if (!len) return;
    const blob = new Blob(buf);
    buf = []; len = 0;
    await req("parts", "readwrite", s => s.put(blob, k + "#" + n));
    n++;
  };
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf.push(value); len += value.byteLength; size += value.byteLength;
      if (len >= PART) await flush();
    }
    await flush();
    await req("meta", "readwrite", s => s.put({ parts: n, size, at: Date.now() }, k)); // ghi xong hết mới đánh dấu
  } catch (e) { /* không lưu được → lần sau tải lại */ }
}

// Tải file mô hình: có trong kho → lấy ra · chưa có → tải mạng, vừa tải vừa cất vào kho
const netFetch = self.fetch.bind(self);
self.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (!BIG.test(url)) return netFetch(input, init);
  const hit = await modelGet(url);
  if (hit) return new Response(hit, { status: 200, headers: { "content-length": String(hit.size) } });
  const res = await netFetch(input, init);
  if (!res.ok || !res.body) return res;
  const [mine, theirs] = res.body.tee();
  modelSave(url, mine);
  return new Response(theirs, { status: res.status, statusText: res.statusText, headers: res.headers });
};
// Không để thư viện cất thêm bản thứ hai của file mô hình vào bộ nhớ đệm của trình duyệt
if (self.caches) {
  const open = caches.open.bind(caches);
  caches.open = async name => {
    const c = await open(name);
    if (name !== "transformers-cache") return c;
    return {
      match: (r, o) => c.match(r, o),
      put: (r, res) => (BIG.test(typeof r === "string" ? r : r.url) ? Promise.resolve() : c.put(r, res))
    };
  };
}

// ---------- Mô hình ----------
let loading = null, conf = { dtype: "q8", device: "wasm" };
function load() {
  if (!loading) {
    const files = {};
    loading = import(KOKORO).then(({ KokoroTTS }) => KokoroTTS.from_pretrained(MODEL, {
      dtype: conf.dtype,
      device: conf.device,
      progress_callback: p => {
        if (p.status !== "progress" || !p.total) return;
        files[p.file] = [p.loaded, p.total];
        let got = 0, all = 0;
        Object.values(files).forEach(([l, t]) => { got += l; all += t; });
        postMessage({ type: "progress", loaded: got, total: all });
      }
    }));
    loading.catch(() => { loading = null; });
  }
  return loading;
}

// Cắt bớt khoảng lặng ở đầu / cuối (giữ lại ~60 ms cho tự nhiên)
function trim(pcm, rate) {
  const thr = 0.008, pad = Math.round(rate * 0.06);
  let a = 0, b = pcm.length - 1;
  while (a < b && Math.abs(pcm[a]) < thr) a++;
  while (b > a && Math.abs(pcm[b]) < thr) b--;
  return pcm.slice(Math.max(0, a - pad), Math.min(pcm.length, b + pad + 1));
}

self.onmessage = async e => {
  const { id, type, text, voice } = e.data || {};
  if (type === "load" && e.data.device) conf = { dtype: e.data.dtype, device: e.data.device };
  try {
    const tts = await load();
    if (type === "load") return postMessage({ id, type: "ready" });
    const out = await tts.generate(text, { voice: voice || "af_heart" });
    const pcm = trim(out.audio, out.sampling_rate);
    postMessage({ id, type: "audio", pcm, rate: out.sampling_rate }, [pcm.buffer]);
  } catch (err) {
    postMessage({ id, type: "error", message: String((err && err.message) || err) });
  }
};
