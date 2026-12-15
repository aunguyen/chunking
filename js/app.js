(function () {
  "use strict";
  const FILE_CHUNKS = window.CHUNKS || [];
  let CHUNKS = []; // = cụm trong file + cụm thêm / sửa trên web (xem loadChunks)
  const app = document.getElementById("app");

  // =========================================================
  // Tiện ích chung
  // =========================================================
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem("chunking:" + key); return v == null ? fallback : JSON.parse(v); }
      catch (e) { return fallback; }
    },
    // auto = app tự tính lại (vd. reset câu đến hạn ôn) → không coi là "vừa sửa", để không đè tiến độ mới hơn từ máy khác
    set(key, val, auto) { try { localStorage.setItem("chunking:" + key, JSON.stringify(val)); } catch (e) { /* bỏ qua */ } if (window.Sync && !auto) Sync.touch(key); },
    del(key) { try { localStorage.removeItem("chunking:" + key); } catch (e) { /* bỏ qua */ } if (window.Sync) Sync.touch(key); }
  };
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const pretty = s => String(s).replace(/\.{3,}/g, "…");
  const today = (d = new Date()) => d.toLocaleDateString("en-CA"); // YYYY-MM-DD theo giờ máy
  const scoreClass = (v, max = 10) => (v >= max ? "good" : "mid"); // đủ điểm: xanh lá · còn lại: cam

  const ICONS = {
    logo: '<rect x="3" y="4" width="12" height="4" rx="2"/><rect x="7" y="10" width="14" height="4" rx="2"/><rect x="3" y="16" width="9" height="4" rx="2"/>',
    arrowLeft: '<path d="M5 12h14M5 12l6-6M5 12l6 6"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    volume: '<path d="M15 8a5 5 0 0 1 0 8M17.7 5a9 9 0 0 1 0 14"/><path d="M6 15H4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h2l3.5-4.5A.8.8 0 0 1 11 5v14a.8.8 0 0 1-1.5.5L6 15"/>',
    headphones: '<path d="M4 15a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM15 15a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2z"/><path d="M4 15v-3a8 8 0 0 1 16 0v3"/>',
    translate: '<path d="M4 5h7M9 3v2c0 4.4-2.2 8-5 8"/><path d="M5 9c0 2.1 3 3.9 6.7 4"/><path d="M12 20l4-9 4 9M19.1 18h-6.2"/>',
    search: '<circle cx="10" cy="10" r="7"/><path d="M21 21l-6-6"/>',
    flame: '<path d="M12 12c2-3 0-7-1-8 0 3-1.8 4.7-3 6-1.2 1.3-2 3.2-2 5a6 6 0 1 0 12 0c0-1.5-1-3.9-2-5-1.8 3-2.8 3-4 2z"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    circleCheck: '<circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    play: '<path d="M7 4v16l13-8z" fill="currentColor"/>',
    pause: '<path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor"/>',
    skipBack: '<path d="M20 5v14L9 12z"/><path d="M4 5v14"/>',
    skipForward: '<path d="M4 5v14l11-7z"/><path d="M20 5v14"/>',
    refresh: '<path d="M20 11A8.1 8.1 0 0 0 4.5 9M4 5v4h4"/><path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4"/>',
    adjust: '<path d="M4 6h8M16 6h4M4 12h2M10 12h10M4 18h11M19 18h1"/><circle cx="14" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    mic: '<rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M8 21h8M12 17v4"/>',
    ear: '<path d="M6 10a7 7 0 1 1 13 3.6 10 10 0 0 1-2 2 8 8 0 0 0-2 3 4.5 4.5 0 0 1-6.8 1.4"/><path d="M10 10a3 3 0 1 1 5 2.2"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15v3M12 10v8M17 6v12"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    external: '<path d="M12 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6M11 13l9-9M15 4h5v5"/>',
    download: '<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 11l5 5 5-5M12 4v12"/>',
    upload: '<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 9l5-5 5 5M12 4v12"/>',
    bookmark: '<path d="M18 7v14l-6-4-6 4V7a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4z"/>',
    phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 17h2"/>',
    equal: '<path d="M5 10h14M5 14h14"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 7 0 0 1 14 0v1"/>',
    logout: '<path d="M14 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-2"/><path d="M10 12h11m-3-3 3 3-3 3"/>',
    chevronDown: '<path d="M6 9l6 6 6-6"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".6" fill="currentColor"/>',
    crown: '<path d="M3 8l4.5 4 4.5-7 4.5 7L21 8l-2 11H5z" fill="currentColor"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    dots: '<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.6.6 1 1.3 1 2.1V16h6v-.4c0-.8.4-1.5 1-2.1A6 6 0 0 0 12 3z"/>',
    wave: '<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/>',
    ladder: '<path d="M7 3v18M17 3v18M7 7.5h10M7 12h10M7 16.5h10"/>',
    zap: '<path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z"/>'
  };
  const icon = (name, cls = "") =>
    `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

  // Hộp hỏi lại giữa trang → Promise<true|false>. Esc / bấm ra ngoài = Huỷ
  function confirmDialog({ title, body = "", okText = "Đồng ý", danger = false }) {
    return new Promise(resolve => {
      const wrap = document.createElement("div");
      wrap.className = "dlg-overlay";
      wrap.innerHTML = `
        <div class="dlg" role="alertdialog" aria-modal="true" aria-labelledby="dlg-title">
          <h3 id="dlg-title">${title}</h3>
          ${body ? `<p>${body}</p>` : ""}
          <div class="dlg-actions">
            <button class="btn" data-ans="0">Huỷ</button>
            <button class="btn ${danger ? "danger-solid" : "primary"}" data-ans="1">${okText}</button>
          </div>
        </div>`;
      const done = ans => { document.removeEventListener("keydown", onKey, true); wrap.remove(); resolve(ans); };
      const onKey = e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); done(false); } };
      wrap.addEventListener("click", e => {
        const b = e.target.closest("[data-ans]");
        if (b) done(b.dataset.ans === "1"); else if (e.target === wrap) done(false);
      });
      document.addEventListener("keydown", onKey, true);
      document.body.appendChild(wrap);
      wrap.querySelector('[data-ans="0"]').focus(); // mặc định chọn Huỷ cho an toàn
    });
  }
  const askDeleteChunk = c => confirmDialog({
    title: `Xoá cụm “${esc(pretty(c.chunk))}”?`,
    body: "Điểm dịch, tiến độ nghe và lịch ôn của cụm này sẽ mất, không lấy lại được.",
    okText: "Xoá", danger: true
  });

  // Menu nhỏ bật ra cạnh một nút (vd: ⋯ trên thẻ cụm)
  const PopMenu = (() => {
    const el = document.createElement("div");
    el.className = "menu-pop";
    el.hidden = true;
    document.body.appendChild(el);
    let onPick = null;
    const close = () => { el.hidden = true; onPick = null; };
    el.addEventListener("click", e => {
      const it = e.target.closest("[data-act]");
      if (!it) return;
      const fn = onPick;
      close();
      if (fn) fn(it.dataset.act);
    });
    document.addEventListener("click", e => { if (!el.hidden && !el.contains(e.target) && !e.target.closest("[data-menu]")) close(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("hashchange", close);
    return {
      open(anchor, items, pick, head) {
        el.innerHTML = (head ? `<div class="menu-head">${head}</div>` : "")
          + items.map(it => `<button data-act="${it.act}" class="${it.danger ? "danger" : ""}${it.cls ? " " + it.cls : ""}">${it.html || `${icon(it.icon)} ${it.label}`}</button>`).join("");
        el.hidden = false;
        onPick = pick;
        const r = anchor.getBoundingClientRect();
        el.style.top = r.bottom + 6 + "px";
        el.style.left = Math.max(8, Math.min(r.right - el.offsetWidth, window.innerWidth - el.offsetWidth - 8)) + "px";
      },
      close
    };
  })();

  // act = { label, fn } → thêm nút bấm được trong toast (vd. Hoàn tác)
  function toast(msg, act) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    if (act) {
      const b = document.createElement("button");
      b.className = "toast-act";
      b.textContent = act.label;
      b.addEventListener("click", () => { t.classList.remove("show"); act.fn(); });
      t.append(" ", b);
    }
    t.classList.toggle("has-act", !!act);
    t.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove("show"), act ? 5000 : 2800);
  }

  // ---------- Cụm chunk ----------
  const matchers = {};
  const matcherFor = c => matchers[c.id] || (matchers[c.id] = Grader.makeChunkMatcher(c));
  // ---------- Cụm mới đang chờ (bôi đen trong lúc luyện để lưu) ----------
  // pending = [{ text, source, date }]
  const pendingList = () => store.get("pending", []);
  const normPhrase = s => String(s).toLowerCase().replace(/[‘’]/g, "'").replace(/\s*(\.{3,}|…)\s*/g, " ").replace(/\s+/g, " ").trim();
  const isPending = text => pendingList().some(p => normPhrase(p.text) === normPhrase(text));
  function addPending(text, source) {
    if (isPending(text)) return;
    store.set("pending", [{ text, source, date: today() }].concat(pendingList()));
  }
  function removePending(text) { store.set("pending", pendingList().filter(p => normPhrase(p.text) !== normPhrase(text))); }

  // ---------- Luyện nhanh: cụm ngắn tự lưu khi học (dịch Việt → Anh), ôn theo lịch ----------
  // quick = [{ id, vi, en, ctx: câu tiếng Anh gốc, ctxVi, from: id cụm, added, due, lvl, n: số lần luyện, ok: số lần đúng ngay,
  //            run: số lần đúng ngay liên tiếp, done: ngày cất vào Thành thạo ("" = đang luyện), u: lúc sửa (ms) }]
  // Xoá = giữ lại { id, del: 1, u } để máy khác đồng bộ cũng xoá theo.
  // Thành thạo: cụm đã cất không vào lượt thường, không tính đến hạn; chỉ luyện khi bấm riêng — sai là tự về Đang luyện.
  const QUICK_DAYS = [1, 3, 7, 14, 30];
  const QUICK_SUGGEST = 3; // đúng ngay 3 lần liên tiếp → nhãn "Có thể cất"
  const quickAll = () => store.get("quick", []);
  const quickList = () => quickAll().filter(q => !q.del);
  const quickActive = () => quickList().filter(q => !q.done);
  const quickMastered = () => quickList().filter(q => q.done);
  const quickDue = () => quickActive().filter(q => !q.due || q.due <= today());
  const quickSug = q => !q.done && (q.run || 0) >= QUICK_SUGGEST;
  const quickWhere = q => q.done ? "Thành thạo" : "Luyện nhanh";
  const findQuick = en => quickList().find(q => normPhrase(q.en) === normPhrase(en));
  function saveQuick(item) {
    const all = quickAll(), k = all.findIndex(q => q.id === item.id);
    item.u = Date.now();
    if (k >= 0) all[k] = item; else all.unshift(item);
    store.set("quick", all);
  }
  function addQuick({ vi, en, ctx = "", ctxVi = "", from = "" }) {
    const item = { id: "q" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), vi, en, ctx, ctxVi, from, added: today(), due: today(), lvl: 0, n: 0, ok: 0 };
    saveQuick(item);
    quickWant([en]);
    return item;
  }
  const deleteQuick = id => saveQuick({ id, del: 1 });
  // Cất vào / đưa về khỏi Thành thạo. Đưa về: lịch ôn bắt đầu lại từ đầu (mặc định đến hạn hôm nay)
  function setQuickDone(q, on, due = today()) {
    saveQuick(Object.assign({}, q, on ? { done: today() } : { done: "", lvl: 0, run: 0, due }));
  }
  function quickWant(texts) { const v = aiVoice(); if (v && texts.length) Tts.want(texts, v, 1.5); } // tạo sẵn giọng AI để iPhone nghe được
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Vị trí các cụm đang chờ xuất hiện trong câu → để in đậm
  function pendingRanges(text) {
    const s = String(text).replace(/[‘’]/g, "'"), out = [];
    pendingList().forEach(p => {
      const re = new RegExp(`(^|[^\\p{L}\\p{N}'])(${escRe(p.text.replace(/[‘’]/g, "'"))})(?=$|[^\\p{L}\\p{N}'])`, "giu");
      let m;
      while ((m = re.exec(s))) { out.push([m.index + m[1].length, m.index + m[1].length + m[2].length]); re.lastIndex = m.index + m[0].length; }
    });
    return out;
  }
  // Câu tiếng Anh: tô vàng cụm chunk, in đậm cụm mới đang chờ.
  // restFrom (tuỳ chọn): từ vị trí này trở đi bọc trong <span class="rest"> (phần bị che ở Phần 3)
  function highlight(c, text, restFrom) {
    const s = String(text), r = matcherFor(c).range(s), pend = pendingRanges(s);
    const hasRest = restFrom != null && restFrom < s.length;
    const cuts = [...new Set([0, s.length].concat(r || [], ...pend, hasRest ? [restFrom] : []))].sort((a, b) => a - b);
    let html = "", open = false;
    for (let i = 0; i < cuts.length - 1; i++) {
      const a = cuts[i], b = cuts[i + 1];
      const inChunk = r && a >= r[0] && b <= r[1];
      if (inChunk && !open) { html += "<mark>"; open = true; } else if (!inChunk && open) { html += "</mark>"; open = false; }
      let piece = esc(s.slice(a, b));
      if (pend.some(([x, y]) => a >= x && b <= y)) piece = `<b class="pend">${piece}</b>`;
      html += hasRest && a >= restFrom ? `<span class="rest">${piece}</span>` : piece;
    }
    return html + (open ? "</mark>" : "");
  }
  let refreshMarks = null; // trang hiện tại đăng ký để vẽ lại khi danh sách cụm chờ thay đổi
  const spokenChunk = c => matcherFor(c).label.replace(/\s*…\s*/g, " ").replace(/\bsb\b/gi, "somebody").replace(/\bsth\b/gi, "something");

  function playlistFor(c) {
    if (c.listen && c.listen.length) return c.listen.map(x => (typeof x === "string" ? { en: x, vi: "" } : x));
    return [{ en: spokenChunk(c), vi: c.meaning || "" }]
      .concat((c.sentences || []).map(s => ({ en: s.en[0], vi: s.vi })));
  }

  // ---------- Cụm thêm / sửa / xoá trên web (lưu trong trình duyệt) ----------
  //   chunks:added   = [cụm tự thêm]
  //   chunks:edited  = { id: bản đã sửa của cụm có sẵn trong file }
  //   chunks:deleted = [id các cụm có sẵn trong file đã bị xoá]
  function loadChunks() {
    const edited = store.get("chunks:edited", {});
    const deleted = new Set(store.get("chunks:deleted", []));
    CHUNKS = FILE_CHUNKS.filter(c => !deleted.has(c.id)).map(c => edited[c.id] || c)
      .concat(store.get("chunks:added", []));
    Object.keys(matchers).forEach(k => delete matchers[k]);
  }
  const isFileChunk = id => FILE_CHUNKS.some(c => c.id === id);
  function saveChunk(chunk) {
    if (isFileChunk(chunk.id)) {
      const edited = store.get("chunks:edited", {});
      edited[chunk.id] = chunk;
      store.set("chunks:edited", edited);
    } else {
      const added = store.get("chunks:added", []);
      const k = added.findIndex(c => c.id === chunk.id);
      if (k >= 0) added[k] = chunk; else added.push(chunk);
      store.set("chunks:added", added);
    }
    loadChunks();
  }
  function deleteChunk(id) {
    if (isFileChunk(id)) {
      store.set("chunks:deleted", [...new Set(store.get("chunks:deleted", []).concat(id))]);
      const edited = store.get("chunks:edited", {});
      delete edited[id];
      store.set("chunks:edited", edited);
    } else {
      store.set("chunks:added", store.get("chunks:added", []).filter(c => c.id !== id));
    }
    ["tr:", "best:", "listen:", "cue:", "tab:"].forEach(p => store.del(p + id));
    const moved = store.get("chunk-deck", {});
    if (id in moved) { delete moved[id]; store.set("chunk-deck", moved); }
    loadChunks();
  }

  // ---------- Bộ chủ đề: mỗi cụm thuộc đúng 1 bộ ----------
  //   deck        = bộ đang chọn trên máy này (không đồng bộ)
  //   decks       = [{ id, name, emoji }] bộ tự tạo
  //   chunk-deck  = { chunkId: deckId } cụm đã chuyển sang bộ khác bộ gốc
  //   Bộ gốc của cụm = trường deck trong dữ liệu (data/decks.js, cụm thêm khi đang ở bộ đó); không có = "main"
  const MAIN_DECK = { id: "main", emoji: "📚", name: "Chunking", short: "Chunking", topic: "" };
  const FILE_DECKS = window.DECKS || [];
  const customDecks = () => store.get("decks", []);
  const allDecks = () => [MAIN_DECK].concat(FILE_DECKS, customDecks());
  const deckById = id => allDecks().find(d => d.id === id);
  const isCustomDeck = id => customDecks().some(d => d.id === id);
  function deckOf(c) {
    const id = store.get("chunk-deck", {})[c.id] || c.deck || "main";
    return deckById(id) ? id : "main"; // bộ đã xoá → cụm về bộ chính
  }
  const curDeck = () => deckById(store.get("deck", "main")) || MAIN_DECK;
  const setDeck = id => { if (store.get("deck", "main") !== id) store.set("deck", id); };
  const deckChunks = id => CHUNKS.filter(c => deckOf(c) === id);
  function moveChunk(c, id) {
    const map = store.get("chunk-deck", {});
    if ((c.deck || "main") === id) delete map[c.id]; else map[c.id] = id;
    store.set("chunk-deck", map);
  }
  const deckOptions = sel => allDecks().map(d => `<option value="${esc(d.id)}"${d.id === sel ? " selected" : ""}>${d.emoji} ${esc(d.name)}</option>`).join("");

  // ---------- Từ tương đương ----------
  // 1) Bộ có sẵn: soạn sẵn theo chủ đề, luôn áp dụng (bật/tắt từng chủ đề) — cập nhật cùng app
  const BUILTIN_EQUIV = [
    {
      id: "will", title: "Cụm đi với will", groups: [
        ["i will", "i'll", "ill"],
        ["you will", "you'll", "youll"],
        ["he will", "he'll", "hell"],
        ["she will", "she'll", "shell"],
        ["it will", "it'll", "itll"],
        ["we will", "we'll", "well"],
        ["they will", "they'll", "theyll"],
        ["there will", "there'll", "therell"],
        ["that will", "that'll", "thatll"],
        ["who will", "who'll", "wholl"],
        ["what will", "what'll", "whatll"],
        ["will not", "won't", "wont"]
      ]
    },
    {
      id: "would", title: "Cụm đi với would", note: "'d luôn hiểu là would (không phải had)", groups: [
        ["i would", "i'd", "id"],
        ["you would", "you'd", "youd"],
        ["he would", "he'd", "hed"],
        ["she would", "she'd"],
        ["it would", "it'd", "itd"],
        ["we would", "we'd"],
        ["they would", "they'd", "theyd"],
        ["there would", "there'd", "thered"],
        ["that would", "that'd", "thatd"],
        ["who would", "who'd", "whod"],
        ["would not", "wouldn't", "wouldnt"]
      ]
    },
    {
      id: "have", title: "Cụm đi với have", groups: [
        ["i have", "i've", "ive"],
        ["you have", "you've", "youve"],
        ["we have", "we've", "weve"],
        ["they have", "they've", "theyve"],
        ["who have", "who've", "whove"],
        ["could have", "could've", "couldve"],
        ["should have", "should've", "shouldve"],
        ["would have", "would've", "wouldve"],
        ["might have", "might've", "mightve"],
        ["must have", "must've", "mustve"],
        ["have not", "haven't", "havent"],
        ["has not", "hasn't", "hasnt"],
        ["had not", "hadn't", "hadnt"]
      ]
    },
    {
      id: "be", title: "Cụm đi với be (am / is / are)", note: "'s luôn hiểu là is (không phải has)", groups: [
        ["i am", "i'm", "im"],
        ["you are", "you're", "youre"],
        ["we are", "we're"],
        ["they are", "they're", "theyre"],
        ["he is", "he's", "hes"],
        ["she is", "she's", "shes"],
        ["it is", "it's"],
        ["that is", "that's", "thats"],
        ["there is", "there's", "theres"],
        ["here is", "here's", "heres"],
        ["what is", "what's", "whats"],
        ["who is", "who's", "whos"],
        ["where is", "where's", "wheres"],
        ["how is", "how's", "hows"],
        ["is not", "isn't", "isnt"],
        ["are not", "aren't", "arent"],
        ["was not", "wasn't", "wasnt"],
        ["were not", "weren't", "werent"]
      ]
    },
    {
      id: "not", title: "Phủ định (not)", groups: [
        ["do not", "don't", "dont"],
        ["does not", "doesn't", "doesnt"],
        ["did not", "didn't", "didnt"],
        ["can not", "cannot", "can't", "cant"],
        ["could not", "couldn't", "couldnt"],
        ["should not", "shouldn't", "shouldnt"],
        ["must not", "mustn't", "mustnt"],
        ["need not", "needn't", "neednt"],
        ["might not", "mightn't", "mightnt"],
        ["shall not", "shan't", "shant"]
      ]
    },
    {
      id: "numbers", title: "Số viết bằng chữ / bằng số", groups: [
        ["1", "one"], ["2", "two"], ["3", "three"], ["4", "four"], ["5", "five"],
        ["6", "six"], ["7", "seven"], ["8", "eight"], ["9", "nine"], ["10", "ten"],
        ["11", "eleven"], ["12", "twelve"], ["13", "thirteen"], ["14", "fourteen"], ["15", "fifteen"],
        ["16", "sixteen"], ["17", "seventeen"], ["18", "eighteen"], ["19", "nineteen"], ["20", "twenty"],
        ["30", "thirty"], ["40", "forty"], ["50", "fifty"], ["60", "sixty"], ["70", "seventy"],
        ["80", "eighty"], ["90", "ninety"], ["100", "a hundred", "one hundred"]
      ]
    },
    {
      id: "uk-us", title: "Từ Anh – Mỹ", defaultOff: true, groups: [
        ["vacation", "holiday"], ["vacations", "holidays"],
        ["movie", "film"], ["movies", "films"],
        ["apartment", "flat"], ["apartments", "flats"],
        ["mom", "mum"],
        ["store", "shop"], ["stores", "shops"],
        ["garbage", "rubbish", "trash"],
        ["cookie", "biscuit"], ["cookies", "biscuits"],
        ["truck", "lorry"],
        ["soccer", "football"],
        ["elevator", "lift"],
        ["subway", "underground"],
        ["candy", "sweets"],
        ["cell phone", "mobile phone"]
      ]
    },
    {
      id: "spoken", title: "Văn nói", defaultOff: true, groups: [
        ["going to", "gonna"],
        ["want to", "wanna"],
        ["got to", "gotta"],
        ["kind of", "kinda"]
      ]
    }
  ];
  // Bật / tắt từng chủ đề: equiv-state = { id: true|false }; chưa chỉnh thì theo mặc định của chủ đề
  function topicOn(t) {
    const state = store.get("equiv-state", null);
    if (state && t.id in state) return !!state[t.id];
    if (store.get("equiv-off", []).includes(t.id)) return false; // dữ liệu bản cũ
    return !t.defaultOff;
  }
  function setTopic(id, on) {
    const state = store.get("equiv-state", {});
    state[id] = on;
    store.set("equiv-state", state);
  }
  // 2) Danh sách của người học (tự sửa trên trang Từ tương đương)
  const DEFAULT_EQUIV = [
    "# Mỗi dòng một nhóm, các cách viết cách nhau bằng dấu =",
    "# Dòng bắt đầu bằng # là ghi chú, app bỏ qua.",
    "# Ví dụ: kids = children"
  ].join("\n");
  function parseEquiv(text) {
    const groups = [], problems = [];
    String(text).split("\n").forEach((line, i) => {
      const l = line.trim();
      if (!l || l.startsWith("#")) return;
      const parts = l.split("=").map(x => x.trim()).filter(Boolean);
      if (parts.length < 2) problems.push(`Dòng ${i + 1} cần ít nhất 2 cách viết`);
      else groups.push(parts);
    });
    return { groups, problems };
  }
  function applyEquiv() {
    const builtin = BUILTIN_EQUIV.filter(topicOn).flatMap(t => t.groups);
    Grader.setEquivalences(builtin.concat(parseEquiv(store.get("equiv", DEFAULT_EQUIV)).groups));
  }
  applyEquiv();
  loadChunks();

  // ---------- Bôi đen một cụm trong câu tiếng Anh → thanh nhỏ "Lưu để thêm sau / Thêm cụm ngay" ----------
  // Chỉ áp dụng cho phần tử có thuộc tính data-en (đáp án, câu nghe…)
  function findExisting(text) {
    const n = normPhrase(text);
    return CHUNKS.find(c => {
      const m = matcherFor(c), lab = normPhrase(m.label);
      return lab === n || (m.test(text) && n.split(" ").length <= lab.split(" ").length + 1);
    });
  }
  const SelPop = (() => {
    const el = document.createElement("div");
    el.className = "sel-pop";
    el.hidden = true;
    document.body.appendChild(el);
    let cur = null, timer = null;
    const touch = window.matchMedia("(pointer: coarse)").matches;

    function hide() { el.hidden = true; cur = null; }
    function check() {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) return hide();
      const range = sel.getRangeAt(0);
      const host = n => (n.nodeType === 1 ? n : n.parentElement)?.closest("[data-en]");
      const box = host(range.startContainer);
      if (!box || box !== host(range.endContainer)) return hide();
      const source = box.textContent.replace(/\s+/g, " ").trim();
      let text = sel.toString().replace(/\s+/g, " ").trim().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
      const at = source.indexOf(text); // nới ra cho trọn từ (lỡ bôi thiếu vài chữ cái)
      if (text && at >= 0) {
        let a = at, b = at + text.length;
        while (a > 0 && /[\p{L}\p{N}']/u.test(source[a - 1])) a--;
        while (b < source.length && /[\p{L}\p{N}']/u.test(source[b])) b++;
        text = source.slice(a, b);
      }
      if (text.length < 2 || text.split(" ").length > 10) return hide();
      cur = { text, source };
      const found = findExisting(text);
      const fq = findQuick(text);
      const quickBtn = fq ? `<span class="sp-note">${icon(fq.done ? "circleCheck" : "zap")} Đã có trong ${quickWhere(fq)}</span>`
        : `<button class="sp-btn qk" data-act="quick">${icon("zap")} Luyện nhanh</button>`;
      el.innerHTML = (found
        ? `<span class="sp-note">Đã có cụm này</span><a class="sp-btn on" href="#/c/${encodeURIComponent(found.id)}">Mở “${esc(pretty(found.chunk))}”</a>`
        : (isPending(text)
          ? `<span class="sp-note">${icon("check")} Đã lưu chờ thêm</span>`
          : `<button class="sp-btn on" data-act="save">${icon("bookmark")} Lưu để thêm sau</button>`)
          + `<button class="sp-btn" data-act="add">${icon("plus")} Thêm cụm ngay</button>`) + quickBtn;
      el.hidden = false;
      const r = range.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
      el.style.left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8) + "px";
      const above = r.top - h - 10;
      el.style.top = (touch || above < 8 ? r.bottom + 10 : above) + "px"; // điện thoại: đặt dưới để không đè menu Copy
    }
    const later = () => { clearTimeout(timer); timer = setTimeout(check, 150); };
    document.addEventListener("selectionchange", later);
    window.addEventListener("scroll", () => { if (!el.hidden) later(); }, { passive: true });
    el.addEventListener("mousedown", e => e.preventDefault()); // giữ nguyên phần đang bôi đen
    el.addEventListener("click", e => {
      const act = e.target.closest("[data-act]");
      if (!act || !cur) return;
      const { text, source } = cur;
      window.getSelection().removeAllRanges();
      hide();
      if (act.dataset.act === "quick") { quickAddFlow(text, source); return; }
      if (act.dataset.act === "save") {
        addPending(text, source);
        toast(`Đã lưu “${text}” — xem ở trang chủ`);
        if (refreshMarks) refreshMarks();
      } else {
        store.set("prefill", { chunk: text, context: source });
        location.hash = "#/them";
      }
    });
    return { hide };
  })();

  // ---------- Giọng đọc ----------
  const LISTEN_DEFAULTS = { rate: 0.9, listens: 2, gapMode: "+2", rounds: 1, ting: true, textMode: "show", viMode: true, loop: false };
  const listenSettings = () => Object.assign({}, LISTEN_DEFAULTS, store.get("listen-settings", {}));
  // Giọng: "kokoro:<id>" = giọng AI Kokoro (mặc định) · "sys:<uri>" = giọng của máy ("sys:" = tự chọn giọng tốt nhất)
  const DEFAULT_VOICE = "kokoro:af_heart";
  const voicePref = () => store.get("voice", DEFAULT_VOICE);
  const aiVoice = () => { const v = voicePref(); return window.Tts && v.startsWith("kokoro:") ? v.slice(7) : null; };
  function voiceLabel(v = voicePref()) {
    const k = window.Tts && v.startsWith("kokoro:") && Tts.VOICES.find(x => "kokoro:" + x.id === v);
    if (k) return k.name;
    const sys = v.startsWith("sys:") && Speech.getVoices().find(x => x.voiceURI === v.slice(4));
    return sys ? sys.name : "Giọng của máy";
  }
  let pauseActivePlayer = null; // phần Nghe đăng ký để tạm dừng khi bấm nghe lẻ một câu
  function sayOnce(text) {
    if (pauseActivePlayer) pauseActivePlayer();
    const s = listenSettings();
    Speech.cancel();
    setTimeout(() => Speech.speak(text, { rate: s.rate, voiceURI: voicePref() }), 60);
  }

  // =========================================================
  // Tiến độ học
  // =========================================================
  function markToday() {
    const days = store.get("stats:days", []);
    const d = today();
    if (!days.includes(d)) { days.push(d); store.set("stats:days", days.slice(-400)); }
  }
  function streak() {
    const days = new Set(store.get("stats:days", []));
    const d = new Date();
    if (!days.has(today(d))) d.setDate(d.getDate() - 1); // chưa luyện hôm nay thì chuỗi vẫn tính tới hôm qua
    let n = 0;
    while (days.has(today(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  // ---------- Nhật ký mỗi ngày ----------
  // stats:log = { "YYYY-MM-DD": { tr: ms dịch, ls: ms nghe, graded: số câu chấm, scoreSum, heard: số câu nghe xong, c: { chunkId: ms } } }
  const EMPTY_DAY = { tr: 0, ls: 0, graded: 0, scoreSum: 0, heard: 0, c: {} };
  // Mục tiêu mỗi ngày = số cụm đạt 100/100 (mỗi cụm tính 1 lần / ngày); log[ngày].p = { id: 1 }
  const goalTarget = () => store.get("goal-chunks", 5);
  const perfectCount = e => Object.keys((e && e.p) || {}).length;
  const perfectToday = () => perfectCount(store.get("stats:log", {})[today()]);
  function logDay(fn) {
    const log = store.get("stats:log", {});
    const k = today();
    const e = log[k] = Object.assign({}, EMPTY_DAY, { c: {} }, log[k]);
    fn(e);
    store.set("stats:log", log);
    return e;
  }

  // ---------- Đếm thời gian học thật ----------
  // Chỉ cộng giờ khi: đang ở phần Dịch / Nghe, trang đang hiện trên màn hình,
  // và có thao tác trong 60 giây gần nhất HOẶC đang phát audio.
  const Tracker = (() => {
    const IDLE_MS = 60000, TICK_MS = 5000;
    let mode = null, chunkId = null, isPlaying = () => false, lastInput = 0, lastTick = Date.now();
    function tick(flush) {
      const now = Date.now();
      const dt = Math.min(now - lastTick, TICK_MS * 2); // máy ngủ dậy → không cộng cả quãng ngủ
      lastTick = now;
      if (!mode || dt <= 0 || (document.hidden && !flush)) return;
      if (now - lastInput > IDLE_MS && !isPlaying()) return;
      const e = logDay(e => { e[mode] += dt; e.c[chunkId] = (e.c[chunkId] || 0) + dt; });
      if (e.tr + e.ls >= 60000) markToday();
    }
    const poke = () => { lastInput = Date.now(); };
    ["keydown", "pointerdown", "pointermove", "wheel", "touchstart"]
      .forEach(ev => window.addEventListener(ev, poke, { passive: true, capture: true }));
    document.addEventListener("visibilitychange", () => { if (document.hidden) tick(true); else lastTick = Date.now(); });
    window.addEventListener("pagehide", () => tick(true));
    setInterval(() => tick(false), TICK_MS);
    return {
      start(m, id, playing) { tick(false); mode = m; chunkId = id; isPlaying = playing || (() => false); lastTick = Date.now(); poke(); },
      stop() { tick(false); mode = null; }
    };
  })();

  // Ôn giãn dần: mỗi lần đúng ngay lần đầu thì lên 1 bậc, bậc càng cao nghỉ càng lâu (ngày)
  const REST_DAYS = [2, 4, 8, 15, 30];
  const restDays = lvl => REST_DAYS[Math.min(Math.max(lvl, 0), REST_DAYS.length - 1)];

  // Trạng thái phần dịch: answers = đang gõ, gradedText = câu lúc bấm Enter (null = chưa chấm)
  function loadTr(c) {
    const N = (c.sentences || []).length;
    const saved = store.get("tr:" + c.id, null) || {};
    const answers = saved.answers || store.get("draft:" + c.id, []); // draft: dữ liệu bản cũ
    const at = (arr, i, d) => (arr && arr[i] !== undefined ? arr[i] : d);
    const st = {
      answers: Array.from({ length: N }, (_, i) => at(answers, i, "") || ""),
      gradedText: Array.from({ length: N }, (_, i) => at(saved.gradedText, i, null)),
      overrides: Array.from({ length: N }, (_, i) => !!at(saved.overrides, i, false)),
      hist: Array.from({ length: N }, (_, i) => { const h = at(saved.hist, i, []); return Array.isArray(h) ? h : []; }), // điểm từng lần làm
      due: Array.from({ length: N }, (_, i) => at(saved.due, i, null)),        // ngày câu quay lại để ôn (YYYY-MM-DD)
      review: Array.from({ length: N }, (_, i) => !!at(saved.review, i, false)), // câu đang được ôn lại
      lvl: Array.from({ length: N }, (_, i) => +at(saved.lvl, i, 0) || 0),         // bậc ôn: số lần đã qua (đúng ngay lần đầu)
      help: Array.from({ length: N }, (_, i) => !!at(saved.help, i, false))       // lượt này có dùng bậc thang / gợi ý → không tính "đúng ngay"
    };
    // Đến hạn ôn → câu trở lại như câu mới, phải dịch lại
    const t = today();
    let changed = false;
    for (let i = 0; i < N; i++) {
      if (!st.due[i] || st.due[i] > t) continue;
      // Lượt vừa rồi đúng ngay lần đầu → lên 1 bậc; phải làm lại mới đúng → lần sau nghỉ ngắn hơn 1 bậc
      const pass = st.hist[i][0] === 10 && !st.overrides[i] && !st.help[i];
      st.lvl[i] = pass ? st.lvl[i] + 1 : Math.max(st.lvl[i] - 2, 0);
      st.gradedText[i] = null; st.answers[i] = ""; st.overrides[i] = false; st.hist[i] = []; st.help[i] = false;
      st.due[i] = null; st.review[i] = true;
      changed = true;
    }
    if (changed) store.set("tr:" + c.id, st, true);
    return st;
  }
  // Tiến độ nghe: done = mục đã nghe xong trong lượt này, rounds = số lượt,
  // greenUntil = nghe xong 1 lượt → giữ "xong" theo lịch giãn dần (2 → 4 → 8 → 15 → 30 ngày, bậc = lvl);
  // hết hạn thì tính lại từ đầu (relisten = đến hạn nghe lại)
  function loadListen(key) {
    const ls = Object.assign({ done: [], rounds: 0, greenUntil: null, relisten: false }, store.get(key, {}));
    if (ls.lvl == null) ls.lvl = ls.rounds > 0 ? 1 : 0; // dữ liệu bản cũ: đã nghe xong lượt nào thì coi như qua bậc đầu
    if (ls.greenUntil && ls.greenUntil <= today()) {
      ls.done = []; ls.greenUntil = null; ls.relisten = true;
      store.set(key, ls, true);
    }
    return ls;
  }
  const listenState = c => loadListen("listen:" + c.id);

  function chunkInfo(c) {
    const best = store.get("best:" + c.id, null);
    const tr = loadTr(c);
    const graded = tr.gradedText.filter(x => x !== null).length;
    const dueCount = tr.review.filter((r, i) => r && tr.gradedText[i] === null).length;
    const t = today();
    const allResting = tr.due.length > 0 && tr.due.every((d, i) => d && d > t && tr.hist[i][0] === 10 && !tr.help[i]);
    const restUntil = allResting ? tr.due.slice().sort()[0] : null;
    // Số câu dịch đã xong (chế độ "Luyện đến khi đúng": phải đạt 10/10; câu đang nghỉ cũng tính)
    const strict = store.get("strict", true);
    const doneCount = tr.gradedText.filter((g, i) => g !== null && (!strict || !tr.hist[i].length || tr.hist[i].includes(10))).length;
    const ls = listenState(c);
    // Thành thạo = thanh Dịch xong 100%; có câu đến hạn ôn thì tạm về "Đang luyện"
    const total = (c.sentences || []).length;
    const status = total > 0 && doneCount >= total ? "ok"
      : best != null || graded || ls.rounds || ls.done.length ? "mid" : "new";
    return { c, best, graded, doneCount, total, ls, items: playlistFor(c).length, status, dueCount, restUntil };
  }

  // =========================================================
  // Điều hướng
  // =========================================================
  let cleanup = null;

  // Thanh điều hướng dưới: chỉ hiện ở các trang chính (không hiện lúc đang luyện một cụm)
  const TABBAR = [["", "home", "Học"], ["tong-ket", "chart", "Tổng kết"], ["them", "plus", "Thêm cụm"], ["tuong-duong", "equal", "Tương đương"]];
  const tabbar = document.createElement("nav");
  tabbar.className = "tabbar";
  tabbar.setAttribute("aria-label", "Điều hướng chính");
  document.body.appendChild(tabbar);
  function updateTabbar(page) {
    const show = TABBAR.some(t => t[0] === page) || page === "luyen-nhanh";
    tabbar.hidden = !show;
    document.body.classList.toggle("has-tabbar", show);
    if (show) tabbar.innerHTML = TABBAR.map(([k, ic, l]) =>
      `<a href="#/${k}" class="${k === page ? "on" : ""}"${k === page ? ' aria-current="page"' : ""}>${icon(ic)}<span>${l}</span></a>`).join("");
  }

  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    refreshMarks = null;
    SelPop.hide();
    Speech.cancel();
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    const known = ["tong-ket", "tuong-duong", "them", "luyen-nhanh"].includes(parts[0]);
    updateTabbar(known ? parts[0] : parts[0] === "c" && CHUNKS.some(c => c.id === decodeURIComponent(parts[1] || "")) ? "c" : "");
    if (parts[0] === "luyen-nhanh") return renderQuick();
    if (parts[0] === "tong-ket") return renderSummary();
    if (parts[0] === "tuong-duong") return renderEquiv();
    if (parts[0] === "them") return renderEditor(null);
    if (parts[0] === "c") {
      const chunk = CHUNKS.find(c => c.id === decodeURIComponent(parts[1] || ""));
      if (chunk && parts[2] === "sua") return renderEditor(chunk);
      if (chunk) return renderChunk(chunk, parts[2] || store.get("tab:" + chunk.id, "translate"));
    }
    renderHome();
  }
  window.addEventListener("hashchange", () => { route(); window.scrollTo(0, 0); });

  // =========================================================
  // TRANG CHỦ
  // =========================================================
  const STATUS = { new: ["st-new", "Chưa học"], mid: ["st-mid", "Đang luyện"], ok: ["st-ok", "Thành thạo"] };
  const FILTERS = [["all", "Tất cả"], ["new", "Chưa học"], ["mid", "Đang luyện"], ["ok", "Thành thạo"]];

  // Thanh trên cùng: [bộ đang học ▾] [⚡ Luyện nhanh N] ······ 🔥 chuỗi · 🎯 mục tiêu · tài khoản
  function quickTabHtml(on) {
    const n = quickDue().length;
    return `<a class="qk-tab${on ? " on" : ""}" href="#/luyen-nhanh"${on ? ' aria-current="page"' : ""} title="Luyện nhanh: ${n} cụm đến hạn">${icon("zap")}<span class="qk-l">Luyện nhanh</span>${n ? `<b>${n}</b>` : ""}</a>`;
  }
  function topbarHtml(active) {
    const deck = curDeck(), days = streak(), target = goalTarget(), doneToday = perfectToday();
    const mark = `<span class="brand-mark">${deck.id === "main" ? icon("logo") : `<span class="emo">${deck.emoji}</span>`}</span><span class="deck-name">${esc(deck.short || deck.name)}</span>`;
    return `
      <header class="topbar">
        <div class="top-tabs">
          ${active === "deck"
            ? `<button class="brand deck-btn" id="deck-btn" data-menu="deck" aria-haspopup="menu" title="Đổi bộ: ${esc(deck.name)}">${mark}${icon("chevronDown", "deck-chev")}</button>`
            : `<a class="brand deck-btn off" href="#/" title="Về bộ ${esc(deck.name)}">${mark}</a>`}
          ${quickTabHtml(active === "quick")}
        </div>
        <div class="top-stats">
          <span class="tstat streak${days ? "" : " off"}" title="${days ? `Chuỗi ${days} ngày liên tiếp` : "Luyện hôm nay để bắt đầu chuỗi ngày"}">${icon("flame")}<b>${days}</b></span>
          <span class="tstat goal${doneToday >= target ? " met" : ""}" title="Hôm nay: ${doneToday}/${target} cụm đạt 100/100">${icon("target")}<b>${doneToday}/${target}</b></span>
          <span id="acct-slot">${acctHtml()}</span>
        </div>
      </header>`;
  }
  function bindTopbar() {
    app.querySelector(".topbar").addEventListener("click", e => {
      const db = e.target.closest("#deck-btn");
      if (db) return openDeckMenu(db);
      if (e.target.closest("#acct-login")) return openLogin("in");
      const m = e.target.closest("#acct-menu");
      if (m) openAccountMenu(m);
    });
  }

  function renderHome() {
    document.title = "Chunking Practice";
    const trDone = x => x.total > 0 && x.doneCount >= x.total;
    const deck = curDeck(), mine = deckChunks(deck.id);
    const all = mine.map(chunkInfo);
    const infos = all.filter(x => !trDone(x)).concat(all.filter(trDone)); // cụm đã dịch xong 100% xuống cuối
    const firstDone = infos.findIndex(trDone);
    const last = store.get("stats:last", null);
    const count = k => (k === "all" ? infos.length : infos.filter(x => x.status === k).length);
    let filter = store.get("home-filter", "all");
    const target = goalTarget(), doneToday = perfectToday();
    // Thẻ "Đang học dở": cụm vừa luyện (nếu chưa xong), không thì cụm đầu tiên chưa xong phần Dịch
    const lastInfo = infos.find(x => x.c.id === last);
    const hero = lastInfo && !trDone(lastInfo) && lastInfo.status !== "new" ? lastInfo : infos.find(x => !trDone(x)) || null;

    app.innerHTML = `
      ${topbarHtml("deck")}
      ${goalCardHtml(doneToday, target)}
      ${hero ? `
      <section class="hero-card">
        <span class="hc-label">${hero.dueCount ? "ĐẾN HẠN ÔN" : hero.c.id === last ? "ĐANG HỌC DỞ" : "HỌC TIẾP"}</span>
        <div class="hc-phrase">${esc(pretty(hero.c.chunk))}</div>
        <div class="hc-meaning">${esc(hero.c.meaning || "")}</div>
        ${trMeterHtml(hero)}
        <a class="btn big primary" href="#/c/${encodeURIComponent(hero.c.id)}/translate">${hero.doneCount ? "LUYỆN TIẾP" : "BẮT ĐẦU"} ${icon("arrowRight")}</a>
      </section>` : ""}
      ${pendingBoxHtml()}
      <div class="sec-head"><h2>${deck.id === "main" ? "Cụm của bạn" : `${deck.emoji} ${esc(deck.name)}`}</h2><span>${count("ok")}/${infos.length} thành thạo</span></div>
      <div class="toolbar">
        ${FILTERS.map(([k, l]) => `<button class="filter" data-f="${k}">${l}<span class="n">${count(k)}</span></button>`).join("")}
        <label class="search">${icon("search")}<input type="search" placeholder="Tìm cụm…" aria-label="Tìm cụm"></label>
      </div>
      <div class="grid">${infos.map((x, i) => (i === firstDone ? '<div class="grid-sep"><span>Đã dịch xong · <b></b> cụm</span></div>' : "") + cardHtml(x, i)).join("")}</div>
      <p class="empty" hidden>${mine.length ? "Không có cụm nào khớp."
        : deck.id === "main" ? "Chưa có cụm nào — bấm “Thêm cụm” để bắt đầu."
        : `Bộ này chưa có cụm nào — <a href="#/them">thêm cụm vào bộ ${deck.emoji} ${esc(deck.name)}</a>.`}</p>
      <footer class="home-foot">
        <span>${acctOn() ? "Đã đăng nhập: dữ liệu tự đồng bộ với tài khoản." : "Chưa đăng nhập: cụm tự thêm, điểm và thời gian học chỉ lưu trong trình duyệt này."}</span>
        <button class="link" id="backup-dl">${icon("download")} Tải file sao lưu</button>
        <label class="link">${icon("upload")} Khôi phục từ file<input type="file" accept=".json,application/json" id="backup-ul" hidden></label>
        <a class="link" href="#/tuong-duong">${icon("equal")} Từ tương đương</a>
      </footer>`;
    app.querySelector("#backup-dl").addEventListener("click", exportBackup);
    const pbox = app.querySelector(".pending-box");
    if (pbox) pbox.addEventListener("click", e => {
      const list = pendingList();
      const add = e.target.closest("[data-padd]"), del = e.target.closest("[data-pdel]");
      if (add) {
        const p = list[+add.dataset.padd];
        store.set("prefill", { chunk: p.text, context: p.source });
        location.hash = "#/them";
      } else if (del) {
        removePending(list[+del.dataset.pdel].text);
        renderHome();
      }
    });
    app.querySelector("#backup-ul").addEventListener("change", e => { if (e.target.files[0]) importBackup(e.target.files[0]); e.target.value = ""; });

    const search = app.querySelector(".search input");
    function apply() {
      const q = search.value.trim().toLowerCase();
      let shown = 0;
      app.querySelectorAll(".filter").forEach(b => b.classList.toggle("on", b.dataset.f === filter));
      let shownDone = 0;
      app.querySelectorAll(".chunk-card").forEach(card => {
        const ok = (filter === "all" || card.dataset.status === filter) && (!q || card.dataset.q.includes(q));
        card.hidden = !ok;
        if (ok) shown++;
        if (ok && card.dataset.trdone) shownDone++;
      });
      const sep = app.querySelector(".grid-sep");
      if (sep) { sep.hidden = !shownDone; sep.querySelector("b").textContent = shownDone; }
      app.querySelector(".empty").hidden = shown > 0;
    }
    bindTopbar();
    app.querySelector(".grid").addEventListener("click", e => {
      const btn = e.target.closest("[data-menu]");
      if (!btn) return;
      e.preventDefault(); // nút nằm trong thẻ (link) → không mở cụm
      e.stopPropagation();
      const c = CHUNKS.find(x => x.id === btn.dataset.menu);
      if (!c) return;
      PopMenu.open(btn, [
        { act: "edit", icon: "edit", label: "Sửa cụm" },
        { act: "move", icon: "arrowRight", label: "Chuyển sang bộ khác" },
        { act: "delete", icon: "trash", label: "Xoá cụm", danger: true }
      ], async act => {
        if (act === "edit") { location.hash = `#/c/${encodeURIComponent(c.id)}/sua`; return; }
        if (act === "move") {
          const from = deckOf(c);
          setTimeout(() => PopMenu.open(btn, allDecks().filter(d => d.id !== from).map(d => ({
            act: d.id, cls: "dk-item", html: `<span class="dk-emo">${d.emoji}</span><span class="dk-txt"><b>${esc(d.name)}</b></span>`
          })), id => {
            moveChunk(c, id);
            const d = deckById(id);
            toast(`Đã chuyển “${pretty(c.chunk)}” sang bộ ${d.emoji} ${d.name}`);
            renderHome();
          }, "Chuyển sang bộ…"), 0); // mở sau khi menu cũ đóng hẳn
          return;
        }
        if (!(await askDeleteChunk(c))) return;
        deleteChunk(c.id);
        toast(`Đã xoá cụm “${pretty(c.chunk)}”`);
        renderHome();
      });
    });
    app.querySelector(".toolbar").addEventListener("click", e => {
      const b = e.target.closest(".filter");
      if (!b) return;
      filter = b.dataset.f;
      store.set("home-filter", filter);
      apply();
    });
    search.addEventListener("input", apply);
    apply();

    // Đến từ nút "Về trang chủ" ở màn kết quả phần Dịch
    if (store.get("home-focus", null) === "next") {
      store.del("home-focus");
      const target = infos.find(x => x.total > 0 && x.doneCount < x.total);
      if (!target) { toast("Tất cả các cụm đã xong phần Dịch 🎉"); return; }
      const card = [...app.querySelectorAll(".chunk-card")].find(el => el.getAttribute("href") === "#/c/" + encodeURIComponent(target.c.id));
      if (!card) return;
      if (card.hidden) { filter = "all"; store.set("home-filter", "all"); search.value = ""; apply(); }
      setTimeout(() => { // chờ sau lệnh cuộn về đầu trang khi chuyển trang
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        card.classList.add("flash");
        setTimeout(() => card.classList.remove("flash"), 3000);
      }, 60);
    }
  }

  // ---------- Chọn / tạo / sửa bộ ----------
  function openDeckMenu(anchor) {
    const cur = curDeck();
    const items = allDecks().map(d => {
      const infos = deckChunks(d.id).map(chunkInfo), ok = infos.filter(x => x.status === "ok").length;
      return {
        act: "go:" + d.id, cls: "dk-item" + (d.id === cur.id ? " on" : ""),
        html: `<span class="dk-emo">${d.emoji}</span><span class="dk-txt"><b>${esc(d.name)}</b>`
          + `<small>${infos.length} cụm${infos.length ? ` · ${ok} thành thạo` : ""}</small></span>${d.id === cur.id ? icon("check", "dk-on") : ""}`
      };
    });
    items.push({ act: "new", icon: "plus", label: "Tạo bộ mới", cls: "dk-sep" });
    if (isCustomDeck(cur.id)) items.push(
      { act: "edit", icon: "edit", label: "Đổi tên bộ này" },
      { act: "del", icon: "trash", label: "Xoá bộ này", danger: true });
    PopMenu.open(anchor, items, async act => {
      if (act.startsWith("go:")) { setDeck(act.slice(3)); renderHome(); window.scrollTo(0, 0); return; }
      if (act === "new") {
        const r = await deckDialog({ title: "Tạo bộ mới", okText: "Tạo bộ" });
        if (!r) return;
        const id = "d-" + Date.now().toString(36);
        store.set("decks", customDecks().concat({ id, name: r.name, emoji: r.emoji }));
        setDeck(id);
        renderHome();
        toast(`Đã tạo bộ ${r.emoji} ${r.name} — bấm “Thêm cụm” để thêm cụm vào bộ`);
        return;
      }
      if (act === "edit") {
        const r = await deckDialog({ title: "Đổi tên bộ", name: cur.name, emoji: cur.emoji, okText: "Lưu" });
        if (!r) return;
        store.set("decks", customDecks().map(d => (d.id === cur.id ? Object.assign({}, d, r) : d)));
        renderHome();
        return;
      }
      if (act === "del") {
        const n = deckChunks(cur.id).length;
        if (!(await confirmDialog({
          title: `Xoá bộ “${esc(cur.emoji + " " + cur.name)}”?`,
          body: n ? `${n} cụm trong bộ sẽ chuyển về bộ <b>📚 Chunking</b>, điểm và tiến độ vẫn giữ nguyên.` : "Bộ này chưa có cụm nào.",
          okText: "Xoá bộ", danger: true
        }))) return;
        const map = store.get("chunk-deck", {});
        Object.keys(map).forEach(k => { if (map[k] === cur.id) delete map[k]; });
        store.set("chunk-deck", map);
        const added = store.get("chunks:added", []);
        if (added.some(c => c.deck === cur.id)) store.set("chunks:added", added.map(c => { if (c.deck !== cur.id) return c; const x = Object.assign({}, c); delete x.deck; return x; }));
        store.set("decks", customDecks().filter(d => d.id !== cur.id));
        setDeck("main");
        loadChunks();
        renderHome();
        toast("Đã xoá bộ");
      }
    });
  }

  // Đoán nghĩa tiếng Việt + câu gốc cho cụm vừa bôi đen (mảnh bậc thang trùng cụm, cả câu, hoặc chính cụm chunk)
  function quickGuess(text, source) {
    const N = t => Grader.normalizeText(t).join(" ");
    const nt = N(text), ns = N(source);
    const out = { vi: "", ctx: source, ctxVi: "", from: "" };
    const chunk = findExisting(text);
    if (chunk && normPhrase(matcherFor(chunk).label) === normPhrase(text)) out.vi = chunk.meaning || "";
    // Câu đang hiện trên màn hình (bong bóng tiếng Việt) được ưu tiên — cùng một mảnh có thể nằm trong nhiều câu
    const onScreen = new Set([...document.querySelectorAll(".tr-bubble")].map(el => el.textContent.trim()));
    let best = null;
    for (const c of CHUNKS) {
      const items = (c.sentences || []).map(s => ({ s, ens: s.en || [], vi: s.vi }))
        .concat(playlistFor(c).map(it => ({ s: null, ens: [it.en], vi: it.vi || "" })));
      for (const it of items) {
        const en = it.ens.find(e => { const ne = N(e); return ne.includes(ns) && ne.includes(nt); });
        if (!en) continue;
        const part = it.s && sentenceParts(c, it.s).find(x => x.vi && N(x.en) === nt);
        const vi = N(en) === nt ? it.vi || "" : part ? part.vi : "";
        const score = (onScreen.has((it.vi || "").trim()) ? 4 : 0) + (vi ? 2 : 0) + (N(en) === ns ? 1 : 0);
        if (!best || score > best.score) best = { score, ctx: en, ctxVi: it.vi || "", from: c.id, vi };
      }
    }
    if (best) Object.assign(out, { ctx: best.ctx, ctxVi: best.ctxVi, from: best.from, vi: out.vi || best.vi });
    return out;
  }
  // Hộp nhập cụm luyện nhanh → Promise<{ vi, en } | "delete" | "move" | null>
  function quickDialog({ title, en = "", vi = "", ctx = "", ctxVi = "", okText = "Lưu", canDelete = false, move = "" }) {
    return new Promise(resolve => {
      const wrap = document.createElement("div");
      wrap.className = "dlg-overlay";
      wrap.innerHTML = `
        <div class="dlg qk-dlg" role="dialog" aria-modal="true" aria-labelledby="dlg-title">
          <h3 id="dlg-title">${icon("zap")} ${title}</h3>
          <label class="field"><span>Tiếng Anh</span><input id="qd-en" value="${esc(en)}" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
          <label class="field"><span>Nghĩa tiếng Việt</span><input id="qd-vi" value="${esc(vi)}" placeholder="Gõ nghĩa tiếng Việt…" autocomplete="off"></label>
          ${ctx ? `<div class="qd-ctx"><span class="lb">Câu gốc</span>${ctxVi ? `<span>${esc(ctxVi)}</span>` : ""}<span class="en">${esc(ctx)}</span></div>` : ""}
          ${move ? `<button class="btn qd-move" data-ans="move">${move}</button>` : ""}
          <div class="dlg-actions">
            ${canDelete ? `<button class="btn danger qd-del" data-ans="del">${icon("trash")} Xoá</button>` : ""}
            <button class="btn" data-ans="0">Huỷ</button>
            <button class="btn primary" data-ans="1">${okText}</button>
          </div>
        </div>`;
      const inEn = wrap.querySelector("#qd-en"), inVi = wrap.querySelector("#qd-vi");
      const done = ans => {
        if (ans === "1") {
          const bad = [inEn, inVi].find(x => !x.value.trim());
          if (bad) { bad.classList.remove("err"); void bad.offsetWidth; bad.classList.add("err"); bad.focus(); return; }
        }
        document.removeEventListener("keydown", onKey, true);
        wrap.remove();
        resolve(ans === "1" ? { en: inEn.value.trim().replace(/\s+/g, " "), vi: inVi.value.trim().replace(/\s+/g, " ") }
          : ans === "del" ? "delete" : ans === "move" ? "move" : null);
      };
      const onKey = e => {
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); done("0"); }
        else if (e.key === "Enter" && (e.target === inEn || e.target === inVi) && !e.isComposing) { e.preventDefault(); e.stopPropagation(); done("1"); }
      };
      wrap.addEventListener("click", e => {
        const b = e.target.closest("[data-ans]");
        if (b) done(b.dataset.ans); else if (e.target === wrap) done("0");
      });
      document.addEventListener("keydown", onKey, true);
      document.body.appendChild(wrap);
      const first = en ? inVi : inEn;
      first.focus();
      first.setSelectionRange(first.value.length, first.value.length);
    });
  }
  // Bôi đen → ⚡ Luyện nhanh: gõ nghĩa tiếng Việt rồi lưu, vẫn ở lại trang đang học
  async function quickAddFlow(text, source) {
    const g = quickGuess(text, source);
    const r = await quickDialog({ title: "Thêm vào Luyện nhanh", en: text, vi: g.vi, ctx: g.ctx, ctxVi: g.ctxVi });
    if (!r) return;
    const had = findQuick(r.en);
    if (had) return toast(`“${r.en}” đã có trong ${quickWhere(had)}`);
    addQuick({ vi: r.vi, en: r.en, ctx: g.ctx, ctxVi: g.ctxVi, from: g.from });
    toast(`Đã thêm “${r.en}” vào Luyện nhanh · ${quickDue().length} cụm chờ luyện`);
    const tab = document.querySelector(".qk-tab");
    if (tab) tab.outerHTML = quickTabHtml(false);
  }

  const DECK_EMOJIS = ["📘", "✈️", "🍳", "🛒", "🏥", "💬", "🎬", "🏠", "💪", "🌱", "🎓", "❤️", "🎯", "💡", "👶", "💼"];
  // Hộp nhập tên + chọn biểu tượng cho bộ → Promise<{ name, emoji } | null>
  function deckDialog({ title, name = "", emoji = DECK_EMOJIS[0], okText }) {
    return new Promise(resolve => {
      const wrap = document.createElement("div");
      wrap.className = "dlg-overlay";
      wrap.innerHTML = `
        <div class="dlg deck-dlg" role="dialog" aria-modal="true" aria-labelledby="dlg-title">
          <h3 id="dlg-title">${title}</h3>
          <label class="field"><span>Tên bộ</span><input id="dk-name" maxlength="40" value="${esc(name)}" placeholder="Ví dụ: Du lịch, Đi chợ, Họp hành…" autocomplete="off"></label>
          <div class="field"><span>Biểu tượng</span>
            <div class="dk-emojis">${DECK_EMOJIS.map(x => `<button type="button" class="dk-e${x === emoji ? " on" : ""}" data-e="${x}" aria-label="${x}">${x}</button>`).join("")}</div></div>
          <div class="dlg-actions">
            <button class="btn" data-ans="0">Huỷ</button>
            <button class="btn primary" data-ans="1">${okText}</button>
          </div>
        </div>`;
      let pick = DECK_EMOJIS.includes(emoji) ? emoji : DECK_EMOJIS[0];
      const input = wrap.querySelector("#dk-name");
      const done = ok => {
        if (ok && !input.value.trim()) { input.focus(); input.classList.add("err"); return; }
        document.removeEventListener("keydown", onKey, true);
        wrap.remove();
        resolve(ok ? { name: input.value.trim(), emoji: pick } : null);
      };
      const onKey = e => {
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); done(false); }
        else if (e.key === "Enter" && e.target === input) { e.preventDefault(); e.stopPropagation(); done(true); }
      };
      wrap.addEventListener("click", e => {
        const em = e.target.closest("[data-e]");
        if (em) { pick = em.dataset.e; wrap.querySelectorAll(".dk-e").forEach(b => b.classList.toggle("on", b === em)); return; }
        const b = e.target.closest("[data-ans]");
        if (b) done(b.dataset.ans === "1"); else if (e.target === wrap) done(false);
      });
      input.addEventListener("input", () => input.classList.remove("err"));
      document.addEventListener("keydown", onKey, true);
      document.body.appendChild(wrap);
      input.focus();
    });
  }

  function pendingBoxHtml() {
    const list = pendingList();
    if (!list.length) return "";
    return `
      <section class="box pending-box">
        <div class="box-head"><h2>Cụm mới đang chờ <span class="muted">${list.length}</span></h2>
          <span class="hint">Bôi đen một cụm trong lúc luyện để lưu vào đây</span></div>
        ${list.map((p, i) => `
          <div class="pend-row">
            <span class="pend-ph">${esc(p.text)}</span>
            <span class="pend-src" title="${esc(p.source || "")}">${esc(p.source || "")}</span>
            <button class="btn sm primary" data-padd="${i}">${icon("plus")} Thêm cụm</button>
            <button class="icon-btn sm" data-pdel="${i}" title="Bỏ khỏi danh sách" aria-label="Bỏ khỏi danh sách">${icon("x")}</button>
          </div>`).join("")}
      </section>`;
  }

  // Thanh tiến độ phần Dịch: xanh dương khi đang làm, đủ 100% mới chuyển xanh lá
  function trMeterHtml(x) {
    const full = x.total > 0 && x.doneCount >= x.total;
    const tr = full ? { label: `Xong${x.best != null ? ` · ${x.best} điểm` : ""}`, w: 100, cls: "f-good" }
      : x.doneCount ? { label: `${x.doneCount}/${x.total} câu`, w: (x.doneCount / x.total) * 100, cls: "f-acc" }
      : { label: "Chưa làm", w: 0, cls: "" };
    return `<span class="meter${full ? " full" : ""}"><span class="meter-label"><span>Dịch</span><span>${tr.label}</span></span>
      <span class="track"><span class="${tr.cls}" style="width:${tr.w}%"></span></span></span>`;
  }

  // Ô mục tiêu hôm nay: mỗi cụm đạt 100/100 tô 1 ô
  function goalCardHtml(done, target) {
    const n = Math.min(target, 10);
    const filled = target <= 10 ? Math.min(done, n) : Math.round((Math.min(done, target) / target) * n);
    const note = done >= target ? (done > target ? `Vượt mục tiêu — đã có ${done} cụm đạt 100/100 hôm nay` : "Xong mục tiêu hôm nay — giỏi lắm!")
      : `Đạt <b>100/100</b> thêm ${target - done} cụm nữa là xong mục tiêu`;
    return `
      <section class="goal-card${done >= target ? " met" : ""}">
        <div class="gc-head"><b>Mục tiêu hôm nay</b><span>${done} / ${target} cụm</span>${(d => `<span class="gc-streak${d ? "" : " off"}" title="Chuỗi ${d} ngày liên tiếp">${icon("flame")}${d}</span>`)(streak())}</div>
        <div class="gc-blocks" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${Array.from({ length: n }, (_, k) =>
          k < filled ? `<span class="on">${icon("check")}</span>` : "<span></span>").join("")}</div>
        <p class="gc-note">${note}</p>
      </section>`;
  }

  const BADGES = ["blue", "purple", "teal", "pink", "orange"];
  function cardHtml(x, idx) {
    const { c } = x;
    const trFull = x.total > 0 && x.doneCount >= x.total;
    const badge = x.status === "ok" ? "gold" : BADGES[idx % BADGES.length];
    return `
      <a class="chunk-card" href="#/c/${encodeURIComponent(c.id)}"
         data-status="${x.status}"${trFull ? ' data-trdone="1"' : ""} data-q="${esc((c.chunk + " " + (c.meaning || "")).toLowerCase())}">
        <span class="badge b-${badge}">${icon(x.status === "ok" ? "crown" : "translate")}</span>
        <span class="cc-body">
          <span class="card-top">
            <span class="status ${STATUS[x.status][0]}">${STATUS[x.status][1]}</span>
            ${x.dueCount ? `<span class="tag t-due">${icon("refresh")} ${x.dueCount} câu đến hạn ôn</span>`
              : x.restUntil ? `<span class="tag t-rest">Ôn lại ${ddmm(parseDay(x.restUntil))}</span>` : ""}
            <button class="card-menu" data-menu="${esc(c.id)}" title="Sửa / xoá cụm" aria-label="Sửa hoặc xoá cụm">${icon("dots")}</button>
          </span>
          <span class="phrase">${esc(pretty(c.chunk))}</span>
          <span class="meaning">${esc(c.meaning || "")}</span>
          ${trMeterHtml(x)}
        </span>
      </a>`;
  }

  // =========================================================
  // TRANG MỘT CỤM
  // =========================================================
  const TABS = [
    { key: "translate", icon: "translate", label: "Dịch", long: " Việt → Anh" },
    { key: "listen", icon: "headphones", label: "Nghe", long: " & nhắc lại" },
    { key: "goi-y", icon: "bulb", label: "Gợi ý", long: " & nhắc lại" }
  ];

  function formulaHtml(c) {
    const parts = c.structure ? c.structure.split(/\s+\+\s+/)
      : [matcherFor(c).label].concat(/\.{3}|…/.test(c.chunk) ? ["…"] : []);
    const isSlot = p => /^(V\b|N\b|O\b|S\b|sb\b|sth\b|adj|adv|noun|verb|clause|mệnh đề|danh từ|động từ|…|\.\.\.)/i.test(p.trim());
    return parts.map(p => `<span class="pill ${isSlot(p) ? "slot" : "fixed"}">${esc(p)}</span>`).join('<span class="plus">+</span>');
  }

  function renderChunk(c, tab) {
    setDeck(deckOf(c));
    if (!TABS.some(t => t.key === tab)) tab = "translate";
    store.set("tab:" + c.id, tab);
    store.set("stats:last", c.id);
    document.title = `${pretty(c.chunk)} · Chunking`;
    ttsWant(c, true); // chuẩn bị giọng AI cho các câu của cụm này trước
    if (tab === "translate") {
      app.innerHTML = '<section id="pane"></section>';
      renderTranslate(c, app.querySelector("#pane"));
      return;
    }
    app.innerHTML = `
      <a class="back" href="#/">${icon("arrowLeft")} Tất cả cụm</a>
      <div class="hero">
        <h1>${esc(pretty(c.chunk))}</h1>
        <div class="hero-actions">
          <button class="icon-btn" id="say-chunk" title="Nghe phát âm" aria-label="Nghe phát âm">${icon("volume")}</button>
          <a class="icon-btn" href="#/c/${encodeURIComponent(c.id)}/sua" title="Sửa cụm" aria-label="Sửa cụm">${icon("edit")}</a>
        </div>
      </div>
      <div class="formula">${formulaHtml(c)}</div>
      <p class="hero-meaning">${esc(c.meaning || "")}</p>
      <nav class="seg">
        ${TABS.map(t => `<a class="tab${t.key === tab ? " on" : ""}" href="#/c/${encodeURIComponent(c.id)}/${t.key}">${icon(t.icon)}<span>${t.label}<span class="long">${t.long}</span></span></a>`).join("")}
      </nav>
      <section id="pane"></section>`;
    app.querySelector("#say-chunk").addEventListener("click", () => sayOnce(spokenChunk(c)));
    const pane = app.querySelector("#pane");
    if (tab === "listen") renderListen(c, pane, "repeat");
    else if (tab === "goi-y") renderListen(c, pane, "cue");
    else renderTranslate(c, pane);
  }

  // =========================================================
  // PHẦN 1 — DỊCH VIỆT → ANH
  // =========================================================
  function errWrap(raw) {
    const m = raw.match(/^([^\p{L}\p{N}']*)(.*?)([^\p{L}\p{N}']*)$/u);
    if (!m || !m[2]) return esc(raw);
    return `${esc(m[1])}<b class="err">${esc(m[2])}</b>${esc(m[3])}`;
  }

  // Ghép lại câu từ các từ đã đánh dấu: chỗ sai in đậm đỏ, chỗ thiếu "__", cụm chunk tô vàng
  function tokensHtml(tokens, text, isRef, gapEnd, matcher) {
    const r = matcher.range(text), pend = pendingRanges(text);
    let html = "", open = false;
    tokens.forEach((t, k) => {
      const inChunk = r && t.start < r[1] && t.end > r[0];
      const gap = !isRef && t.gap ? '<span class="gap">__</span> ' : "";
      if (open && (!inChunk || gap)) { html += "</mark>"; open = false; }
      html += (k ? " " : "") + gap;
      if (inChunk && !open) { html += "<mark>"; open = true; }
      const word = (isRef ? t.fix : t.err) ? errWrap(t.raw) : esc(t.raw);
      html += pend.some(([a, b]) => t.start < b && t.end > a) ? `<b class="pend">${word}</b>` : word;
    });
    if (open) html += "</mark>";
    if (gapEnd) html += ' <span class="gap">__</span>';
    return html;
  }

  const sayBtn = text => `<button class="icon-btn sm" data-say="${esc(text)}" title="Nghe câu này" aria-label="Nghe câu này">${icon("volume")}</button>`;
  const comment = sc => (sc === 10 ? "Chính xác!" : sc >= 8 ? "Rất tốt" : sc >= 5 ? "Khá — xem lại chỗ tô đỏ" : "Cần luyện thêm");

  function renderTranslate(c, pane) {
    const S = c.sentences || [];
    const N = S.length;
    const m = matcherFor(c);
    const label = m.label;
    const st = loadTr(c);
    const levels = [...new Set(S.map(s => s.level || ""))];
    const order = levels.flatMap(lv => S.map((_, i) => i).filter(i => (S[i].level || "") === lv));
    const results = S.map((s, i) => (st.gradedText[i] === null ? null : Grader.grade(st.gradedText[i], s.en, m)));
    // "Luyện đến khi đúng": câu chưa được 10/10 phải làm lại mới qua câu tiếp
    let strict = store.get("strict", true);

    const isGraded = i => st.gradedText[i] !== null;
    // dữ liệu bản cũ chưa có lịch sử điểm → lấy điểm lần chấm gần nhất
    S.forEach((_, i) => { if (isGraded(i) && !st.hist[i].length) st.hist[i] = [st.overrides[i] ? 10 : results[i].score]; });
    const tries = i => st.hist[i];
    const lastScore = i => (st.overrides[i] ? 10 : results[i].score);
    const passed = i => tries(i).includes(10);
    const isDone = i => (strict ? passed(i) : isGraded(i));
    const scoreOf = i => (strict ? tries(i)[0] || 0 : lastScore(i)); // chế độ chặt: tính điểm lần đầu
    const isStale = i => isGraded(i) && st.answers[i].trim() !== st.gradedText[i];
    // Đúng ngay lần đầu → nghỉ theo bậc 2 → 4 → 8 → 15 → 30 ngày (mờ đi, bỏ qua); phải làm lại mới đúng → hôm sau quay lại
    const resting = i => !!st.due[i] && st.due[i] > today() && tries(i)[0] === 10 && !st.help[i];
    const setDue = i => {
      const pass = tries(i)[0] === 10 && !st.overrides[i] && !st.help[i]; // có trợ giúp → mai ôn lại
      st.due[i] = today(addDays(new Date(), pass ? restDays(st.lvl[i]) : 1));
      st.review[i] = false;
    };
    const reviewTag = i => (st.review[i] ? '<span class="tag-review">Ôn lại</span>' : "");
    const allDone = () => N > 0 && order.every(isDone);
    const pctNow = () => Math.round((order.reduce((a, i) => a + scoreOf(i), 0) / (N * 10)) * 100);
    const save = () => store.set("tr:" + c.id, st);
    function nextUndone(from) {
      const k = order.indexOf(from);
      for (let j = 1; j <= N; j++) { const i = order[(k + j) % N]; if (!isDone(i)) return i; }
      return null;
    }
    const firstUndone = () => { const i = order.find(x => !isDone(x)); return i === undefined ? null : i; };

    let current = firstUndone();
    let viewing = null;      // câu đã làm đang mở ra xem lại (chọn trong danh sách câu)
    let newBest = false;
    let reviewing = false;   // vừa chấm xong câu hiện tại: hiện khung kết quả, Enter / TIẾP TỤC mới sang câu
    let announce = false;    // vừa làm xong cả bài → báo khi sang câu
    let sheetOpen = false;   // chế độ chặt, chấm chưa đúng: khung đỏ đang mở (bấm GÕ LẠI thì thu xuống)
    let listOpen = false;    // danh sách các câu (bấm thanh tiến độ)

    // Bậc thang cho câu khó: bước 1 gõ lại từng mảnh (đáp án hiện sẵn) → bước 2 chạm xếp chữ thành cả câu.
    // Tự bật với câu B2 lần đầu gặp; câu khác bấm "Chia nhỏ câu". Có dùng → câu tính "có trợ giúp", mai ôn lại.
    const PARTS = S.map(s => sentenceParts(c, s));
    let ladder = null;            // { i, step: "parts" | "bank", k, typed, msg, bank }
    const ladderOff = new Set();  // câu đã thoát bậc thang trong lần mở này → không tự bật lại
    let hintSt = { i: null, lvl: 0 }; // gợi ý tăng dần: 1 = khung câu, 2 = chữ cái đầu, 3 = đáp án
    const autoLadder = i => levelOf(i) === "B2" && PARTS[i].length >= 2 && !tries(i).length && !isGraded(i) && !st.review[i] && !st.help[i] && !ladderOff.has(i); // đã mở 1 lần thì thôi tự bật (vẫn có nút Chia nhỏ câu)
    const markHelp = i => { if (!st.help[i]) { st.help[i] = true; save(); } };

    let autoSay = store.get("auto-say", true); // chấm xong thì đọc câu đáp án đúng
    let resultReadyAt = 0, homeOnEnter = false;  // màn kết quả 100/100: Enter → về trang chủ
    pane.className = "tr-focus";
    pane.innerHTML = `
      <header class="tr-top">
        <a class="tr-close" href="#/" aria-label="Về trang chủ">${icon("x")}</a>
        <button class="tr-prog" id="open-list" aria-label="Xem danh sách các câu"></button>
        <button class="tr-more" id="tr-more" data-menu="tr" aria-label="Thêm: nghe, gợi ý, sửa cụm, làm lại">${icon("dots")}</button>
      </header>
      <div class="mode-row">
        <label class="switch" title="Câu chưa đúng 100% phải gõ lại mới qua câu tiếp"><input type="checkbox" id="strict"${strict ? " checked" : ""}> <b>Luyện đến khi đúng</b></label>
        <label class="switch" title="Mỗi lần chấm câu, app đọc câu đáp án đúng để luyện nghe luôn"><input type="checkbox" id="auto-say"${autoSay ? " checked" : ""}> <b>Tự đọc câu đúng</b></label>
      </div>
      <div id="stage" class="tr-stage"></div>
      <div id="result"></div>
      <div id="dock" class="tr-dock"></div>
      <div id="list-ov" class="list-ov" hidden></div>`;
    const progEl = pane.querySelector("#open-list");
    const stageEl = pane.querySelector("#stage");
    const resultEl = pane.querySelector("#result");
    const dockEl = pane.querySelector("#dock");
    const listOv = pane.querySelector("#list-ov");

    const grow = t => { t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; };
    const chip = (i, v = scoreOf(i)) => `<span class="score sc-${scoreClass(v)}">${v}/10</span>`;
    const triesHtml = i => tries(i).map((v, k) => `Lần ${k + 1}: <b class="t-${scoreClass(v)}">${v}/10</b>`).join(" → ");
    const levelOf = i => S[i].level || "";
    const numOf = i => order.indexOf(i) + 1;
    const touch = matchMedia("(hover: none)").matches; // điện thoại: không tự bật bàn phím khi chưa cần

    function render({ focus = false } = {}) {
      if (ladder && ladder.i !== current) ladder = null;
      if (!ladder && current !== null && viewing === null && !reviewing && autoLadder(current)) startLadder(current);
      if (hintSt.i !== current) hintSt = { i: current, lvl: 0 };
      renderProgress();
      renderStage();
      renderDock();
      renderResult();
      renderListSheet();
      const ta = stageEl.querySelector("textarea");
      if (!ta) return;
      grow(ta);
      updateLive();
      if (focus) { ta.focus({ preventScroll: true }); ta.setSelectionRange(ta.value.length, ta.value.length); }
    }

    // Thanh tiến độ dày + "3/10 ▾" (bấm để mở danh sách câu)
    function renderProgress() {
      const done = order.filter(isDone).length;
      progEl.innerHTML = `<span class="bar"><span style="width:${N ? (done / N) * 100 : 0}%"></span></span>
        <span class="cnt">${done}/${N}${icon("chevronDown")}</span>`;
    }

    const headHtml = (i, title) => `<div class="tr-q-head">${levelOf(i) ? `<span class="lvl">${esc(levelOf(i))}</span>` : ""}<h1>${title}</h1>${reviewTag(i)}</div>`;

    // Mỗi màn một câu: câu đang làm, hoặc câu đã làm đang xem lại
    function renderStage() {
      if (!N) { stageEl.innerHTML = '<p class="empty">Cụm này chưa có câu luyện dịch.</p>'; return; }
      if (viewing !== null) {
        const i = viewing;
        stageEl.innerHTML = `
          <div class="tr-q">
            ${headHtml(i, `Câu ${numOf(i)} · xem lại`)}
            <div class="tr-bubble">${esc(S[i].vi)}</div>
            ${resting(i) ? `<div class="rest-note">${icon("check")} Nghỉ đến ${fmtDay(st.due[i])} · lần ${st.lvl[i] + 1}</div>` : ""}
            ${tries(i).length > 1 ? `<div class="attempts">${triesHtml(i)}</div>` : ""}
            <div class="fb ${verdictCls(i)}">${feedbackHtml(i)}</div>
          </div>`;
        return;
      }
      if (current === null) { stageEl.innerHTML = ""; return; }
      const i = current;
      if (ladder) { stageEl.innerHTML = ladderHtml(i); return; }
      const retrying = strict && isGraded(i) && !passed(i); // đã chấm nhưng chưa đạt → đang làm lại
      const locked = reviewing && strict;                     // đúng rồi: khoá ô nhập, chờ TIẾP TỤC
      const hint = reviewing ? `<kbd>Enter</kbd> sang câu tiếp${strict ? "" : " · sửa câu rồi bấm KIỂM TRA để chấm lại"}`
        : sheetOpen ? "<kbd>Enter</kbd> gõ lại" : "<kbd>Enter</kbd> chấm điểm";
      stageEl.innerHTML = `
        <div class="tr-q">
          ${headHtml(i, "Dịch sang tiếng Anh")}
          <div class="tr-bubble">${esc(S[i].vi)}</div>
          <div class="tr-chunk">Dùng cụm <mark>${esc(label)}</mark>${!reviewing && PARTS[i].length
            ? `<button class="lad-open" data-ladder>${icon("ladder")} Chia nhỏ câu</button>` : ""}</div>
          ${!reviewing && hintSt.i === i && hintSt.lvl ? hintHtml(i) : ""}
          ${strict && tries(i).length ? `<div class="attempts">${triesHtml(i)}${retrying ? " · chưa đúng 100% — <b>gõ lại cả câu</b>" : ""}</div>` : ""}
          <textarea rows="3" spellcheck="false" autocomplete="off" autocapitalize="sentences"${locked ? " readonly" : ""}
            placeholder="${retrying ? "Gõ lại cả câu…" : "Gõ câu tiếng Anh…"}" aria-label="Câu trả lời câu ${numOf(i)}">${esc(st.answers[i])}</textarea>
          <div class="live"><span class="live-status" id="live"></span><span class="live-actions kbd-only"><span>${hint}</span></span></div>
        </div>`;
    }

    // ---------- Bậc thang ----------
    function startLadder(i) {
      ladder = { i, step: "parts", k: 0, typed: "", msg: "", bank: null };
      sheetOpen = false;
      markHelp(i);
      sayPart();
    }
    function sayPart() { if (autoSay && ladder && ladder.step === "parts") sayOnce(PARTS[ladder.i][ladder.k].en); }
    function exitLadder() { if (!ladder) return; ladderOff.add(ladder.i); ladder = null; render({ focus: true }); }
    const normW = t => Grader.normalizeText(t).join(" ");
    function ladderHtml(i) {
      const P = PARTS[i], L = ladder;
      if (L.step === "parts") {
        return `
        <div class="tr-q lad">
          ${headHtml(i, P.length > 1 ? "Học từng mảnh" : "Nhìn & gõ lại")}
          <p class="lad-sub">${icon("ladder")} Bước 1/2 · Nhìn đáp án, gõ lại ${P.length > 1 ? "từng mảnh" : "cả câu"}</p>
          <div class="tr-bubble">${esc(S[i].vi)}</div>
          <ol class="lad-parts">${P.map((p, k) => {
            const vi = p.vi ? `<span class="lp-vi">${esc(p.vi)}</span>` : "";
            if (k < L.k) return `<li class="done">${vi}<span class="lp-en" data-en>${icon("check")}<span>${highlight(c, p.en)}</span></span></li>`;
            if (k > L.k) return `<li class="todo">${vi}<span class="lp-en">• • •</span></li>`;
            return `<li class="cur">${vi}<span class="lp-en" data-en><span>${highlight(c, p.en)}</span>${sayBtn(p.en)}</span>
              <textarea class="lad-in" rows="1" spellcheck="false" autocomplete="off" autocapitalize="sentences" placeholder="${P.length > 1 ? "Gõ lại mảnh này…" : "Gõ lại câu này…"}" aria-label="Gõ lại mảnh ${k + 1}">${esc(L.typed)}</textarea>
              <span class="lad-msg">${L.msg}</span></li>`;
          }).join("")}</ol>
        </div>`;
      }
      const B = L.bank;
      return `
        <div class="tr-q lad">
          ${headHtml(i, "Ghép cả câu")}
          <p class="lad-sub">${icon("ladder")} Bước 2/2 · Chạm các chữ theo đúng thứ tự (chạm lại để bỏ ra)</p>
          <div class="tr-bubble">${esc(S[i].vi)}</div>
          <div class="bank-ans">${B.placed.map((id, k) => `<button class="tile${B.tiles[id].chunk ? " chunk" : ""}${k < B.ok ? " ok" : ""}" data-unplace="${k}">${esc(B.tiles[id].t)}</button>`).join("")}</div>
          <div class="bank">${B.order.map(id => `<button class="tile${B.tiles[id].chunk ? " chunk" : ""}${B.placed.includes(id) ? " used" : ""}" data-place="${id}"${B.placed.includes(id) ? ' tabindex="-1" aria-hidden="true"' : ""}>${esc(B.tiles[id].t)}</button>`).join("")}</div>
          <span class="lad-msg">${L.msg}</span>
        </div>`;
    }
    // Chữ để xếp: các chữ của đáp án chính, cụm chunk (không có chỗ trống) gộp thành 1 thẻ
    function makeBank(i) {
      const en0 = S[i].en[0], r = /…/.test(label) ? null : m.range(en0), tiles = [], re = /\S+/g;
      const clean = w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}%]+$/gu, "");
      let x;
      while ((x = re.exec(en0))) {
        const a = x.index, b = a + x[0].length;
        if (r && a >= r[0] && b <= r[1] + 1) {
          if (!tiles.length || !tiles[tiles.length - 1].chunk) tiles.push({ t: clean(en0.slice(r[0], r[1])), chunk: true });
          continue;
        }
        const t = clean(x[0]);
        if (t) tiles.push({ t, chunk: false });
      }
      tiles.forEach(t => { t.n = normW(t.t); });
      const order = tiles.map((_, k) => k);
      for (let tries = 0; tries < 5; tries++) {
        for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; }
        if (order.length < 3 || order.some((v, k) => v !== k)) break;
      }
      return { tiles, order, placed: [], ok: 0 };
    }
    function checkPart(byEnter) {
      const L = ladder, P = PARTS[L.i], want = normW(P[L.k].en), got = normW(L.typed);
      if (got && got === want) {
        L.k++; L.typed = ""; L.msg = "";
        if (L.k >= P.length) { L.step = "bank"; L.bank = makeBank(L.i); L.msg = ""; render(); return; }
        sayPart();
        render({ focus: true });
        return;
      }
      if (!byEnter) return;
      const a = got.split(" ").filter(Boolean), b = want.split(" ");
      let k = 0;
      while (k < a.length && a[k] === b[k]) k++;
      const msgEl = stageEl.querySelector(".lad-msg"), ta = stageEl.querySelector(".lad-in");
      L.msg = !a.length ? `Gõ lại ${P.length > 1 ? "mảnh" : "câu"} tiếng Anh ở trên nhé` : `Đúng ${k}/${b.length} chữ — chữ “${esc(b[k] || "")}” chưa khớp`;
      if (msgEl) msgEl.innerHTML = L.msg;
      if (ta) { ta.classList.remove("shake"); void ta.offsetWidth; ta.classList.add("shake"); }
    }
    function checkBank() {
      const B = ladder.bank, want = B.tiles.map(t => t.n), got = B.placed.map(id => B.tiles[id].n);
      let k = 0;
      while (k < got.length && got[k] === want[k]) k++;
      if (k === want.length) { finishLadder(); return; }
      if (k === got.length) ladder.msg = got.length ? `Đúng ${k} chữ đầu — xếp tiếp nhé` : "Chạm vào các chữ bên dưới để ghép câu";
      else { B.placed = B.placed.slice(0, k); ladder.msg = `Chưa đúng — giữ lại ${k} chữ đầu đúng, xếp tiếp phần sau nhé`; }
      B.ok = k;
      render();
      if (k < got.length) { const el = stageEl.querySelector(".bank-ans"); el.classList.add("shake"); }
    }
    // Xếp đúng cả câu → chấm như bình thường (đáp án chính), câu tính "có trợ giúp"
    function finishLadder() {
      const i = ladder.i;
      ladderOff.add(i);
      ladder = null;
      st.answers[i] = S[i].en[0];
      gradeCurrent(false);
    }

    // ---------- Gợi ý tăng dần ----------
    const HINT_KEEP = new Set(("a an the to of in on at for with from by about into over and or but so if when because although though while before after than then " +
      "that this these those is am are was were be been being it its i you he she we they me him her us them my your his our their not no do does did " +
      "can could will would should must may might just also very as there here what who which where how all some any every each more most").split(" "));
    function clozeHtml(text, lvl) {
      const r = m.range(text), labelW = new Set(normW(label).split(" ")), re = /\S+/g;
      let out = "", last = 0, x, open = false; // open: đang trong <mark> của cụm (gộp các chữ liền nhau)
      while ((x = re.exec(text))) {
        const gap = esc(text.slice(last, x.index));
        last = x.index + x[0].length;
        const [, pre, core, post] = x[0].match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}%]*)$/u);
        const w = core.toLowerCase().replace(/[‘’]/g, "'"), base = w.split("'")[0];
        const inChunk = r && x.index >= r[0] && last <= r[1] + 1 && (!/…/.test(label) || labelW.has(normW(core)));
        if (inChunk) { out += (open ? gap : gap + "<mark>") + esc(x[0]); open = true; continue; }
        if (open) { out += "</mark>"; open = false; }
        const html = !core || HINT_KEEP.has(w) || (w.includes("'") && HINT_KEEP.has(base)) ? esc(core)
          : `<span class="bl">${lvl >= 2 ? esc(core[0]) : ""}${"_".repeat(Math.max(lvl >= 2 ? 1 : 2, core.length - (lvl >= 2 ? 1 : 0)))}</span>`;
        out += gap + esc(pre) + html + esc(post);
      }
      return out + (open ? "</mark>" : "") + esc(text.slice(last));
    }
    function hintHtml(i) {
      const en0 = S[i].en[0];
      if (hintSt.lvl >= 3) return `<div class="tr-hint full"><span class="lb">Đáp án</span><span class="tx" data-en>${highlight(c, en0)}</span>${sayBtn(en0)}</div>`;
      return `<div class="tr-hint"><span class="lb">Gợi ý ${hintSt.lvl}/2</span><span class="tx cloze">${clozeHtml(en0, hintSt.lvl)}</span></div>`;
    }
    function moreHint() {
      const i = current;
      if (i === null) return;
      hintSt = { i, lvl: Math.min(3, (hintSt.i === i ? hintSt.lvl : 0) + 1) };
      markHelp(i);
      render({ focus: !touch });
    }
    const hintLabel = () => (hintSt.lvl === 0 ? `${icon("bulb")} GỢI Ý` : hintSt.lvl === 1 ? `${icon("bulb")} GỢI Ý THÊM` : `${icon("eye")} XEM ĐÁP ÁN`);

    // Đáy màn hình: GỢI Ý / KIỂM TRA; chấm xong thì khung xanh / đỏ trượt lên kèm TIẾP TỤC / GÕ LẠI
    function renderDock() {
      if (viewing !== null) {
        dockEl.hidden = false;
        dockEl.className = "tr-dock";
        dockEl.innerHTML = `<div class="dock-row"><button class="btn big" data-back>${icon("arrowLeft")} ${current === null ? "VỀ MÀN KẾT QUẢ" : "QUAY LẠI CÂU ĐANG LÀM"}</button></div>`;
        return;
      }
      if (current === null || !N) { dockEl.hidden = true; dockEl.innerHTML = ""; return; }
      dockEl.hidden = false;
      if (ladder) {
        dockEl.className = "tr-dock";
        dockEl.innerHTML = `<div class="dock-row"><button class="btn big" data-ladder-exit>${ladder.step === "parts" ? "TỰ DỊCH" : "GÕ CẢ CÂU"}</button>
          <button class="btn big primary" data-lad-check>KIỂM TRA</button></div>`;
        return;
      }
      const i = current, graded = isGraded(i);
      let cls = "", html;
      if (strict && graded && !passed(i)) {                       // chưa đúng → gõ lại
        if (sheetOpen) {
          cls = " sheet v-bad";
          html = `<div class="sheet-body">${feedbackHtml(i)}</div>
            <div class="dock-row"><button class="btn big danger-solid" data-retype>GÕ LẠI</button></div>`;
        } else {
          html = `<div class="dock-row"><button class="btn big" data-peek-open>${icon("eye")} ĐÁP ÁN</button><button class="btn big primary" data-check>KIỂM TRA</button></div>`;
        }
      } else if (graded && !isStale(i) && (reviewing || !strict)) { // chấm xong → xem kết quả rồi sang câu
        cls = " sheet " + verdictCls(i);
        html = `<div class="sheet-body">${feedbackHtml(i)}</div>
          <div class="dock-row"><button class="btn big primary" data-next>${nextUndone(i) === null ? "XEM KẾT QUẢ" : "TIẾP TỤC"}</button></div>`;
      } else {
        html = `${graded ? '<p class="stale-hint">Bạn đã sửa câu — bấm KIỂM TRA để chấm lại</p>' : ""}
          <div class="dock-row">${graded || hintSt.lvl >= 3 ? "" : `<button class="btn big" data-hint>${hintLabel()}</button>`}<button class="btn big primary" data-check>KIỂM TRA</button></div>`;
      }
      dockEl.className = "tr-dock" + cls;
      dockEl.innerHTML = html;
    }

    // Danh sách các câu (tấm trượt từ dưới lên)
    function listRowHtml(i) {
      const n = numOf(i), k = tries(i).length;
      if (i === current) return `<button class="ls-row cur" data-go="${i}"><span class="ls-n">${n}</span>
        <span class="ls-tx"><span class="t">${esc(S[i].vi)}</span></span><span class="ls-cur">ĐANG LÀM</span></button>`;
      if (isDone(i)) {
        const txt = st.gradedText[i];
        const sub = resting(i) ? `<small class="ok">Nghỉ đến ${fmtDay(st.due[i])} · lần ${st.lvl[i] + 1}</small>`
          : st.help[i] ? `<small class="mid">Có trợ giúp${st.due[i] ? ` · ôn lại ${fmtDay(st.due[i])}` : ""}</small>`
          : strict && k > 1 ? `<small class="mid">Làm ${k} lần mới đúng${st.due[i] ? ` · ôn lại ${fmtDay(st.due[i])}` : ""}</small>` : "";
        return `<button class="ls-row done" data-go="${i}"><span class="ls-n">${icon("check")}</span>
          <span class="ls-tx"><span class="t">${txt ? esc(txt) : "Đã xem đáp án"}</span>${sub}</span>${chip(i)}</button>`;
      }
      return `<button class="ls-row todo${strict ? " locked" : ""}" data-go="${i}"><span class="ls-n">${n}</span>
        <span class="ls-tx"><span class="t">${esc(S[i].vi)}</span></span>${st.review[i] ? '<span class="tag-review">Ôn lại</span>' : strict ? icon("lock") : ""}</button>`;
    }
    function renderListSheet() {
      listOv.hidden = !listOpen;
      document.body.classList.toggle("no-scroll", listOpen);
      if (!listOpen) { listOv.innerHTML = ""; return; }
      const done = order.filter(isDone).length;
      listOv.innerHTML = `
        <div class="list-sheet" role="dialog" aria-modal="true" aria-label="Danh sách các câu">
          <div class="grabber"></div>
          <div class="ls-head"><div><b>${N} câu · ${esc(pretty(c.chunk))}</b><small>${done}/${N} xong · bấm câu đã làm để xem lại đáp án</small></div>
            <button class="icon-btn" data-close-list aria-label="Đóng">${icon("x")}</button></div>
          <div class="ls-body">${levels.map(lv => `
            <div class="level"><b>${esc(lv || "—")}</b>${lv === "B1" ? "Cơ bản" : lv === "B2" ? "Nâng cao" : ""}</div>
            ${order.filter(i => levelOf(i) === lv).map(listRowHtml).join("")}`).join("")}</div>
        </div>`;
    }

    const verdictCls = i => (lastScore(i) >= 10 ? "v-good" : "v-bad");
    function feedbackHtml(i) {
      const r = results[i], s = S[i], sc = lastScore(i); // phần sửa luôn theo lần chấm gần nhất
      let top, lines;
      if (r.empty) {
        top = `<span class="no">${icon("x")} Chưa trả lời</span>`;
        lines = `<div class="fix-line"><span class="lb">Đáp án</span><span class="tx" data-en>${highlight(c, r.best)}</span>${sayBtn(r.best)}</div>`;
      } else {
        top = (r.chunkUsed
          ? `<span class="ok">${icon("circleCheck")} Đã dùng cụm “${esc(label)}”</span>`
          : `<span class="no">${icon("x")} Chưa dùng đúng cụm “${esc(label)}”</span>`)
          + `<span class="note">${st.overrides[i] ? "Tự chấm: đúng ý" : st.help[i] && sc >= 10 ? "Có trợ giúp — mai gõ lại không cần gợi ý nhé" : comment(sc)}</span>`;
        const yours = tokensHtml(r.marks.user, st.gradedText[i], false, r.marks.gapEnd, m);
        lines = r.sim > 0.999
          ? `<div class="fix-line"><span class="lb">Bạn viết</span><span class="tx" data-en>${yours}</span>${sayBtn(r.best)}</div>`
          : `<div class="fix-line"><span class="lb">Bạn viết</span><span class="tx" data-en>${yours}</span></div>
             <div class="fix-line"><span class="lb">Sửa lại</span><span class="tx" data-en>${tokensHtml(r.marks.ref, r.best, true, false, m)}</span>${sayBtn(r.best)}</div>`;
      }
      const others = s.en.filter(a => a !== r.best);
      const actions = r.empty || sc >= 10 ? "" : `<div class="fb-actions">
          ${strict ? "" : `<button class="link" data-self="${i}">Câu của mình cũng đúng ý → tính 10/10</button>`}
          <a class="link muted-link" href="#/tuong-duong">${icon("equal")} Thêm từ tương đương</a></div>`;
      const verdict = sc >= 10 ? `${icon("circleCheck")} Tuyệt vời!` : r.empty ? `${icon("x")} Đáp án` : `${icon("x")} Chưa đúng`;
      return `
        <div class="fb-verdict">${verdict}<span class="fb-score">${sc}/10</span></div>
        <div class="fb-top">${top}</div>
        <div class="fix-lines">${lines}</div>
        ${others.length ? `<div class="alts"><div class="lb">Cách khác</div>${others.map(a => `<div><span data-en>${highlight(c, a)}</span>${sayBtn(a)}</div>`).join("")}</div>` : ""}
        ${actions}`;
    }

    function renderResult() {
      if (!allDone() || reviewing || current !== null || viewing !== null) { resultEl.innerHTML = ""; resultEl.dataset.key = ""; homeOnEnter = false; return; }
      const pct = pctNow();
      const perfect = pct === 100;
      const wrong = order.filter(i => (strict ? scoreOf(i) < 10 : scoreOf(i) < 8));
      const retries = order.reduce((a, i) => a + Math.max(0, tries(i).length - 1), 0);
      const key = `${strict}|${pct}|${wrong.length}|${retries}|${newBest}`;
      if (resultEl.dataset.key === key) return; // tránh chạy lại hiệu ứng khi không đổi
      resultEl.dataset.key = key;
      homeOnEnter = perfect;
      resultReadyAt = Date.now();
      const byLevel = levels.map(lv => {
        const idx = order.filter(i => (S[i].level || "") === lv);
        return `${esc(lv || "—")} <b>${idx.reduce((a, i) => a + scoreOf(i), 0)}</b>/${idx.length * 10}`;
      }).join(" · ");
      const used = order.filter(i => results[i].chunkUsed || st.overrides[i]).length;
      const firstTry = order.filter(i => tries(i)[0] === 10 && !st.help[i]).length;
      const title = pct >= 90 ? "Xuất sắc!" : pct >= 75 ? "Tốt lắm!" : pct >= 50 ? "Khá ổn" : "Cần luyện thêm";
      const ring = pct >= 80 ? "st-good" : pct >= 50 ? "st-mid-c" : "st-bad";
      const dues = order.map(i => st.due[i]).filter(Boolean).sort();
      const chunkMs = ((store.get("stats:log", {})[today()] || {}).c || {})[c.id] || 0;
      const goalDone = perfectToday(), goal = goalTarget();
      resultEl.innerHTML = `
        <div class="result">
          <div class="ring-wrap">
            <svg viewBox="0 0 100 100"><circle class="track-c" cx="50" cy="50" r="44"/>
              <circle class="prog-c ${ring}" cx="50" cy="50" r="44" pathLength="100" style="stroke-dashoffset:100"/></svg>
            <div class="center"><b>${pct}</b><small>/ 100</small></div>
          </div>
          <h2${pct >= 80 ? "" : ' class="mid"'}>${title}${newBest ? '<span class="new-best">Kỷ lục mới</span>' : ""}</h2>
          <p class="r-sub">Bạn đã dịch xong cụm <b>${esc(pretty(c.chunk))}</b></p>
          <div class="r-tiles">
            <div class="r-tile t-green"><span>ĐIỂM</span><b>${pct}</b></div>
            <div class="r-tile t-blue"><span>${strict ? "ĐÚNG NGAY" : "DÙNG ĐÚNG CỤM"}</span><b>${strict ? firstTry : used}/${N}</b></div>
            <div class="r-tile t-orange"><span>THỜI GIAN</span><b>${chunkMs ? fmtDur(chunkMs, true) : "—"}</b></div>
          </div>
          <div class="r-row">
            <span class="r-ic">${icon("calendar")}</span>
            <span><b class="r-title">${dues.length ? `Ôn lại từ ${fmtDay(dues[0])}` : "Chưa có lịch ôn"}</b>
              <small>${strict ? `Điểm lần đầu: ${byLevel} · làm lại ${retries} lần` : `${byLevel} · cao nhất ${store.get("best:" + c.id, pct)}`}</small></span>
          </div>
          <div class="r-goal${goalDone >= goal ? " met" : ""}">
            <span class="r-goal-head"><b>Mục tiêu hôm nay</b><span>${goalDone} / ${goal} cụm</span></span>
            <span class="r-goal-bar">${Array.from({ length: Math.min(goal, 10) }, (_, k) => `<i class="${k < Math.min(goalDone, 10) ? "on" : ""}"></i>`).join("")}</span>
          </div>
          <div class="actions">
            ${wrong.length ? `<button class="btn big primary" id="retry-wrong">${icon("refresh")} LÀM LẠI ${wrong.length} CÂU ${strict ? "SAI" : "CHƯA TỐT"}</button>` : ""}
            <button class="btn big${wrong.length ? "" : " primary"}" id="go-home-next" title="Về trang chủ, tới cụm đầu tiên chưa xong phần Dịch">VỀ TRANG CHỦ</button>
            <a class="btn big" href="#/c/${encodeURIComponent(c.id)}/listen">${icon("headphones")} SANG PHẦN NGHE</a>
          </div>
        </div>`;
      const circle = resultEl.querySelector(".prog-c");
      requestAnimationFrame(() => requestAnimationFrame(() => { circle.style.strokeDashoffset = 100 - pct; }));
    }

    function updateLive(error) {
      const el = stageEl.querySelector("#live");
      if (!el || current === null) return;
      const v = st.answers[current].trim();
      if (reviewing && !error && (strict || !isStale(current))) { el.className = "live-status"; el.innerHTML = ""; return; }
      if (error) { el.className = "live-status err"; el.innerHTML = `${icon("alert")} ${error}`; }
      else if (!v) { el.className = "live-status"; el.innerHTML = ""; }
      else if (m.test(v)) { el.className = "live-status ok"; el.innerHTML = `${icon("circleCheck")} Đã có cụm “${esc(label)}”`; }
      else { el.className = "live-status no"; el.innerHTML = `${icon("alert")} Chưa thấy cụm “${esc(label)}”`; }
    }

    function checkComplete(announce) {
      if (!allDone()) return;
      const pct = pctNow();
      const prev = store.get("best:" + c.id, null);
      newBest = prev != null && pct > prev;
      if (prev == null || pct > prev) store.set("best:" + c.id, pct);
      const todayLog = store.get("stats:log", {})[today()] || {};
      if (pct === 100 && !(todayLog.p || {})[c.id]) logDay(e => { e.p = Object.assign({}, e.p, { [c.id]: 1 }); }); // tính vào mục tiêu hôm nay
      if (announce) toast(`Hoàn thành ${N} câu — ${pct}/100 điểm`);
    }

    function gradeCurrent(skip) {
      const i = current;
      if (i === null) return;
      const text = skip ? "" : st.answers[i].trim();
      if (!skip && !text) {
        const ta = stageEl.querySelector("textarea");
        ta.classList.remove("shake"); void ta.offsetWidth; ta.classList.add("shake");
        updateLive("Gõ câu tiếng Anh trước đã — bí thì bấm “Gợi ý”");
        return;
      }
      const wasDone = allDone();
      st.gradedText[i] = text;
      st.overrides[i] = false;
      results[i] = Grader.grade(text, S[i].en, m);
      if (autoSay && results[i].best) sayOnce(results[i].best); // đúng hay sai đều đọc câu đáp án để luyện nghe
      st.hist[i] = tries(i).concat(results[i].score);
      logDay(e => { e.graded++; e.scoreSum += results[i].score; });
      markToday();
      viewing = null;
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); // điện thoại: hạ bàn phím để thấy khung kết quả
      if (strict && results[i].score < 10) {
        st.answers[i] = "";                 // chưa đúng 100% → ở lại, gõ lại từ đầu
        save();
        sheetOpen = true;                   // khung đỏ: xem đáp án rồi bấm GÕ LẠI
        render();
        return;
      }
      setDue(i);
      save();
      reviewing = true;                     // dừng lại ở câu này để xem kết quả
      announce = announce || !wasDone;
      render();
    }

    // Enter lần 2 (hoặc nút "Câu tiếp"): sang câu chưa làm tiếp theo
    function advance() {
      const i = current;
      reviewing = false;
      sheetOpen = false;
      viewing = null;
      current = nextUndone(i);
      checkComplete(announce);
      announce = false;
      render({ focus: current !== null });
      window.scrollTo(0, 0);
    }

    function stopReview() { reviewing = false; announce = false; }
    function clearSentence(i) { st.gradedText[i] = null; st.overrides[i] = false; st.answers[i] = ""; st.hist[i] = []; st.due[i] = null; st.review[i] = false; st.help[i] = false; results[i] = null; ladderOff.delete(i); }

    function retryWrong() {
      const wrong = order.filter(i => (strict ? scoreOf(i) < 10 : scoreOf(i) < 8));
      wrong.forEach(clearSentence);
      save();
      stopReview();
      newBest = false;
      viewing = null; sheetOpen = false;
      current = wrong.length ? wrong[0] : null;
      render({ focus: !touch });
      window.scrollTo(0, 0);
    }

    async function resetAll() {
      const ok = await confirmDialog({
        title: "Làm lại cả bài?",
        body: `Xoá kết quả cả ${N} câu của cụm này để dịch lại từ đầu.`,
        okText: "Làm lại", danger: true
      });
      if (!ok) return;
      for (let i = 0; i < N; i++) clearSentence(i);
      save();
      stopReview();
      newBest = false; viewing = null; sheetOpen = false; current = N ? order[0] : null;
      render({ focus: !touch });
      window.scrollTo(0, 0);
    }

    // ---------- Sự kiện ----------
    pane.querySelector("#strict").addEventListener("change", e => {
      strict = e.target.checked;
      store.set("strict", strict);
      stopReview();
      current = firstUndone();
      viewing = null; sheetOpen = false;
      newBest = false;
      render({ focus: current !== null && !touch });
      toast(strict ? "Đã bật: câu chưa đúng 100% phải làm lại" : "Đã tắt chế độ luyện đến khi đúng");
    });
    pane.querySelector("#auto-say").addEventListener("change", e => {
      autoSay = e.target.checked;
      store.set("auto-say", autoSay);
      if (!autoSay) Speech.cancel();
    });
    const retype = () => { sheetOpen = false; render({ focus: true }); };
    const closeList = () => { listOpen = false; renderListSheet(); };
    function openMenu(btn) {
      PopMenu.open(btn, [
        { act: "listen", icon: "headphones", label: "Nghe & nhắc lại" },
        { act: "cue", icon: "bulb", label: "Gợi ý & nhắc lại" },
        { act: "say", icon: "volume", label: "Nghe phát âm cụm" },
        { act: "voice", icon: "wave", label: "Giọng đọc" },
        { act: "edit", icon: "edit", label: "Sửa cụm" },
        { act: "reset", icon: "refresh", label: "Làm lại cả bài", danger: true }
      ], act => {
        const base = `#/c/${encodeURIComponent(c.id)}`;
        if (act === "listen") location.hash = base + "/listen";
        else if (act === "cue") location.hash = base + "/goi-y";
        else if (act === "edit") location.hash = base + "/sua";
        else if (act === "say") sayOnce(spokenChunk(c));
        else if (act === "voice") openVoiceSheet();
        else if (act === "reset") resetAll();
      }, `<b><mark>${esc(pretty(c.chunk))}</mark></b><span>${esc(c.meaning || "")}</span>`);
    }
    pane.addEventListener("click", e => {
      const t = e.target;
      if (!t.closest("button, a, input, label") && !window.getSelection().isCollapsed) return; // đang bôi đen chữ
      if (t === listOv || t.closest("[data-close-list]")) return closeList();
      if (t.closest("#open-list")) { listOpen = true; return renderListSheet(); }
      if (t.closest("#tr-more")) return openMenu(t.closest("#tr-more"));
      const say = t.closest("[data-say]");
      if (say) return sayOnce(say.dataset.say);
      const self = t.closest("[data-self]");
      if (self) {
        st.overrides[+self.dataset.self] = true;
        setDue(+self.dataset.self);
        save(); checkComplete(false); render();
        return;
      }
      if (t.closest("[data-ladder]")) { if (current !== null) { startLadder(current); render({ focus: true }); } return; }
      if (t.closest("[data-ladder-exit]")) return exitLadder();
      if (t.closest("[data-lad-check]")) return ladder && (ladder.step === "parts" ? checkPart(true) : checkBank());
      const place = t.closest("[data-place]");
      if (place && ladder && ladder.bank) {
        const B = ladder.bank, id = +place.dataset.place;
        if (!B.placed.includes(id)) { B.placed.push(id); ladder.msg = ""; if (B.placed.length === B.tiles.length) return checkBank(); render(); }
        return;
      }
      const unplace = t.closest("[data-unplace]");
      if (unplace && ladder && ladder.bank) {
        const B = ladder.bank, k = +unplace.dataset.unplace;
        B.placed.splice(k, 1); B.ok = Math.min(B.ok, k); ladder.msg = "";
        render();
        return;
      }
      if (t.closest("[data-hint]")) return moreHint();
      if (t.closest("[data-next]")) return advance();
      if (t.closest("[data-check]")) return gradeCurrent(false);
      if (t.closest("[data-skip]")) return gradeCurrent(true);
      if (t.closest("[data-retype]")) return retype();
      if (t.closest("[data-peek-open]")) { sheetOpen = true; return render(); }
      if (t.closest("[data-back]")) { viewing = null; render({ focus: current !== null && !touch }); window.scrollTo(0, 0); return; }
      if (t.closest("#retry-wrong")) return retryWrong();
      if (t.closest("#go-home-next")) { store.set("home-focus", "next"); location.hash = "#/"; return; }
      const go = t.closest("[data-go]");
      if (!go) return;
      const i = +go.dataset.go;
      if (i === current) { viewing = null; listOpen = false; render({ focus: !touch }); return; }
      if (strict) {
        if (!isDone(i)) { toast(reviewing ? "Bấm TIẾP TỤC để sang câu tiếp" : "Làm đúng câu hiện tại trước đã"); return; }
        viewing = i; listOpen = false;             // chỉ mở ra xem lại, không làm lại
        render();
        window.scrollTo(0, 0);
        return;
      }
      stopReview();
      current = i;
      viewing = null; listOpen = false; sheetOpen = false;
      render({ focus: !touch });
      window.scrollTo(0, 0);
    });
    pane.addEventListener("input", e => {
      if (e.target.classList.contains("lad-in")) {
        if (!ladder) return;
        ladder.typed = e.target.value.replace(/\s*\n\s*/g, " ");
        grow(e.target);
        checkPart(false); // gõ khớp mảnh là tự sang mảnh tiếp
        return;
      }
      if (e.target.tagName !== "TEXTAREA" || current === null) return;
      st.answers[current] = e.target.value.replace(/\s*\n\s*/g, " ");
      grow(e.target);
      save();
      updateLive();
      if (sheetOpen) sheetOpen = false;
      if (isGraded(current)) renderDock(); // sửa câu đã chấm → nút KIỂM TRA để chấm lại
    });
    // Phím tắt khi không gõ trong ô: Enter = TIẾP TỤC / GÕ LẠI / quay lại; màn 100/100: Enter = về trang chủ; Esc đóng danh sách
    const onDocKey = e => {
      if (e.key === "Escape" && listOpen) { e.preventDefault(); return closeList(); }
      if (ladder && ladder.step === "bank" && viewing === null && !listOpen && !document.querySelector(".dlg-overlay")
        && !/^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName)) {
        if (e.key === "Enter") { e.preventDefault(); return checkBank(); }
        if (e.key === "Backspace" && ladder.bank.placed.length) {
          e.preventDefault(); ladder.bank.placed.pop(); ladder.bank.ok = Math.min(ladder.bank.ok, ladder.bank.placed.length); ladder.msg = ""; return render();
        }
      }
      if (e.key !== "Enter" || e.isComposing || listOpen) return;
      if (/^(TEXTAREA|INPUT|SELECT|BUTTON|A)$/.test(e.target.tagName) || document.querySelector(".dlg-overlay")) return;
      if (viewing !== null) { e.preventDefault(); viewing = null; render({ focus: current !== null }); return; }
      if (current !== null && sheetOpen) { e.preventDefault(); return retype(); }
      if (current !== null && reviewing) { e.preventDefault(); return advance(); }
      if (current === null && homeOnEnter && Date.now() - resultReadyAt >= 500) { // chờ 0,5 giây để lỡ bấm Enter 2 lần vẫn kịp xem kết quả
        e.preventDefault();
        store.set("home-focus", "next");
        location.hash = "#/";
      }
    };
    document.addEventListener("keydown", onDocKey);
    pane.addEventListener("keydown", e => {
      if (e.target.tagName !== "TEXTAREA" || e.key !== "Enter" || e.isComposing) return;
      e.preventDefault();
      if (e.target.classList.contains("lad-in")) return checkPart(true);
      if (sheetOpen) return retype();
      if (reviewing && (strict || !isStale(current))) advance(); // Enter lần 2 → sang câu tiếp
      else gradeCurrent(false);
    });

    Tracker.start("tr", c.id);
    refreshMarks = () => render();
    cleanup = () => { Tracker.stop(); document.removeEventListener("keydown", onDocKey); document.body.classList.remove("no-scroll"); };
    render({ focus: current !== null && !touch });
  }

  // =========================================================
  // PHẦN 2 — NGHE & NHẮC LẠI
  // =========================================================
  // Nhịp mỗi câu: nghe N lần (cách nhau 0,5 giây) → "ting" → lượt nói (mặc định: độ dài câu + 2 giây) → câu tiếp
  const SETTINGS_UI = [
    { k: "rate", label: "Tốc độ đọc", opts: [[0.7, "0.7×"], [0.8, "0.8×"], [0.9, "0.9×"], [1, "1×"], [1.1, "1.1×"]] },
    { k: "listens", label: "Nghe mấy lần", opts: [[1, "1 lần"], [2, "2 lần"], [3, "3 lần"]] },
    { k: "gapMode", label: "Lượt nói", opts: [["+1", "câu +1s"], ["+2", "câu +2s"], ["+3", "câu +3s"], ["x1.5", "1,5× câu"], ["x2", "2× câu"]] },
    { k: "rounds", label: "Số vòng mỗi câu", opts: [[1, "1"], [2, "2"], [3, "3"]] },
    { k: "textMode", label: "Hiện chữ", opts: [["show", "Luôn hiện"], ["after", "Khi nhắc lại"], ["hide", "Ẩn"]] }
  ];
  const GAP_LABEL = { "+1": "câu +1s", "+2": "câu +2s", "+3": "câu +3s", "x1.5": "1,5× câu", "x2": "2× câu" };
  const speakMs = (dur, mode) => (String(mode).startsWith("x") ? dur * parseFloat(String(mode).slice(1)) : dur + (parseFloat(mode) || 2) * 1000);
  const TEXT_LABEL = { show: "Luôn hiện chữ", after: "Hiện chữ khi nhắc", hide: "Ẩn chữ" };
  const PHASE_TEXT = {
    idle: "Bấm ▶ hoặc phím Space để bắt đầu",
    speaking: "Đang nghe…",
    repeat: "Đến lượt bạn — nhắc lại!",
    paused: "Đang tạm dừng",
    done: "Hoàn thành danh sách!"
  };
  const fmtClock = sec => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, "0")}`;

  // Tiếng "ting" báo tới lượt nói (tạo bằng Web Audio, không cần file)
  const Ting = (() => {
    let ctx = null;
    const get = () => {
      try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); }
      catch (e) { ctx = null; }
      return ctx;
    };
    return {
      unlock: get, // gọi trong lúc người dùng bấm nút để trình duyệt cho phép phát âm thanh
      play() {
        const a = get();
        if (!a) return;
        const t = a.currentTime;
        [[880, 0], [1320, 0.08]].forEach(([freq, delay]) => {
          const o = a.createOscillator(), g = a.createGain();
          o.type = "sine";
          o.frequency.value = freq;
          g.gain.setValueAtTime(0.0001, t + delay);
          g.gain.exponentialRampToValueAtTime(0.2, t + delay + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.38);
          o.connect(g).connect(a.destination);
          o.start(t + delay);
          o.stop(t + delay + 0.4);
        });
      }
    };
  })();

  // Phần 3: cắt câu ở chỗ ngắt tự nhiên gần giữa câu (dấu phẩy, từ nối…), không cắt ngang cụm chunk.
  // Mẫu gợi ý = phần đầu + 1 chữ của phần sau. Trả về { cue: câu gợi ý, cutChar: vị trí bắt đầu phần bị che }
  const CONNECTORS = new Set("because when if so although though while after before until unless since but and or which who that where without even as".split(" "));
  function cueSplit(c, text) {
    const words = [], re = /\S+/g;
    let m;
    while ((m = re.exec(text))) words.push({ w: m[0], s: m.index, e: m.index + m[0].length });
    const n = words.length;
    if (n < 2) return { cue: text, cutChar: text.length };
    if (n === 2) return { cue: words[0].w, cutChar: words[1].s };
    const r = matcherFor(c).range(text);
    let best = null;
    for (let k = 1; k <= n - 2; k++) {               // phần đầu = words[0..k-1], chữ gợi ý = words[k]
      let score = Math.abs(k - n / 2);
      if (k / n >= 0.3 && k / n <= 0.7) {
        if (/[,;:—–]$/.test(words[k - 1].w)) score -= 3;
        else if (CONNECTORS.has(words[k].w.toLowerCase().replace(/[^a-z]/g, ""))) score -= 2;
      }
      if (r && words[k - 1].s >= r[0] && words[k].e <= r[1]) score += 100; // cắt ngang cụm chunk
      if (!best || score < best.score) best = { k, score };
    }
    return { cue: text.slice(0, words[best.k].e), cutChar: words[best.k + 1].s };
  }

  // Bậc thang: các mảnh ý của câu → [{ vi, en }]. Thứ tự ưu tiên:
  //   1. soạn sẵn trong dữ liệu "parts"   2. app tự chia câu dài theo dấu câu / từ nối (có tiếng Việt từng mảnh)
  //   3. câu ≥ 6 chữ: cắt ở ranh giới cụm chunk (chỉ tiếng Anh)   4. câu rất ngắn: 1 mảnh = cả câu (nhìn rồi gõ lại)
  function sentenceParts(c, s) {
    if (Array.isArray(s.parts) && s.parts.length >= 2) {
      return s.parts.map(p => (Array.isArray(p) ? { vi: String(p[0] || ""), en: String(p[1] || "") } : { vi: String((p && p.vi) || ""), en: String((p && p.en) || "") }))
        .filter(p => p.en.trim());
    }
    const en0 = (s.en || [])[0] || "", m = matcherFor(c);
    if (!en0.trim()) return [];
    const auto = Grader.splitParts(s.vi || "", en0, /…/.test(m.label) ? null : m.range(en0)); // cụm có chỗ trống thì được cắt giữa cụm
    return auto.length >= 2 ? auto : chunkCutParts(m, en0);
  }
  function chunkCutParts(m, en0) {
    const one = [{ vi: "", en: en0.trim() }];
    const W = t => Grader.normalizeText(t).join(" ");
    const toks = [...en0.matchAll(/\S+/g)].map(x => ({ a: x.index, b: x.index + x[0].length, w: W(x[0]) }));
    const r = m.range(en0);
    if (toks.length < 6 || !r) return one;
    const first = toks.findIndex(t => t.b > r[0]);
    let last = -1;
    toks.forEach((t, k) => { if (t.a < r[1]) last = k; });
    if (first < 0 || last < first) return one;
    const cuts = new Set([first, last + 1]);
    // cụm có chỗ trống (First … then): cắt thêm trước mỗi phần cố định sau "…"
    const fixed = m.label.split(/…|\.\.\./).map(x => x.trim()).filter(Boolean);
    let from = first;
    fixed.slice(1).forEach(f => {
      const w0 = W(f.split(/\s+/)[0]);
      for (let j = from + 1; j <= last; j++) if (toks[j].w === w0) { cuts.add(j); from = j; break; }
    });
    const bounds = [...cuts].filter(k => k > 0 && k < toks.length).sort((a, b) => a - b);
    let pieces = [0, ...bounds].map((a, k, arr) => [a, k + 1 < arr.length ? arr[k + 1] : toks.length]);
    const wholeChunk = ([a, b]) => a === first && b === last + 1; // mảnh đúng bằng cả cụm (Let's / Good job) thì được 1 chữ
    // mảnh 1 chữ dính vào mảnh bên cạnh (kể cả "or" / "then" của cụm có chỗ trống)
    for (let k = 0; k < pieces.length && pieces.length > 1;) {
      const [a, b] = pieces[k];
      if (b - a >= 2 || wholeChunk(pieces[k])) { k++; continue; }
      if (k + 1 < pieces.length) pieces.splice(k, 2, [a, pieces[k + 1][1]]);
      else pieces.splice(k - 1, 2, [pieces[k - 1][0], b]);
    }
    // câu ≤ 8 chữ: tối đa 2 mảnh (gộp phần trước cụm vào cụm: "She always comes up with / great ideas.")
    while (pieces.length > 2 && toks.length <= 8) pieces.splice(0, 2, [pieces[0][0], pieces[1][1]]);
    if (pieces.length < 2) return one;
    return pieces.map(([a, b]) => ({ vi: "", en: en0.slice(toks[a].a, toks[b - 1].b) }));
  }
  const partsText = parts => (parts || []).map(p => (Array.isArray(p) ? `${p[0]} = ${p[1]}` : `${p.vi} = ${p.en}`)).join("\n");

  function iphoneHelpHtml(c) {
    const info = (window.AUDIO_FILES || {})[c.id];
    const all = window.AUDIO_ALL;
    return `
      <details class="help-box">
        <summary>${icon("phone")} Nghe trên iPhone khi tắt màn hình</summary>
        <ol>
          <li>Trong thư mục app, bấm đúp file <b>Tao-bai-nghe.command</b>. Có cụm thêm trên web thì bấm “Tải file sao lưu” ở cuối trang chủ trước.</li>
          <li>Thư mục <b>audio</b> sẽ tự mở. Chuột phải vào file → <b>Chia sẻ</b> → <b>AirDrop</b> → chọn iPhone.</li>
          <li>Trên iPhone, mở file trong app <b>Tệp</b>, bấm phát rồi khoá màn hình. Nếu bị dừng khi khoá, dùng app <b>VLC</b> (miễn phí).</li>
        </ol>
        <p class="hint">${info
          ? `File của cụm này: <b>audio/${esc(info.file)}</b> (${fmtClock(info.seconds)})${all ? ` · file gộp: <b>${esc(all.file)}</b> (${fmtClock(all.seconds)})` : ""} · tạo lúc ${esc(window.AUDIO_CREATED || "")}.`
          : "Cụm này chưa có file bài nghe — làm bước 1."}
          ${window.AUDIO_PATTERN ? `Nhịp trong file: ${esc(window.AUDIO_PATTERN)}.` : ""}</p>
      </details>`;
  }

  // mode "repeat" = Phần 2 (nghe N lần → nói) · mode "cue" = Phần 3 (nghe đủ câu → nghe gợi ý → nói cả câu)
  function renderListen(c, pane, mode = "repeat") {
    const CUE = mode === "cue";
    const settings = listenSettings();
    const items = playlistFor(c);
    const splits = CUE ? items.map(it => cueSplit(c, it.en)) : null;
    const enHtml = i => highlight(c, items[i].en, CUE ? splits[i].cutChar : null);
    const pkey = (CUE ? "cue:" : "listen:") + c.id; // tiến độ tính riêng cho từng phần
    const ls = loadListen(pkey);
    const done = new Set(ls.done);
    const label = matcherFor(c).label;
    let idx = Math.max(0, items.findIndex((_, i) => !done.has(i)));
    let round = 0, heard = 0, playing = false, runId = 0, phase = "idle", revealed = false, roundShown = false, panelOpen = false;

    pane.innerHTML = `
      ${Speech.supported ? "" : '<div class="warn-box">Trình duyệt này không hỗ trợ đọc giọng nói. Hãy dùng Chrome, Edge hoặc Safari.</div>'}
      <div class="player">
        <div class="player-top"><span>Câu <b id="pos"></b></span><span class="reps" id="reps" title="Vòng"></span></div>
        <div class="steps"><span id="st-listen">${icon("ear")} Nghe <b id="lcount"></b></span><span id="st-repeat">${icon("mic")} Nhắc lại</span></div>
        <div class="sentence" id="text" data-en></div>
        <div class="sentence-vi" id="vi"></div>
        <div class="orb" id="orb" data-phase="idle">
          <svg viewBox="0 0 100 100"><circle class="track-c" cx="50" cy="50" r="44"/><circle class="prog-c" id="ring" cx="50" cy="50" r="44" pathLength="100"/></svg>
          <div class="inner">
            ${icon("headphones", "o-idle")}${icon("pause", "o-paused")}${icon("circleCheck", "o-done")}
            <div class="o-eq"><i></i><i></i><i></i><i></i></div>
            <div class="o-secs"><b id="secs">0.0</b><small>giây</small></div>
          </div>
        </div>
        <div class="status-line" id="status"></div>
        <div class="controls">
          <button class="icon-btn" id="prev" title="Câu trước (←)" aria-label="Câu trước">${icon("skipBack")}</button>
          <button class="play-btn" id="play"></button>
          <button class="icon-btn" id="next" title="Câu sau (→)" aria-label="Câu sau">${icon("skipForward")}</button>
        </div>
        <div class="chips" id="chips"></div>
      </div>
      <div class="panel" id="panel" hidden>
        ${SETTINGS_UI.filter(g => !CUE || (g.k !== "listens" && g.k !== "textMode")).map(g => `
          <div class="opt-row"><span>${g.label}</span>
            <div class="opt-group" data-k="${g.k}">${g.opts.map(([v, l]) => `<button data-v="${v}">${l}</button>`).join("")}</div>
          </div>`).join("")}
        <div class="opt-row"><span>Giọng đọc</span><button class="btn sm" id="voice-btn">${icon("wave")} <span id="voice-name">${esc(voiceLabel())}</span></button></div>
        <div class="toggles">
          <label class="switch"><input type="checkbox" data-t="ting"> Tiếng “ting” báo lượt nói</label>
          <label class="switch"><input type="checkbox" data-t="viMode"> Hiện nghĩa tiếng Việt</label>
          <label class="switch"><input type="checkbox" data-t="loop"> Lặp lại cả danh sách</label>
        </div>
        <div class="panel-foot"><button class="btn sm" id="panel-close">Xong</button></div>
      </div>
      ${CUE ? '<p class="cue-note">Mỗi câu: nghe <b>đủ câu</b> → nghe <b>gợi ý</b> (phần đầu + 1 chữ) → “ting” → bạn nói lại <b>cả câu</b>. Danh sách bên dưới: phần chữ mờ là phần bị che.</p>' : iphoneHelpHtml(c)}
      <div class="kbd-hint"><kbd>Space</kbd> phát / tạm dừng · <kbd>←</kbd> <kbd>→</kbd> chuyển câu · bấm vào câu bên dưới để nhảy tới</div>
      <ol class="playlist">${items.map((it, i) => `
        <li data-i="${i}"><span class="num">${i + 1}</span>
          <span class="en"><span data-en>${enHtml(i)}</span>${it.vi ? `<small>${esc(it.vi)}</small>` : ""}</span>${icon("check", "tick")}</li>`).join("")}
      </ol>`;

    const $ = sel => pane.querySelector(sel);
    const posEl = $("#pos"), repsEl = $("#reps"), textEl = $("#text"), viEl = $("#vi"), orbEl = $("#orb"), lcountEl = $("#lcount");
    const ringEl = $("#ring"), secsEl = $("#secs"), statusEl = $("#status"), playBtn = $("#play");
    const stListen = $("#st-listen"), stRepeat = $("#st-repeat"), chipsEl = $("#chips"), panelEl = $("#panel");
    const rows = [...pane.querySelectorAll(".playlist li")];

    // ---------- Hiển thị ----------
    function render() {
      const it = items[idx];
      posEl.textContent = `${idx + 1} / ${items.length}`;
      const active = playing || phase === "paused";
      repsEl.hidden = settings.rounds < 2;
      repsEl.innerHTML = Array.from({ length: settings.rounds },
        (_, k) => `<i class="${k < round ? "done" : k === round && active ? "now" : ""}"></i>`).join("");
      lcountEl.textContent = CUE ? (phase === "speaking" ? (heard === 0 ? "đủ câu" : "gợi ý") : "")
        : settings.listens < 2 ? "" : phase === "speaking" ? `${heard + 1}/${settings.listens}` : `×${settings.listens}`;
      // Phần 3: chỉ lúc nghe đủ câu mới hiện cả câu; còn lại che phần sau chữ gợi ý (bấm để xem)
      const cueView = CUE && !(phase === "speaking" && heard === 0);
      textEl.innerHTML = cueView ? enHtml(idx) : highlight(c, it.en);
      textEl.classList.toggle("cue-hide", cueView && !revealed);
      const hidden = !CUE && !revealed && (settings.textMode === "hide" || (settings.textMode === "after" && phase !== "repeat"));
      textEl.classList.toggle("blur", hidden);
      textEl.title = hidden ? "Bấm để xem chữ" : "";
      viEl.textContent = settings.viMode ? it.vi || "" : "";
      orbEl.dataset.phase = phase;
      if (phase !== "repeat") ringEl.style.strokeDashoffset = 100;
      stListen.className = phase === "speaking" ? "on-listen" : "";
      stRepeat.className = phase === "repeat" ? "on-repeat" : "";
      statusEl.className = "status-line" + (phase === "speaking" ? " listen" : phase === "repeat" ? " repeat" : "");
      statusEl.textContent = CUE && phase === "speaking" ? (heard === 0 ? "Nghe đủ câu…" : "Nghe gợi ý…")
        : CUE && phase === "repeat" ? "Đến lượt bạn — nói lại cả câu!"
        : phase === "speaking" && settings.listens > 1 ? `Đang nghe lần ${heard + 1}/${settings.listens}…` : PHASE_TEXT[phase];
      playBtn.innerHTML = icon(playing ? "pause" : "play");
      playBtn.setAttribute("aria-label", playing ? "Tạm dừng" : "Phát");
      rows.forEach((r, i) => {
        r.classList.toggle("on", i === idx);
        r.classList.toggle("done", roundShown || done.has(i));
      });
    }

    function renderChips() {
      chipsEl.innerHTML = `
        <button class="chip" data-tune>Tốc độ ${settings.rate}×</button>
        ${CUE ? "" : `<button class="chip" data-tune>Nghe ${settings.listens} lần</button>`}
        <button class="chip" data-tune>Nói: ${GAP_LABEL[settings.gapMode] || settings.gapMode}</button>
        ${settings.rounds > 1 ? `<button class="chip" data-tune>${settings.rounds} vòng</button>` : ""}
        ${CUE ? "" : `<button class="chip" data-tune>${TEXT_LABEL[settings.textMode]}</button>`}
        <button class="chip tune${panelOpen ? " on" : ""}" data-tune>${icon("adjust")} Tuỳ chỉnh</button>`;
    }

    function syncPanel() {
      panelEl.querySelectorAll(".opt-group").forEach(g => g.querySelectorAll("button")
        .forEach(b => b.classList.toggle("on", String(settings[g.dataset.k]) === b.dataset.v)));
      panelEl.querySelectorAll("[data-t]").forEach(cb => { cb.checked = !!settings[cb.dataset.t]; });
    }

    function togglePanel(open = !panelOpen) {
      panelOpen = open;
      panelEl.hidden = !open;
      renderChips();
      if (open) panelEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    function saveSettings() { store.set("listen-settings", settings); renderChips(); syncPanel(); render(); }

    // ---------- Phát ----------
    const pauseFor = (ms, id) => new Promise(r => setTimeout(() => r(id === runId), ms));
    function countdown(ms, id) {
      return new Promise(resolve => {
        const start = performance.now();
        const timer = setInterval(() => {
          if (id !== runId) { clearInterval(timer); return resolve(false); }
          const left = Math.max(0, ms - (performance.now() - start));
          ringEl.style.strokeDashoffset = 100 - (left / ms) * 100;
          secsEl.textContent = (left / 1000).toFixed(1);
          if (left <= 0) { clearInterval(timer); resolve(true); }
        }, 50);
      });
    }

    function completeItem(i) {
      store.set("stats:heard", store.get("stats:heard", 0) + 1);
      logDay(e => { e.heard++; });
      markToday();
      roundShown = false;
      done.add(i);
      ls.relisten = false;
      if (done.size >= items.length) {
        ls.rounds++;
        if (!(ls.greenUntil && ls.greenUntil > today())) { // nghe thêm trong lúc đang nghỉ thì không lên bậc
          ls.greenUntil = today(addDays(new Date(), restDays(ls.lvl))); // giữ "xong" theo bậc: 2 → 4 → 8 → 15 → 30 ngày
          ls.lvl++;
        }
        done.clear();
        roundShown = true; // vẫn hiện đủ dấu ✓ cho tới câu tiếp theo
        toast(`Xong ${ls.rounds} lượt nghe “${label}”`);
      }
      ls.done = [...done];
      store.set(pkey, ls);
    }

    async function run(id) {
      while (id === runId) {
        const it = items[idx];
        let dur = 0;
        const plays = CUE ? 2 : settings.listens;
        for (heard = 0; heard < plays; heard++) {
          phase = "speaking";
          render();
          const text = CUE && heard === 1 ? splits[idx].cue : it.en;
          const d = await Speech.speak(text, { rate: settings.rate, voiceURI: voicePref() });
          if (id !== runId) return;
          if (!CUE || heard === 0) dur = d; // lượt nói luôn tính theo độ dài câu đầy đủ
          if (heard < plays - 1 && !(await pauseFor(500, id))) return;
        }
        heard = 0;
        phase = "repeat";
        render();
        if (settings.ting) Ting.play();
        // Lượt nói: mặc định = thời lượng câu vừa đọc + 2 giây
        if (!(await countdown(speakMs(dur, settings.gapMode), id))) return;
        round++;
        if (round >= settings.rounds) {
          round = 0;
          revealed = false;
          completeItem(idx);
          if (idx < items.length - 1) idx++;
          else if (settings.loop) idx = 0;
          else { playing = false; phase = "done"; render(); return; }
        }
        if (!(await pauseFor(400, id))) return;
      }
    }

    function halt() { runId++; playing = false; heard = 0; Speech.cancel(); }
    function play() {
      if (playing) return;
      Ting.unlock();
      if (phase === "done") { idx = 0; round = 0; }
      halt();
      playing = true;
      phase = "speaking";
      render();
      const id = runId;
      setTimeout(() => run(id), 80); // Chrome cần nghỉ chút sau cancel() mới đọc tiếp được
    }
    function pause() { if (!playing) return; halt(); phase = "paused"; render(); }
    function jump(i) {
      const wasPlaying = playing;
      halt();
      idx = (i + items.length) % items.length;
      round = 0; revealed = false; phase = "idle";
      if (wasPlaying) play(); else render();
    }

    // ---------- Sự kiện ----------
    // Bấm chuột không giữ focus trên nút → phím Space luôn là phát / tạm dừng
    pane.addEventListener("mousedown", e => { if (e.target.closest("button")) e.preventDefault(); });
    pane.addEventListener("click", e => {
      const t = e.target;
      if (!t.closest("button, a, summary") && !window.getSelection().isCollapsed) return; // đang bôi đen chữ
      if (t.closest("#play")) return playing ? pause() : play();
      if (t.closest("#prev")) return jump(idx - 1);
      if (t.closest("#next")) return jump(idx + 1);
      if (t.closest("[data-tune]")) return togglePanel();
      if (t.closest("#panel-close")) return togglePanel(false);
      if (t.closest("#voice-btn")) { pause(); return openVoiceSheet(() => { $("#voice-name").textContent = voiceLabel(); }); }
      const opt = t.closest(".opt-group button");
      if (opt) {
        const k = opt.parentElement.dataset.k;
        settings[k] = k === "textMode" || k === "gapMode" ? opt.dataset.v : Number(opt.dataset.v);
        if (k === "rounds" && round >= settings.rounds) round = settings.rounds - 1;
        return saveSettings();
      }
      if (t.closest("#text") && (textEl.classList.contains("blur") || textEl.classList.contains("cue-hide"))) { revealed = true; return render(); }
      const li = t.closest(".playlist li");
      if (li) jump(+li.dataset.i);
    });
    panelEl.addEventListener("change", e => {
      if (e.target.dataset.t) settings[e.target.dataset.t] = e.target.checked;
      saveSettings();
    });


    const onKey = e => {
      if (/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === "Space") { e.preventDefault(); playing ? pause() : play(); }
      else if (e.key === "ArrowRight") jump(idx + 1);
      else if (e.key === "ArrowLeft") jump(idx - 1);
    };
    document.addEventListener("keydown", onKey);
    pauseActivePlayer = pause;
    refreshMarks = () => { rows.forEach((r, i) => { r.querySelector("[data-en]").innerHTML = enHtml(i); }); render(); };
    Tracker.start("ls", c.id, () => playing);
    cleanup = () => { halt(); document.removeEventListener("keydown", onKey); pauseActivePlayer = null; Tracker.stop(); };

    syncPanel();
    renderChips();
    render();
  }

  // =========================================================
  // GIỌNG ĐỌC AI (Kokoro) — chuẩn bị âm thanh trước + bảng chọn giọng
  // =========================================================
  // Các câu app sẽ đọc của một cụm: cụm, mọi đáp án, câu trong phần Nghe (+ câu gợi ý ở phần 3)
  function ttsTextsOf(c) {
    const main = new Set([spokenChunk(c)]), cues = new Set();
    (c.sentences || []).forEach(s => (s.en || []).forEach(t => main.add(t)));
    playlistFor(c).forEach(it => { main.add(it.en); cues.add(cueSplit(c, it.en).cue); });
    (c.sentences || []).forEach(s => { if (s.level === "B2" || s.parts) sentenceParts(c, s).forEach(p => cues.add(p.en)); });
    main.forEach(t => cues.delete(t));
    return { main: [...main].filter(Boolean), cues: [...cues].filter(Boolean) };
  }
  function ttsWant(c, now) {
    const v = aiVoice();
    if (!v) return;
    const { main, cues } = ttsTextsOf(c);
    Tts.want(main, v, now ? 2 : 1);
    Tts.want(cues, v, now ? 1.8 : 0.5);
  }
  function ttsAllTexts() {
    const all = new Set();
    CHUNKS.forEach(c => { const { main, cues } = ttsTextsOf(c); main.concat(cues).forEach(t => all.add(t)); });
    quickList().forEach(q => all.add(q.en));
    return [...all];
  }
  function ttsWantAll() {
    if (!window.Tts) return;
    CHUNKS.forEach(c => ttsWant(c, false));
    quickWant(quickList().map(q => q.en));
    if (Tts.status().genHere) Tts.VOICES.forEach(x => Tts.want([Tts.SAMPLE], x.id, 1.5)); // bản nghe thử cho iPhone
  }

  // Bảng chọn giọng (mở từ menu ⋯ của phần Dịch hoặc Tuỳ chỉnh của phần Nghe)
  function openVoiceSheet(onClose) {
    if (!window.Tts) return toast("Trình duyệt này chưa dùng được giọng AI");
    const ov = document.createElement("div");
    ov.className = "list-ov";
    document.body.appendChild(ov);
    document.body.classList.add("no-scroll");
    const rate = () => listenSettings().rate;
    const row = (val, name, desc, tag) => `
      <div class="vs-row${voicePref() === val || (val === "sys:" && voicePref().startsWith("sys:")) ? " on" : ""}">
        <button class="vs-pick" data-voice="${esc(val)}"><span class="vs-dot"></span>
          <span class="vs-tx"><b>${esc(name)}${tag ? ` <em>${tag}</em>` : ""}</b><small>${esc(desc)}</small></span></button>
        <button class="icon-btn vs-try" data-try="${esc(val)}" aria-label="Nghe thử ${esc(name)}">${icon("play")}</button>
      </div>`;
    function sysSelect() {
      const v = voicePref();
      if (!v.startsWith("sys:")) return "";
      const vs = Speech.getVoices();
      return `<select id="vs-sys" aria-label="Chọn giọng của máy"><option value="sys:">Tự chọn giọng tốt nhất${vs[0] ? ` (${esc(vs[0].name)})` : ""}</option>
        ${vs.map(x => `<option value="sys:${esc(x.voiceURI)}"${v === "sys:" + x.voiceURI ? " selected" : ""}>${esc(x.name)} — ${esc(x.lang)}</option>`).join("")}</select>
        <p class="vs-note">Muốn giọng của máy hay hơn: vào Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → tải giọng <b>Premium</b> (vd. Ava, Zoe).</p>`;
    }
    function statusHtml() {
      const st = Tts.status(), v = aiVoice();
      const gen = `<label class="switch vs-gen"><input type="checkbox" id="vs-gen"${st.genHere ? " checked" : ""}${st.canGen ? "" : " disabled"}>
          <span><b>Tạo giọng trên máy này</b><small>${!st.canGen ? "Trình duyệt này không chạy được mô hình."
            : st.mobile ? "Không nên bật trên điện thoại: nặng, chậm, tốn pin. Máy tính tạo giọng rồi gửi qua tài khoản."
            : `Nên bật trên máy tính. Lần đầu tải mô hình khoảng ${st.modelMB} MB, sau đó máy giữ lại.`}</small></span></label>`;
      if (!v) return gen;
      const all = ttsAllTexts(), got = Tts.count(all, v), pct = all.length ? Math.round((got / all.length) * 100) : 100;
      const name = voiceLabel();
      let line;
      if (got >= all.length) line = `${icon("circleCheck")} Đã có giọng ${esc(name)} cho tất cả ${all.length} câu.`;
      else if (st.genHere && st.engine === "loading") {
        const p = st.prog && st.prog.total ? Math.round((st.prog.loaded / st.prog.total) * 100) : 0;
        line = `Đang tải mô hình giọng đọc… <b>${p}%</b>${st.firstLoad ? ` (lần đầu ~${st.modelMB} MB)` : ""}. Trong lúc chờ, app đọc bằng giọng của máy.`;
      } else if (st.genHere && st.engine === "error") {
        line = `Không chạy được mô hình trên máy này (${esc(st.engineErr)}). <button class="link" id="vs-retry">Thử lại</button>`;
      } else if (st.genHere) line = st.queue ? `Đang tạo giọng ${esc(name)} cho các câu còn lại…` : `Còn ${all.length - got} câu chưa có giọng — mở cụm đó để tạo.`;
      else line = st.cloud === "off" ? "Đăng nhập để nhận giọng do máy tính tạo sẵn. Câu chưa có sẽ tạm đọc bằng giọng của máy."
        : `Máy này nhận giọng do máy tính tạo sẵn (qua tài khoản)${st.queue ? " — đang tải về…" : ""}. Câu chưa có sẽ tạm đọc bằng giọng của máy.`;
      const denied = st.cloud === "denied"
        ? `<p class="vs-warn">${icon("alert")} Chưa lưu được giọng lên tài khoản: cần cập nhật quy tắc Firebase (xem README, mục “Giọng đọc AI”).</p>` : "";
      return `<div class="vs-prog"><div class="vs-bar"><i style="width:${pct}%"></i></div><span>${got}/${all.length} câu</span></div>
        <p class="vs-line">${line}</p>${denied}${gen}`;
    }
    function render() {
      ov.innerHTML = `
        <div class="list-sheet vs-sheet" role="dialog" aria-modal="true" aria-label="Giọng đọc">
          <div class="grabber"></div>
          <div class="ls-head"><div><b>Giọng đọc</b><small>Giọng AI Kokoro — miễn phí, đọc tự nhiên như người thật</small></div>
            <button class="icon-btn" data-close aria-label="Đóng">${icon("x")}</button></div>
          <div class="ls-body">
            ${Tts.VOICES.map(x => row("kokoro:" + x.id, x.name, x.desc, x.id === "af_heart" ? "Đề xuất" : "")).join("")}
            ${row("sys:", "Giọng của máy", "Giọng có sẵn của iPhone / máy tính — không cần tải gì")}
            ${sysSelect()}
            <div class="vs-status" id="vs-status">${statusHtml()}</div>
          </div>
        </div>`;
    }
    const refresh = () => { const el = ov.querySelector("#vs-status"); if (el && !el.contains(document.activeElement)) el.innerHTML = statusHtml(); };
    const off = Tts.on(refresh);
    const close = () => { off(); document.removeEventListener("keydown", onKey, true); ov.remove(); document.body.classList.remove("no-scroll"); if (onClose) onClose(); };
    const onKey = e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } };
    function pick(val) {
      if (val === "sys:" && voicePref().startsWith("sys:")) return;
      store.set("voice", val);
      ttsWantAll();
      render();
      toast(val.startsWith("sys:") ? "Đã chọn giọng của máy" : `Đã chọn giọng ${voiceLabel()}`);
    }
    async function tryVoice(val) {
      Speech.cancel();
      if (pauseActivePlayer) pauseActivePlayer();
      if (val.startsWith("sys:")) return Speech.speak(Tts.SAMPLE, { rate: rate(), voiceURI: voicePref().startsWith("sys:") ? voicePref() : "sys:" });
      const btn = ov.querySelector(`[data-try="${val}"]`);
      if (btn) btn.classList.add("busy");
      const clip = await Tts.clip(Tts.SAMPLE, val.slice(7));
      if (btn) btn.classList.remove("busy");
      if (clip) return Speech.playClip(clip, rate());
      const st = Tts.status();
      toast(st.genHere ? "Đang chuẩn bị giọng này — thử lại sau ít giây" : "Chưa có bản nghe thử — mở app trên máy tính để tạo giọng");
    }
    ov.addEventListener("click", e => {
      const t = e.target;
      if (t === ov || t.closest("[data-close]")) return close();
      const tr = t.closest("[data-try]");
      if (tr) return tryVoice(tr.dataset.try);
      const pk = t.closest("[data-voice]");
      if (pk) return pick(pk.dataset.voice);
      if (t.closest("#vs-retry")) { Tts.retry(); ttsWantAll(); return refresh(); }
    });
    ov.addEventListener("change", e => {
      if (e.target.id === "vs-sys") { store.set("voice", e.target.value); return; }
      if (e.target.id === "vs-gen") {
        store.set("tts-gen", e.target.checked);
        Tts.setGenerate(e.target.checked);
        if (e.target.checked) ttsWantAll();
        refresh();
      }
    });
    document.addEventListener("keydown", onKey, true);
    render();
  }

  // =========================================================
  // TỔNG KẾT
  // =========================================================
  const WEEKDAY = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const RANGES = [["7", "7 ngày"], ["30", "30 ngày"], ["all", "Tất cả"]];
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const parseDay = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
  const ddmm = d => `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
  const dayDiff = (a, b) => Math.round((parseDay(a) - parseDay(b)) / 86400000);
  function fmtDay(k) { const d = parseDay(k); return `${WEEKDAY[d.getDay()]}, ${ddmm(d)}`; }

  function fmtDur(ms, short) {
    if (ms > 0 && ms < 60000) return short ? "<1p" : "dưới 1 phút";
    const m = Math.round(ms / 60000);
    if (m < 60) return short ? `${m}p` : `${m} phút`;
    const h = Math.floor(m / 60), r = m % 60;
    return short ? `${h}g${r ? ` ${r}p` : ""}` : `${h} giờ${r ? ` ${r} phút` : ""}`;
  }
  function longestStreak(days) {
    let best = 0, run = 0, prev = null;
    [...days].sort().forEach(k => { run = prev && dayDiff(k, prev) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = k; });
    return best;
  }
  function relDay(k) {
    if (!k) return "—";
    const n = dayDiff(today(), k);
    return n === 0 ? "Hôm nay" : n === 1 ? "Hôm qua" : `${n} ngày trước`;
  }
  const niceTop = maxMin => [5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240, 360, 480, 720].find(v => v >= maxMin) || Math.ceil(maxMin / 60) * 60;

  // Tooltip dùng chung cho biểu đồ + lịch học: phần tử nào có data-tip sẽ hiện khi rê chuột / focus
  function attachTip(box) {
    const tip = document.createElement("div");
    tip.className = "tip";
    tip.hidden = true;
    box.appendChild(tip);
    const show = el => {
      tip.innerHTML = el.dataset.tip;
      tip.hidden = false;
      const b = box.getBoundingClientRect();
      const r = (el.querySelector(".stack") || el).getBoundingClientRect();
      const half = tip.offsetWidth / 2;
      tip.style.left = Math.min(Math.max(r.left + r.width / 2 - b.left, half), b.width - half) + "px";
      tip.style.top = r.top - b.top - 6 + "px";
    };
    const find = e => e.target.closest && e.target.closest("[data-tip]");
    box.addEventListener("pointerover", e => { const el = find(e); if (el) show(el); });
    box.addEventListener("pointerleave", () => { tip.hidden = true; });
    box.addEventListener("focusin", e => { const el = find(e); if (el) show(el); });
    box.addEventListener("focusout", () => { tip.hidden = true; });
  }

  // =========================================================
  // LUYỆN NHANH — lật thẻ: tiếng Việt → gõ tiếng Anh, đúng thì tự sang thẻ sau
  // =========================================================
  let quickBusy = false; // đang trong lượt luyện → dữ liệu đồng bộ về không vẽ lại trang
  let quickView = "active"; // ngăn đang mở ở trang Luyện nhanh: "active" | "done" (Thành thạo)
  const NO_CHUNK = { test: () => true, range: () => null };
  const QUICK_ROUND = 20;
  // Chấm dễ: bỏ qua hoa/thường, dấu câu, viết tắt, Anh–Mỹ, từ tương đương; sai 1 chữ cái vẫn tính đúng (typo)
  function quickCheck(typed, en) {
    if (!Grader.normalizeText(typed).length) return null;
    const res = Grader.grade(typed, [en], NO_CHUNK);
    const ok = res.ops.every(o => o.type === "same" || o.type === "typo");
    return { ok, typo: ok && res.ops.some(o => o.type === "typo"), res };
  }
  const firstLetters = en => en.split(/\s+/).map(w => {
    const m = w.match(/^([^\p{L}\p{N}]*)([\p{L}\p{N}])(.*?)([^\p{L}\p{N}]*)$/u);
    return m ? `${esc(m[1])}<span class="bl">${esc(m[2])}${"_".repeat(m[3].length)}</span>${esc(m[4])}` : esc(w);
  }).join(" ");
  function clozeCtx(ctx, en) {
    const at = (ctx || "").toLowerCase().indexOf(en.toLowerCase());
    if (at < 0 || normPhrase(ctx) === normPhrase(en)) return "";
    return `${esc(ctx.slice(0, at))}<span class="bl">${"_".repeat(8)}</span>${esc(ctx.slice(at + en.length))}`;
  }
  // Gợi ý tăng dần: câu gốc có chỗ trống → chữ cái đầu → đáp án
  function quickHints(q) {
    const out = [], blank = clozeCtx(q.ctx, q.en);
    if (blank) out.push({ lb: "Câu gốc", html: blank });
    out.push({ lb: "Chữ đầu", html: firstLetters(q.en) });
    out.push({ lb: "Đáp án", html: esc(q.en), answer: true });
    return out;
  }
  const shuffled = arr => { const a = arr.slice(); for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  const fmtSecs = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  function renderQuick() {
    document.title = "Luyện nhanh · Chunking";
    let ses = null, timer = null, endReadyAt = 0;
    const byId = id => quickList().find(q => q.id === id);
    const $ = sel => app.querySelector(sel);
    const shake = el => { el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); };
    const onKey = e => {
      if (e.defaultPrevented || document.querySelector(".dlg-overlay")) return;
      if (e.key === "Escape" && ses && !ses.ended) { e.preventDefault(); return quit(); }
      if (e.key !== "Enter" || /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(e.target.tagName)) return;
      if (ses && ses.ended) { if (Date.now() >= endReadyAt) { e.preventDefault(); (app.querySelector("[data-again]") || app.querySelector("[data-back]")).click(); } return; }
      if (ses) { e.preventDefault(); primary(); }
    };
    document.addEventListener("keydown", onKey);
    cleanup = () => { document.removeEventListener("keydown", onKey); clearTimeout(timer); quickBusy = false; };

    // ---------- Danh sách: 2 ngăn Đang luyện / Thành thạo ----------
    const rowHtml = (q, side, act) => `<div class="qk-row${q.done ? " is-done" : quickSug(q) ? " sug" : !q.due || q.due <= today() ? " is-due" : ""}">
        <button class="qr-body" data-edit="${q.id}"><span class="qr-main"><span class="qr-vi">${esc(q.vi)}</span><span class="qr-en">${esc(q.en)}</span></span>${side}</button>${act}</div>`;
    const keepBtn = (q, attr = "data-done") => `<button class="qr-act" ${attr}="${q.id}" title="Cất vào Thành thạo" aria-label="Cất “${esc(q.en)}” vào Thành thạo">${icon("check")}</button>`;
    function drawList() {
      ses = null;
      quickBusy = false;
      clearTimeout(timer);
      updateTabbar("luyen-nhanh");
      const active = quickActive(), mastered = quickMastered(), due = quickDue(), t = today();
      const view = quickView === "done" && (mastered.length || active.length) ? "done" : "active";
      let body;
      if (view === "active") {
        const sorted = active.slice().sort((a, b) => (a.due || "").localeCompare(b.due || "") || (b.u || 0) - (a.u || 0));
        const next = sorted.find(q => q.due > t);
        const rows = sorted.map(q => {
          const isDue = !q.due || q.due <= t;
          const st = !q.n ? `<small class="new">Mới</small>`
            : isDue ? `<small class="due">Đến hạn ôn</small>` : `<small>Ôn ${fmtDay(q.due)} · đúng ${q.ok}/${q.n}</small>`;
          return rowHtml(q, `<span class="qr-side">${st}${quickSug(q) ? `<small class="sug">${icon("check")} Có thể cất</small>` : ""}</span>`, keepBtn(q));
        }).join("");
        body = `
        <section class="qk-hero">
          <span class="qk-badge">${icon("zap")}</span>
          <div class="qk-hero-tx">
            <h1>Luyện nhanh</h1>
            <p>${!active.length ? (mastered.length ? "Đã cất hết vào Thành thạo — thêm cụm mới để luyện tiếp." : "Dịch thật nhanh các cụm ngắn bạn lưu trong lúc học.")
              : due.length ? `<b>${due.length} cụm đến hạn hôm nay</b> · tổng ${active.length} cụm`
              : `Hôm nay ôn xong rồi${next ? ` · lần tới ${fmtDay(next.due)}` : ""} · tổng ${active.length} cụm`}</p>
          </div>
          ${due.length ? `<button class="btn big primary" data-start="due">BẮT ĐẦU · ${Math.min(due.length, QUICK_ROUND)} CỤM ${icon("arrowRight")}</button>`
            : active.length ? `<button class="btn big" data-start="early">ÔN SỚM ${Math.min(active.length, QUICK_ROUND)} CỤM</button>` : ""}
        </section>
        ${active.length || mastered.length ? "" : `<div class="qk-how">
          <b>Cách thêm cụm:</b> trong lúc học, <b>bôi đen</b> một đoạn tiếng Anh (đáp án, câu nghe, mảnh bậc thang) → bấm
          <span class="qk-chip">${icon("zap")} Luyện nhanh</span> → gõ nghĩa tiếng Việt → <b>Lưu</b>. Hoặc thêm tay ngay dưới đây.</div>`}
        <form class="qk-add" autocomplete="off">
          <input id="qa-vi" placeholder="Tiếng Việt" aria-label="Nghĩa tiếng Việt">
          <input id="qa-en" placeholder="Tiếng Anh" aria-label="Cụm tiếng Anh" autocapitalize="off" spellcheck="false">
          <button class="btn primary" type="submit">${icon("plus")} Thêm</button>
        </form>
        ${active.length ? `<div class="sec-head"><h2>Các cụm</h2><span>bấm để sửa · ${icon("check")} để cất</span></div><div class="qk-list">${rows}</div>` : ""}`;
      } else {
        const rows = mastered.slice().sort((a, b) => (b.done || "").localeCompare(a.done || "") || (b.u || 0) - (a.u || 0)).map(q =>
          rowHtml(q, `<span class="qr-side"><small>Cất ${fmtDay(q.done)}</small>${q.n ? `<small>đúng ${q.ok}/${q.n}</small>` : ""}</span>`,
            `<button class="qr-act back" data-undone="${q.id}" title="Đưa về Đang luyện" aria-label="Đưa “${esc(q.en)}” về Đang luyện">${icon("refresh")}</button>`)).join("");
        body = `
        <section class="qk-hero done">
          <span class="qk-badge">${icon("circleCheck")}</span>
          <div class="qk-hero-tx">
            <h1>Thành thạo</h1>
            <p>${mastered.length ? `<b>${mastered.length} cụm đã thuộc</b> · không xuất hiện trong lượt thường, chỉ luyện khi bạn bấm`
              : `Chưa có cụm nào. Bấm ${icon("check")} ở cụm đã thuộc (bên Đang luyện hoặc cuối mỗi lượt) để cất vào đây.`}</p>
          </div>
          ${mastered.length ? `<button class="btn big primary" data-start="done">LUYỆN THÀNH THẠO · ${Math.min(mastered.length, QUICK_ROUND)} CỤM ${icon("arrowRight")}</button>` : ""}
        </section>
        ${mastered.length ? `<div class="sec-head"><h2>Cụm đã thuộc</h2><span>luyện sai là tự về Đang luyện · ${icon("refresh")} để đưa về</span></div><div class="qk-list">${rows}</div>` : ""}`;
      }
      app.innerHTML = `
        ${topbarHtml("quick")}
        ${active.length || mastered.length ? `<div class="seg qk-seg">
          <button class="tab${view === "active" ? " on" : ""}" data-view="active">${icon("zap")} Đang luyện <b>${active.length}</b></button>
          <button class="tab${view === "done" ? " on" : ""}" data-view="done">${icon("circleCheck")} Thành thạo <b>${mastered.length}</b></button>
        </div>` : ""}
        ${body}`;
      bindTopbar();
      quickWant(quickList().map(q => q.en));
      app.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => { quickView = b.dataset.view; drawList(); }));
      const start = $("[data-start]");
      if (start) start.addEventListener("click", () => startSession(start.dataset.start));
      const add = $(".qk-add");
      if (add) add.addEventListener("submit", e => {
        e.preventDefault();
        const vi = $("#qa-vi"), en = $("#qa-en");
        const empty = [vi, en].find(x => !x.value.trim());
        if (empty) { shake(empty); empty.focus(); return; }
        const text = en.value.trim().replace(/\s+/g, " ");
        const had = findQuick(text);
        if (had) { toast(`“${text}” đã có trong ${quickWhere(had)}`); return; }
        addQuick({ vi: vi.value.trim().replace(/\s+/g, " "), en: text });
        toast(`Đã thêm “${text}”`);
        drawList();
        $("#qa-vi").focus();
      });
      const listEl = $(".qk-list");
      if (listEl) listEl.addEventListener("click", async e => {
        const keep = e.target.closest("[data-done]"), back = e.target.closest("[data-undone]");
        if (keep || back) {
          const q = byId((keep || back).dataset.done || (keep || back).dataset.undone);
          if (!q) return;
          setQuickDone(q, !!keep);
          toast(keep ? `Đã cất “${q.en}” vào Thành thạo` : `Đã đưa “${q.en}” về Đang luyện`, { label: "Hoàn tác", fn: () => { saveQuick(Object.assign({}, q)); drawList(); } });
          return drawList();
        }
        const row = e.target.closest("[data-edit]");
        const q = row && byId(row.dataset.edit);
        if (!q) return;
        const r = await quickDialog({ title: "Sửa cụm luyện nhanh", en: q.en, vi: q.vi, ctx: q.ctx, ctxVi: q.ctxVi, canDelete: true,
          move: q.done ? `${icon("refresh")} Đưa về Đang luyện` : `${icon("check")} Cất vào Thành thạo` });
        if (r === "delete") {
          if (!(await confirmDialog({ title: `Xoá “${esc(q.en)}”?`, body: "Cụm này sẽ ra khỏi Luyện nhanh (không ảnh hưởng phần Dịch).", okText: "Xoá", danger: true }))) return;
          deleteQuick(q.id);
          toast("Đã xoá khỏi Luyện nhanh");
        } else if (r === "move") {
          setQuickDone(q, !q.done);
          toast(q.done ? `Đã đưa “${q.en}” về Đang luyện` : `Đã cất “${q.en}” vào Thành thạo`, { label: "Hoàn tác", fn: () => { saveQuick(Object.assign({}, q)); drawList(); } });
        } else if (r) {
          if (r.en !== q.en) quickWant([r.en]);
          saveQuick(Object.assign({}, q, r));
        } else return;
        drawList();
      });
    }

    // ---------- Một lượt luyện ----------
    // mode: "due" = cụm đến hạn · "early" = ôn sớm mọi cụm đang luyện · "done" = luyện ngăn Thành thạo
    function startSession(mode) {
      const pool = mode === "done" ? shuffled(quickMastered()).slice(0, QUICK_ROUND)
        : (mode === "early" ? quickActive() : quickDue()).slice().sort((a, b) => (a.due || "").localeCompare(b.due || "")).slice(0, QUICK_ROUND);
      if (!pool.length) return drawList();
      ses = { mode, forgot: [], ids: shuffled(pool).map(q => q.id), k: 0, total: pool.length, first: {}, again: new Set(),
        combo: 0, best: 0, firstOk: 0, start: Date.now(), hint: 0, state: "ask", check: null, typedBad: "" };
      quickBusy = true;
      updateTabbar("session"); // ẩn thanh dưới khi đang luyện
      app.innerHTML = `<div class="tr-focus qk-focus">
        <header class="tr-top">
          <button class="tr-close" data-quit aria-label="Dừng luyện">${icon("x")}</button>
          <span class="tr-prog qk-prog"><span class="bar"><span></span></span><span class="cnt"></span></span>
          <span class="qk-combo" title="Đúng liên tiếp">${icon("flame")}<b>0</b></span>
        </header>
        <div class="qk-card">
          <span class="qk-kicker"></span>
          <div class="qk-vi"></div>
          <div class="qk-hints"></div>
          <input class="qk-in" placeholder="Gõ tiếng Anh…" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="Câu trả lời">
          <div class="qk-fb" aria-live="polite"></div>
        </div>
        <div class="tr-dock qk-dock"><div class="dock-row"></div></div></div>`;
      const inp = $(".qk-in"), card = $(".qk-card");
      inp.addEventListener("keydown", e => {
        if (e.isComposing) return;
        if (e.key === "Enter") { e.preventDefault(); return primary(); }
        // đang hiện "Đúng rồi" mà gõ tiếp → sang thẻ sau luôn, chữ vừa gõ vào thẻ mới
        if ((ses.state === "ok" || ses.state === "typo") && e.key.length === 1 && !e.metaKey && !e.ctrlKey) next();
      });
      $(".qk-focus").addEventListener("mousedown", e => { if (e.target.closest(".qk-dock button, .qk-card .icon-btn")) e.preventDefault(); }); // giữ bàn phím
      $(".tr-top").addEventListener("click", e => { if (e.target.closest("[data-quit]")) quit(); });
      card.addEventListener("click", e => { const s = e.target.closest("[data-say]"); if (s) sayOnce(s.dataset.say); });
      $(".qk-dock").addEventListener("click", e => {
        if (e.target.closest("[data-hint]")) return moreHint();
        if (e.target.closest("[data-check]")) return check();
        if (e.target.closest("[data-next]")) return next();
      });
      paint();
      inp.focus({ preventScroll: true });
    }
    const cur = () => byId(ses.ids[ses.k]);
    function paint() {
      const q = cur();
      if (!q) { ses.k++; return ses.k >= ses.ids.length ? drawEnd() : paint(); }
      const done = Object.keys(ses.first).length, st = ses.state, ck = ses.check;
      $(".qk-prog .bar span").style.width = (done / ses.total) * 100 + "%";
      $(".qk-prog .cnt").textContent = `${Math.min(done + (st === "ask" ? 1 : 0), ses.total)}/${ses.total}`;
      const combo = $(".qk-combo");
      combo.classList.toggle("hot", ses.combo >= 3);
      combo.querySelector("b").textContent = ses.combo;
      const hints = quickHints(q);
      $(".qk-kicker").innerHTML = `${icon("zap")} Dịch sang tiếng Anh${ses.mode === "done" ? ` <span class="tag-done">${icon("circleCheck")} Thành thạo</span>` : ""}${ses.k >= ses.total ? ' <span class="tag-review">Làm lại</span>' : ""}`;
      $(".qk-vi").textContent = q.vi;
      $(".qk-hints").innerHTML = hints.slice(0, ses.hint).map(h =>
        `<div class="tr-hint${h.answer ? " full" : ""}"><span class="lb">${h.lb}</span><span class="tx cloze"${h.answer ? " data-en" : ""}>${h.html}</span>${h.answer ? sayBtn(q.en) : ""}</div>`).join("");
      const card = $(".qk-card"), inp = $(".qk-in");
      card.className = `qk-card ${st}`;
      inp.placeholder = st === "bad" ? "Gõ lại cho đúng…" : "Gõ tiếng Anh…";
      $(".qk-fb").innerHTML = st === "ok" ? `<div class="qk-ok">${icon("circleCheck")}<span data-en>${esc(q.en)}</span>${sayBtn(q.en)}</div>`
        : st === "typo" ? `<div class="qk-ok">${icon("circleCheck")}<span>Gần đúng — viết chuẩn: <span data-en>${tokensHtml(ck.res.marks.ref, q.en, true, false, NO_CHUNK)}</span></span>${sayBtn(q.en)}</div>`
        : st === "bad" ? `<div class="fix-lines">
            <div class="fix-line"><span class="lb">Bạn viết</span><span class="tx">${tokensHtml(ck.res.marks.user, ses.typedBad, false, ck.res.marks.gapEnd, NO_CHUNK)}</span></div>
            <div class="fix-line"><span class="lb">Đáp án</span><span class="tx" data-en>${tokensHtml(ck.res.marks.ref, q.en, true, false, NO_CHUNK)}</span>${sayBtn(q.en)}</div></div>
            <p class="qk-again">${icon("alert")} Gõ lại cho đúng để đi tiếp — cụm này sẽ quay lại cuối lượt${ses.forgot.includes(q.id) ? " và đã về Đang luyện" : ""}.</p>` : "";
      $(".qk-dock .dock-row").innerHTML = st === "ok" || st === "typo"
        ? `<button class="btn big primary" data-next>TIẾP TỤC</button>`
        : `${ses.hint < hints.length ? `<button class="btn big" data-hint>${icon("bulb")} ${ses.hint ? "GỢI Ý THÊM" : "GỢI Ý"}</button>` : ""}<button class="btn big primary" data-check>KIỂM TRA</button>`;
    }
    function primary() {
      if (!ses || ses.ended) return;
      if (ses.state === "ok" || ses.state === "typo") return next();
      check();
    }
    // Lần đầu gặp thẻ trong lượt: đúng ngay (không gợi ý) → lên bậc, nghỉ 1 → 3 → 7 → 14 → 30 ngày; sai / có gợi ý → mai ôn lại
    // Lượt Thành thạo: đúng ngay → ở lại Thành thạo; sai / có gợi ý → tự về Đang luyện, ôn lại từ ngày mai
    function record(q, success) {
      ses.first[q.id] = success;
      const upd = { n: (q.n || 0) + 1, ok: (q.ok || 0) + (success ? 1 : 0), last: today(), run: success ? (q.run || 0) + 1 : 0 };
      if (ses.mode === "done") {
        if (!success) { Object.assign(upd, { done: "", lvl: 0, due: today(addDays(new Date(), 1)) }); ses.forgot.push(q.id); }
      } else {
        upd.lvl = success ? Math.min((q.lvl || 0) + 1, QUICK_DAYS.length) : Math.max((q.lvl || 0) - 1, 0);
        upd.due = today(addDays(new Date(), success ? QUICK_DAYS[upd.lvl - 1] : 1));
      }
      saveQuick(Object.assign({}, q, upd));
      markToday();
      logDay(e => { e.q = (e.q || 0) + 1; });
    }
    function check() {
      const q = cur(), inp = $(".qk-in"), typed = inp.value.trim();
      const ck = typed && quickCheck(typed, q.en);
      if (!ck) { shake(inp); inp.focus(); return; }
      const firstTime = !(q.id in ses.first);
      ses.check = ck;
      if (ck.ok) {
        if (firstTime) {
          const success = !ses.hint;
          record(q, success);
          if (success) { ses.combo++; ses.firstOk++; ses.best = Math.max(ses.best, ses.combo); } else ses.combo = 0;
        }
        ses.state = ck.typo ? "typo" : "ok";
        if (store.get("auto-say", true)) sayOnce(q.en);
        paint();
        if (!ck.typo) timer = setTimeout(next, 900);
        return;
      }
      if (firstTime) { record(q, false); ses.combo = 0; }
      if (!ses.again.has(q.id)) { ses.again.add(q.id); ses.ids.push(q.id); } // quay lại cuối lượt 1 lần
      ses.state = "bad";
      ses.typedBad = typed;
      inp.value = "";
      if (store.get("auto-say", true)) sayOnce(q.en);
      paint();
      inp.focus({ preventScroll: true });
    }
    function moreHint() {
      ses.hint++;
      paint();
      $(".qk-in").focus({ preventScroll: true });
    }
    function next() {
      clearTimeout(timer);
      if (!ses || ses.ended) return;
      ses.k++; ses.hint = 0; ses.state = "ask"; ses.check = null;
      const inp = $(".qk-in");
      inp.value = "";
      if (ses.k >= ses.ids.length) return drawEnd();
      paint();
      inp.focus({ preventScroll: true });
    }
    function quit() { if (ses && !ses.ended && document.activeElement) document.activeElement.blur(); drawList(); window.scrollTo(0, 0); }
    // Cuối lượt: danh sách cụm (lượt thường: cụm đúng ngay, bấm ✓ để cất · lượt Thành thạo: cụm quên đã về Đang luyện)
    function endListHtml() {
      if (ses.mode === "done") {
        const lost = ses.forgot.map(byId).filter(Boolean);
        return lost.length ? `<div class="qk-keep lost">
            <div class="qk-keep-h"><b>Quên ${lost.length} cụm</b><span>Đã tự về Đang luyện · ôn lại từ ngày mai</span></div>
            <div class="qk-list">${lost.map(q => rowHtml(q, "", "")).join("")}</div></div>`
          : `<p class="muted">Vẫn nhớ hết — các cụm ở lại Thành thạo.</p>`;
      }
      const good = Object.keys(ses.first).filter(id => ses.first[id]).map(byId).filter(q => q && !q.done)
        .sort((a, b) => (b.run || 0) - (a.run || 0));
      ses.keepOrig = {};
      good.forEach(q => { ses.keepOrig[q.id] = q; });
      return `<p class="muted">Cụm đúng ngay được nghỉ ít nhất 1 ngày (lâu dần 3 → 7 → 14 → 30). Cụm sai hoặc có gợi ý quay lại ngày mai.</p>
        ${good.length ? `<div class="qk-keep">
          <div class="qk-keep-h"><b>Cất vào Thành thạo?</b><span>Cụm bạn đúng ngay lượt này · bấm ${icon("check")} để cất, không gặp lại trong lượt thường</span></div>
          <div class="qk-list">${good.map(q => rowHtml(q, quickSug(q) ? `<span class="qr-side"><small class="sug">${icon("check")} Có thể cất</small></span>` : "", keepBtn(q, "data-keep"))).join("")}</div></div>` : ""}`;
    }
    function drawEnd() {
      clearTimeout(timer);
      ses.ended = true;
      quickBusy = false;
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      const secs = Math.round((Date.now() - ses.start) / 1000), n = ses.total, ok = ses.firstOk, more = ses.mode === "done" ? 0 : quickDue().length;
      app.innerHTML = `<div class="tr-focus qk-focus">
        <header class="tr-top"><button class="tr-close" data-back aria-label="Về danh sách">${icon("x")}</button></header>
        <section class="qk-end">
          <span class="qk-badge big${ses.mode === "done" ? " done" : ""}">${icon(ses.mode === "done" ? "circleCheck" : "zap")}</span>
          <h1>${ses.mode === "done" ? (ok === n ? "Vẫn nhớ hết!" : "Xong lượt Thành thạo") : ok === n ? "Xuất sắc!" : ok >= n * 0.7 ? "Tốt lắm!" : "Xong lượt!"}</h1>
          <div class="qk-stats">
            <div class="stat"><small>Đúng ngay</small><b>${ok}/${n}</b></div>
            <div class="stat"><small>Thời gian</small><b>${fmtSecs(secs)}</b></div>
            <div class="stat"><small>Chuỗi dài nhất</small><b>${ses.best}</b></div>
          </div>
          ${endListHtml()}
        </section>
        <div class="tr-dock qk-dock"><div class="dock-row">
          ${more ? `<button class="btn big" data-back>XONG</button><button class="btn big primary" data-again>LUYỆN TIẾP · ${Math.min(more, QUICK_ROUND)} CỤM</button>`
            : `<button class="btn big primary" data-back>XONG</button>`}
        </div></div></div>`;
      endReadyAt = Date.now() + 500;
      app.querySelectorAll("[data-back]").forEach(b => b.addEventListener("click", () => { drawList(); window.scrollTo(0, 0); }));
      const again = $("[data-again]");
      if (again) again.addEventListener("click", () => startSession("due"));
      const endList = $(".qk-keep .qk-list");
      if (endList) endList.addEventListener("click", e => {
        const say = e.target.closest("[data-edit]");
        if (say) { const sq = byId(say.dataset.edit); if (sq) sayOnce(sq.en); return; } // bấm vào cụm → nghe lại
        const b = e.target.closest("[data-keep]");
        const q = b && byId(b.dataset.keep);
        if (!q) return;
        if (q.done) saveQuick(Object.assign({}, ses.keepOrig[q.id])); // bấm lần nữa → bỏ cất
        else setQuickDone(q, true);
        const on = !q.done;
        b.classList.toggle("on", on);
        b.closest(".qk-row").classList.toggle("kept", on);
        b.title = on ? "Đã cất — bấm để bỏ" : "Cất vào Thành thạo";
        b.blur(); // Enter sau đó vẫn là XONG / LUYỆN TIẾP, không bấm lại nút này
        toast(on ? `Đã cất “${q.en}” vào Thành thạo` : `Đã bỏ cất “${q.en}”`);
      });
    }

    drawList();
  }

  function renderSummary() {
    document.title = "Tổng kết · Chunking";
    const log = store.get("stats:log", {});
    const days = new Set(store.get("stats:days", []));
    const dayOf = k => log[k] || EMPTY_DAY;
    let range = store.get("sum-range", "7");

    app.innerHTML = `
      <a class="back" href="#/">${icon("arrowLeft")} Trang chủ</a>
      <div class="sum-head">
        <h1>Tổng kết</h1>
        <div class="opt-group" id="range">${RANGES.map(([k, l]) => `<button data-r="${k}">${l}</button>`).join("")}</div>
      </div>
      <div id="sum-body"></div>`;
    const body = app.querySelector("#sum-body");
    app.querySelector("#range").addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      range = b.dataset.r;
      store.set("sum-range", range);
      draw();
    });
    function saveGoal() {
      const v = parseInt(body.querySelector("#goal-input").value, 10);
      if (!(v >= 1 && v <= 50)) return toast("Nhập từ 1 đến 50 cụm");
      store.set("goal-chunks", v);
      draw();
    }
    body.addEventListener("keydown", e => { if (e.target.id === "goal-input" && e.key === "Enter") saveGoal(); });
    body.addEventListener("click", e => {
      const g = e.target.closest("[data-goal]");
      if (g) {
        if (g.dataset.goal !== "custom") { store.set("goal-chunks", +g.dataset.goal); return draw(); }
        const box = body.querySelector("#goal-custom");
        box.hidden = !box.hidden;
        if (!box.hidden) body.querySelector("#goal-input").select();
        return;
      }
      if (e.target.closest("#goal-save")) return saveGoal();
      if (e.target.closest("[data-toggle-table]")) {
        const t = body.querySelector(".data-table");
        t.hidden = !t.hidden;
        e.target.closest("[data-toggle-table]").textContent = t.hidden ? "Xem dạng bảng" : "Ẩn bảng";
        return;
      }
      const row = e.target.closest("tr[data-href]");
      if (row) { if (row.dataset.deck) setDeck(row.dataset.deck); location.hash = row.dataset.href; }
    });

    function rangeKeys() {
      let n = +range;
      if (range === "all") {
        const all = Object.keys(log).concat([...days]).sort();
        n = all.length ? Math.max(7, dayDiff(today(), all[0]) + 1) : 7;
      }
      const now = new Date();
      return Array.from({ length: n }, (_, i) => today(addDays(now, i - n + 1)));
    }

    function draw() {
      app.querySelectorAll("#range button").forEach(b => b.classList.toggle("on", b.dataset.r === range));
      const keys = rangeKeys();
      const totalMs = keys.reduce((a, k) => a + dayOf(k).tr + dayOf(k).ls, 0);
      const studied = keys.filter(k => days.has(k)).length;
      const first = Object.keys(log).sort()[0];
      body.innerHTML = `
        ${todayHtml()}
        <section class="stats sum-tiles">
          <div class="stat"><small>Tổng thời gian</small><b>${fmtDur(totalMs, true)}</b></div>
          <div class="stat"><small>Số ngày đã học</small><b>${studied}</b><span> / ${keys.length}</span></div>
          <div class="stat"><small>Chuỗi hiện tại</small><b>${streak()}</b><span> ngày</span></div>
          <div class="stat"><small>Chuỗi dài nhất</small><b>${longestStreak(days)}</b><span> ngày</span></div>
        </section>
        ${chartHtml(keys, totalMs)}
        ${calendarHtml()}
        ${deckTableHtml(keys)}
        ${tableHtml(keys)}
        <p class="sum-note">${first ? `Thời gian học được ghi lại từ ngày ${ddmm(parseDay(first))}.` : "Thời gian học sẽ được ghi lại từ lần luyện tiếp theo."}
          Chỉ tính lúc bạn đang luyện (có thao tác trong 60 giây gần nhất hoặc đang phát audio).</p>`;
      body.querySelectorAll(".tip-box").forEach(attachTip);
    }

    function todayHtml() {
      const t = dayOf(today()), total = t.tr + t.ls, d = new Date();
      return `
        <section class="box today">
          <div class="today-main"><small>Hôm nay · ${WEEKDAY[d.getDay()]}, ${ddmm(d)}</small><b>${total ? fmtDur(total) : "Chưa học"}</b></div>
          <div>
            ${total ? `
              <div class="split">${t.tr ? `<div class="s-tr" style="flex:${t.tr}"></div>` : ""}${t.ls ? `<div class="s-ls" style="flex:${t.ls}"></div>` : ""}</div>
              <div class="legend"><span><i class="sw s-tr"></i>Dịch ${fmtDur(t.tr)}</span><span><i class="sw s-ls"></i>Nghe ${fmtDur(t.ls)}</span></div>`
              : '<p class="hint" style="margin:0">Mở một cụm và luyện — thời gian sẽ tự được tính.</p>'}
            <div class="today-kv">
              <span><b>${perfectCount(t)}</b>/${goalTarget()} cụm đạt 100/100</span>
              <span><b>${t.graded}</b> câu dịch</span>
              <span>điểm TB <b>${t.graded ? (t.scoreSum / t.graded).toFixed(1) : "—"}</b>/10</span>
              <span><b>${t.heard}</b> câu nghe – nhắc lại</span>
            </div>
          </div>
        </section>`;
    }

    function chartHtml(keys, totalMs) {
      const todayKey = today();
      let bars;
      if (keys.length > 45) {           // dài quá thì gộp theo tuần (tuần cuối chứa hôm nay)
        bars = [];
        for (let end = keys.length; end > 0; end -= 7) {
          const ks = keys.slice(Math.max(0, end - 7), end);
          bars.unshift({
            long: `${ddmm(parseDay(ks[0]))} – ${ddmm(parseDay(ks[ks.length - 1]))}`,
            short: ddmm(parseDay(ks[0])), now: ks.includes(todayKey),
            tr: ks.reduce((a, k) => a + dayOf(k).tr, 0), ls: ks.reduce((a, k) => a + dayOf(k).ls, 0)
          });
        }
      } else {
        bars = keys.map(k => {
          const d = parseDay(k);
          return { long: `${WEEKDAY[d.getDay()]}, ${ddmm(d)}`, short: keys.length <= 7 ? WEEKDAY[d.getDay()] : ddmm(d),
            now: k === todayKey, tr: dayOf(k).tr, ls: dayOf(k).ls };
        });
      }
      const n = bars.length, unit = keys.length > 45 ? "tuần" : "ngày";
      const every = n <= 7 ? 1 : n <= 16 ? 2 : 5; // nhãn trục X thưa dần, luôn giữ nhãn cuối
      const top = niceTop(Math.max(...bars.map(b => (b.tr + b.ls) / 60000)));
      const dense = n > 14 ? " dense" : "";
      return `
        <section class="box">
          <div class="box-head"><h2>Thời gian học mỗi ${unit}</h2><span class="hint">Trung bình ${fmtDur(totalMs / n)}/${unit}</span></div>
          <div class="legend"><span><i class="sw s-tr"></i>Dịch</span><span><i class="sw s-ls"></i>Nghe &amp; nhắc lại</span>
            <button class="link" data-toggle-table>Xem dạng bảng</button></div>
          <div class="chart tip-box">
            <div class="grid-line" style="bottom:100%"><span>${top} phút</span></div>
            <div class="grid-line" style="bottom:50%"><span>${top / 2}</span></div>
            <div class="cols${dense}">${bars.map(b => `
              <div class="col" tabindex="0" aria-label="${b.long}: Dịch ${fmtDur(b.tr)}, Nghe ${fmtDur(b.ls)}"
                   data-tip="<b>${b.long}</b><br>Dịch ${fmtDur(b.tr)} · Nghe ${fmtDur(b.ls)}">
                <div class="stack" style="height:${((b.tr + b.ls) / 60000 / top) * 100}%">${b.ls ? `<div class="s-ls" style="flex:${b.ls}"></div>` : ""}${b.tr ? `<div class="s-tr" style="flex:${b.tr}"></div>` : ""}</div>
              </div>`).join("")}</div>
            ${totalMs ? "" : '<div class="chart-empty">Chưa có thời gian học trong khoảng này</div>'}
          </div>
          <div class="x-labels${dense}">${bars.map((b, i) => `<span class="${b.now ? "now" : ""}">${(n - 1 - i) % every === 0 ? (b.now && unit === "ngày" ? "Nay" : b.short) : ""}</span>`).join("")}</div>
          <table class="tbl data-table" hidden>
            <thead><tr><th>${unit === "tuần" ? "Tuần" : "Ngày"}</th><th class="n">Dịch</th><th class="n">Nghe</th><th class="n">Tổng</th></tr></thead>
            <tbody>${bars.slice().reverse().map(b => `<tr><td>${b.long}</td><td class="n">${fmtDur(b.tr, true)}</td><td class="n">${fmtDur(b.ls, true)}</td><td class="n">${fmtDur(b.tr + b.ls, true)}</td></tr>`).join("")}</tbody>
          </table>
        </section>`;
    }

    // Lịch học theo tháng: mỗi ô dâng màu từ đáy lên theo số cụm đạt 100/100 so với mục tiêu; đạt đủ thì xanh đậm
    const GOALS = [1, 3, 5, 8, 10];
    function calendarHtml() {
      const goal = goalTarget(); // số cụm đạt 100/100 mỗi ngày
      const now = new Date(), todayKey = today();
      const frames = [2, 1, 0].map(back => {
        const first = new Date(now.getFullYear(), now.getMonth() - back, 1);
        const y = first.getFullYear(), mo = first.getMonth();
        const days = new Date(y, mo + 1, 0).getDate(), lead = (first.getDay() + 6) % 7; // T2 là cột đầu
        let total = 0, cells = "";
        for (let i = 0; i < lead; i++) cells += '<div class="cal-c cal-blank"></div>';
        for (let d = 1; d <= days; d++) {
          const dt = new Date(y, mo, d), k = today(dt);
          if (k > todayKey) { cells += `<div class="cal-c future"><b>${d}</b></div>`; continue; }
          const ms = dayOf(k).tr + dayOf(k).ls, n = perfectCount(dayOf(k));
          total += n;
          const pct = Math.round((n / goal) * 100);
          cells += `<div class="cal-c${n >= goal ? " full" : ""}${k === todayKey ? " is-today" : ""}" tabindex="0"
            data-tip="<b>${WEEKDAY[dt.getDay()]}, ${ddmm(dt)}</b><br>${n || ms ? `${n}/${goal} cụm đạt 100/100${ms ? ` · học ${fmtDur(ms)}` : ""}` : "Không học"}">
            <div class="fill" style="height:${Math.min(100, pct)}%"></div><b>${d}</b></div>`;
        }
        return `<div class="cal-month"><div class="cal-head"><b>Tháng ${mo + 1}</b><span>${total ? `${total} cụm 100/100` : "—"}</span></div>
          <div class="cal-grid">${["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map(w => `<span class="cal-dn">${w}</span>`).join("")}${cells}</div></div>`;
      }).join("");
      const custom = !GOALS.includes(goal);
      return `
        <section class="box">
          <div class="box-head"><h2>Lịch học</h2>
            <div class="goal-pick"><span class="hint">Mục tiêu mỗi ngày</span>
              <div class="opt-group">${GOALS.map(v => `<button data-goal="${v}" class="${v === goal ? "on" : ""}">${v} cụm</button>`).join("")}<button data-goal="custom" class="${custom ? "on" : ""}">${custom ? `${goal} cụm` : "Tự nhập"}</button></div>
              <span class="goal-custom" id="goal-custom" hidden><input type="number" min="1" max="50" step="1" value="${goal}" id="goal-input" aria-label="Số cụm đạt 100/100 mỗi ngày"> cụm <button class="btn sm" id="goal-save">Lưu</button></span>
            </div>
          </div>
          <div class="cal-months tip-box">${frames}</div>
          <p class="hint" style="margin:10px 0 0">Mục tiêu: mỗi ngày <b>${goal} cụm đạt 100/100</b> (mỗi cụm tính 1 lần / ngày) · ô tô dần từ dưới lên · ô <b>xanh đậm</b> là đã đạt · chạm / rê vào ô để xem chi tiết.</p>
        </section>`;
    }

    function deckTableHtml(keys) {
      const rows = allDecks().map(d => {
        const list = deckChunks(d.id), infos = list.map(chunkInfo);
        const ms = keys.reduce((a, k) => a + list.reduce((b, c) => b + (dayOf(k).c[c.id] || 0), 0), 0);
        return { d, n: infos.length, ok: infos.filter(x => x.status === "ok").length, ms };
      });
      return `
        <section class="box">
          <div class="box-head"><h2>Theo bộ</h2><span class="hint">Bấm vào một bộ để học bộ đó</span></div>
          <div class="tbl-wrap"><table class="tbl deck-tbl">
            <thead><tr><th>Bộ</th><th class="n">Thành thạo</th><th class="n">Thời gian</th></tr></thead>
            <tbody>${rows.map(r => `
              <tr data-href="#/" data-deck="${esc(r.d.id)}">
                <td><span class="t-name">${r.d.emoji} ${esc(r.d.name)}</span></td>
                <td class="n">${r.n ? `${r.ok}/${r.n} cụm` : "—"}</td>
                <td class="n">${r.ms ? fmtDur(r.ms, true) : "—"}</td>
              </tr>`).join("")}</tbody>
          </table></div>
        </section>`;
    }

    function tableHtml(keys) {
      const rows = CHUNKS.map(c => {
        const ms = keys.reduce((a, k) => a + (dayOf(k).c[c.id] || 0), 0);
        let last = null;
        Object.keys(log).forEach(k => { if ((log[k].c || {})[c.id] && (!last || k > last)) last = k; });
        return { c, info: chunkInfo(c), ms, last };
      }).sort((a, b) => (b.last || "").localeCompare(a.last || "") || b.ms - a.ms);
      return `
        <section class="box">
          <div class="box-head"><h2>Theo từng cụm</h2><span class="hint">Bấm vào một dòng để luyện tiếp</span></div>
          <div class="tbl-wrap"><table class="tbl">
            <thead><tr><th>Cụm</th><th class="n">Điểm dịch</th><th class="n">Lượt nghe</th><th class="n">Thời gian</th><th class="n">Lần cuối</th></tr></thead>
            <tbody>${rows.map(r => `
              <tr data-href="#/c/${encodeURIComponent(r.c.id)}">
                <td><span class="t-name">${deckOf(r.c) === "main" ? "" : `<span class="t-deck" title="${esc(deckById(deckOf(r.c)).name)}">${deckById(deckOf(r.c)).emoji}</span> `}${esc(pretty(r.c.chunk))}</span><span class="status ${STATUS[r.info.status][0]}">${STATUS[r.info.status][1]}</span></td>
                <td class="n">${r.info.best == null ? "—" : r.info.best}</td>
                <td class="n">${r.info.ls.rounds}</td>
                <td class="n">${r.ms ? fmtDur(r.ms, true) : "—"}</td>
                <td class="n">${relDay(r.last)}</td>
              </tr>`).join("")}</tbody>
          </table></div>
        </section>`;
    }

    draw();
  }

  // =========================================================
  // THÊM / SỬA CỤM
  // =========================================================
  const slugify = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d")
    .toLowerCase().replace(/\.{3,}|…/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "cum";
  function uniqueId(base) {
    let id = base, n = 2;
    while (CHUNKS.some(c => c.id === id) || FILE_CHUNKS.some(c => c.id === id)) id = `${base}-${n++}`;
    return id;
  }

  // Đoạn yêu cầu để dán vào claude.ai (miễn phí, không cần API key)
  function buildPrompt(chunk, meaning, topic, context) {
    const sample = {
      chunk,
      meaning: meaning || "nghĩa tiếng Việt ngắn gọn",
      structure: "công thức ngắn, ví dụ: look forward to + V-ing",
      sentences: [
        { level: "B1", vi: "câu tiếng Việt", en: ["cách dịch tự nhiên nhất", "cách dịch khác"] },
        { level: "B2", vi: "câu tiếng Việt dài hơn", en: ["cách dịch tự nhiên nhất", "cách dịch khác"],
          parts: [["vế tiếng Việt 1", "vế tiếng Anh 1"], ["vế tiếng Việt 2", "vế tiếng Anh 2"]] }
      ]
    };
    return [
      `Bạn là giáo viên tiếng Anh. Hãy soạn bài luyện "chunking" cho cụm: "${chunk}"`,
      meaning ? `Nghĩa tiếng Việt: ${meaning}` : "Hãy tự viết nghĩa tiếng Việt ngắn gọn cho cụm này.",
      ...(context ? [`Cụm này xuất hiện trong câu: ${context}`, "Hãy giải nghĩa và soạn câu theo đúng nghĩa của cụm trong câu đó."] : []),
      ...(topic ? [`Chủ đề các câu ví dụ: ${topic}`] : []),
      "",
      "Yêu cầu:",
      "- 10 câu tiếng Việt tự nhiên, gần gũi đời sống: 5 câu trình độ B1 (ngắn, đơn giản), rồi 5 câu trình độ B2 (dài hơn, có mệnh đề phụ).",
      `- Mỗi câu kèm 2–3 cách dịch tiếng Anh đúng và tự nhiên. Cách dịch nào cũng PHẢI dùng cụm "${chunk}" (chia động từ cho phù hợp).`,
      "- Cách dịch đầu tiên là cách tự nhiên nhất (sẽ dùng để luyện nghe).",
      `- Mỗi câu B2 thêm "parts": chia câu thành 2–3 mảnh ý ngắn (mỗi mảnh khoảng 3–8 chữ), mỗi mảnh là [tiếng Việt, tiếng Anh]; ghép các mảnh tiếng Anh theo thứ tự phải ra đúng cách dịch đầu tiên. Cố giữ cụm "${chunk}" trọn trong một mảnh.`,
      "- Không dùng dấu ngoặc kép bên trong câu.",
      "",
      "Chỉ trả về MỘT khối JSON hợp lệ, không giải thích gì thêm, theo đúng mẫu:",
      "```json",
      JSON.stringify(sample, null, 2),
      "```"
    ].join("\n");
  }

  // Đọc kết quả dán từ claude.ai (chịu được chữ thừa / dấu ``` bao quanh)
  function parseAiResult(text) {
    const s = text.indexOf("{"), e = text.lastIndexOf("}");
    if (s < 0 || e <= s) return { error: "Chưa thấy khối kết quả — hãy copy cả khối bắt đầu bằng { và kết thúc bằng }." };
    const raw = text.slice(s, e + 1);
    let obj;
    try { obj = JSON.parse(raw); } catch (err) {
      try { obj = JSON.parse(raw.replace(/[“”]/g, '"').replace(/,\s*([}\]])/g, "$1")); }
      catch (err2) { return { error: "Kết quả bị thiếu hoặc sai định dạng — hãy bấm nút Copy của claude.ai để copy lại toàn bộ khối." }; }
    }
    if (!obj || !Array.isArray(obj.sentences)) return { error: "Không tìm thấy danh sách câu (sentences) trong kết quả." };
    const sentences = obj.sentences.map(x => {
      const out = {
        level: /b2/i.test(String(x && x.level)) ? "B2" : "B1",
        vi: String((x && x.vi) || "").trim(),
        en: (Array.isArray(x && x.en) ? x.en : [x && x.en]).map(a => String(a || "").trim()).filter(Boolean)
      };
      const parts = (Array.isArray(x && x.parts) ? x.parts : []).map(p => (Array.isArray(p)
        ? [String(p[0] || "").trim(), String(p[1] || "").trim()]
        : [String((p && p.vi) || "").trim(), String((p && p.en) || "").trim()])).filter(p => p[1]);
      if (parts.length >= 2) out.parts = parts;
      return out;
    }).filter(x => x.vi || x.en.length);
    const problems = [];
    sentences.forEach((x, i) => {
      if (!x.vi) problems.push(`câu ${i + 1} thiếu câu tiếng Việt`);
      if (!x.en.length) problems.push(`câu ${i + 1} chưa có cách dịch`);
    });
    return {
      data: { chunk: String(obj.chunk || "").trim(), meaning: String(obj.meaning || "").trim(), structure: String(obj.structure || "").trim(), sentences },
      problems
    };
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (e2) { /* bỏ qua */ }
      ta.remove();
      return ok;
    }
  }

  function renderEditor(c) {
    const isNew = !c;
    const backHref = isNew ? "#/" : `#/c/${encodeURIComponent(c.id)}`;
    document.title = `${isNew ? "Thêm cụm" : "Sửa cụm"} · Chunking`;
    app.innerHTML = `
      <a class="back" href="${backHref}">${icon("arrowLeft")} ${isNew ? "Trang chủ" : "Quay lại cụm"}</a>
      <h1 class="page-title">${isNew ? "Thêm cụm mới" : `Sửa cụm “${esc(pretty(c.chunk))}”`}</h1>
      ${isNew ? `
      <section class="box ai-steps">
        <div class="step"><span class="step-n">1</span><div class="step-body">
          <h2>Nhập cụm</h2>
          <div class="fields">
            <label class="field"><span>Cụm chunking *</span><input id="ai-chunk" placeholder="look forward to ..." autocomplete="off"></label>
            <label class="field"><span>Nghĩa tiếng Việt (tuỳ chọn)</span><input id="ai-meaning" placeholder="Claude tự điền" autocomplete="off"></label>
            <label class="field"><span>Chủ đề câu (tuỳ chọn)</span><input id="ai-topic" placeholder="công việc, du lịch…" autocomplete="off"></label>
            <label class="field"><span>Thêm vào bộ</span><select id="ai-deck">${deckOptions(curDeck().id)}</select></label>
          </div>
          <p class="ctx" id="ai-ctx" hidden>Ngữ cảnh: <span></span> <button class="link" id="ai-ctx-x">Bỏ</button></p>
        </div></div>
        <div class="step"><span class="step-n">2</span><div class="step-body">
          <h2>Nhờ Claude soạn <span class="free">miễn phí</span></h2>
          <pre class="prompt-box" id="ai-prompt"></pre>
          <div class="row-actions">
            <button class="btn primary" id="ai-copy">${icon("copy")} Copy yêu cầu</button>
            <a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Mở claude.ai ${icon("external")}</a>
            <span class="hint">Dán vào claude.ai → gửi → bấm Copy ở góc khối kết quả</span>
          </div>
        </div></div>
        <div class="step"><span class="step-n">3</span><div class="step-body">
          <h2>Dán kết quả vào đây</h2>
          <textarea class="paste-box" id="ai-paste" spellcheck="false" placeholder="Dán khối kết quả từ claude.ai (bắt đầu bằng {  …  })"></textarea>
          <div class="row-actions">
            <span class="parse-status" id="ai-status"></span>
            <button class="btn primary" id="ai-preview" disabled>Xem trước &amp; sửa ${icon("arrowRight")}</button>
          </div>
        </div></div>
        <p class="manual">Hoặc <button class="link" id="ai-manual">tự nhập tay cả 10 câu</button></p>
      </section>` : ""}
      <section id="editor"${isNew ? " hidden" : ""}></section>`;

    const $ = sel => app.querySelector(sel);
    const editorEl = $("#editor");
    let prefillChunk = null; // cụm đến từ "Thêm cụm ngay" / danh sách chờ

    // ---------- 3 bước soạn qua claude.ai ----------
    if (isNew) {
      const promptEl = $("#ai-prompt"), copyBtn = $("#ai-copy"), statusEl = $("#ai-status"), previewBtn = $("#ai-preview");
      let parsed = null;
      const val = sel => $(sel).value.trim();
      const pre = store.get("prefill", null);
      store.del("prefill");
      let context = pre && pre.context ? pre.context : "";
      if (pre) { $("#ai-chunk").value = pre.chunk; prefillChunk = pre.chunk; }
      const ctxEl = $("#ai-ctx");
      const showCtx = () => { ctxEl.hidden = !context; ctxEl.querySelector("span").textContent = `“${context}”`; };
      $("#ai-ctx-x").addEventListener("click", () => { context = ""; showCtx(); updatePrompt(); });
      showCtx();
      function updatePrompt() {
        const ch = val("#ai-chunk");
        promptEl.textContent = ch ? buildPrompt(ch, val("#ai-meaning"), val("#ai-topic"), context) : "Nhập cụm ở bước 1 để tạo yêu cầu.";
        promptEl.classList.toggle("empty", !ch);
        copyBtn.disabled = !ch;
      }
      ["#ai-chunk", "#ai-meaning", "#ai-topic"].forEach(s => $(s).addEventListener("input", updatePrompt));
      // Chủ đề câu gợi ý theo bộ (đổi bộ thì đổi theo, trừ khi đã tự gõ chủ đề khác)
      let deckTopic = curDeck().topic || "";
      $("#ai-topic").value = deckTopic;
      $("#ai-deck").addEventListener("change", () => {
        const t = (deckById($("#ai-deck").value) || {}).topic || "";
        if (val("#ai-topic") === deckTopic) $("#ai-topic").value = t;
        deckTopic = t;
        updatePrompt();
      });
      updatePrompt();
      $("#ai-chunk").focus();
      copyBtn.addEventListener("click", async () => {
        toast((await copyText(promptEl.textContent)) ? "Đã copy — dán vào claude.ai nhé" : "Không copy được — hãy bôi đen đoạn yêu cầu rồi copy");
      });
      $("#ai-paste").addEventListener("input", () => {
        const txt = val("#ai-paste");
        parsed = null;
        previewBtn.disabled = true;
        if (!txt) { statusEl.className = "parse-status"; statusEl.textContent = ""; return; }
        const r = parseAiResult(txt);
        if (r.error) { statusEl.className = "parse-status err"; statusEl.innerHTML = `${icon("alert")} ${esc(r.error)}`; return; }
        parsed = r.data;
        if (!parsed.chunk) parsed.chunk = val("#ai-chunk");
        if (!parsed.meaning) parsed.meaning = val("#ai-meaning");
        const S = parsed.sentences;
        const m = parsed.chunk ? Grader.makeChunkMatcher({ chunk: parsed.chunk }) : null;
        const noChunk = m ? S.filter(x => x.en.some(a => !m.test(a))).length : 0;
        const warn = r.problems.length || noChunk;
        statusEl.className = "parse-status " + (warn ? "warn" : "ok");
        statusEl.innerHTML = `${icon(warn ? "alert" : "circleCheck")} Đọc được ${S.length} câu (${S.filter(x => x.level === "B1").length} B1 + ${S.filter(x => x.level === "B2").length} B2)`
          + (noChunk ? ` · ${noChunk} câu có cách dịch chưa thấy cụm` : "")
          + (r.problems.length ? ` · ${esc(r.problems.join(", "))}` : "");
        previewBtn.disabled = !S.length;
      });
      previewBtn.addEventListener("click", () => { if (parsed) openEditor(parsed); });
      $("#ai-manual").addEventListener("click", () => openEditor({
        chunk: val("#ai-chunk"), meaning: val("#ai-meaning"), structure: "",
        sentences: ["B1", "B1", "B1", "B1", "B1", "B2", "B2", "B2", "B2", "B2"].map(level => ({ level, vi: "", en: [] }))
      }));
    } else {
      fillEditor(c);
    }

    function openEditor(d) {
      editorEl.hidden = false; // hiện trước để ô nhập tính đúng chiều cao
      fillEditor(d);
      editorEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    // ---------- Khung sửa nội dung ----------
    function sentHtml(s) {
      return `
      <div class="ed-sent">
        <div class="ed-head">
          <span class="ed-num"></span>
          <select class="ed-level" aria-label="Trình độ"><option${s.level !== "B2" ? " selected" : ""}>B1</option><option${s.level === "B2" ? " selected" : ""}>B2</option></select>
          <button class="icon-btn sm ed-remove" title="Xoá câu này" aria-label="Xoá câu này">${icon("x")}</button>
        </div>
        <textarea class="ed-vi" rows="1" placeholder="Câu tiếng Việt">${esc(s.vi || "")}</textarea>
        <textarea class="ed-en" rows="2" placeholder="Cách dịch 1&#10;Cách dịch 2 (tuỳ chọn)" spellcheck="false">${esc((s.en || []).join("\n"))}</textarea>
        <details class="ed-parts"${s.parts && s.parts.length ? " open" : ""}>
          <summary>${icon("ladder")} Chia mảnh cho bậc thang <span class="muted">(tuỳ chọn)</span></summary>
          <textarea class="ed-pt" rows="2" spellcheck="false" placeholder="${esc(autoPartsHint(s))}">${esc(partsText(s.parts))}</textarea>
          <p class="hint">Mỗi dòng một mảnh: <b>tiếng Việt = tiếng Anh</b>, ghép các mảnh tiếng Anh lại phải ra cách dịch 1. Để trống thì app tự chia.</p>
        </details>
        <div class="ed-warn"></div>
      </div>`;
    }

    // Gợi ý trong ô chia mảnh: app sẽ tự chia thế nào nếu để trống
    function autoPartsHint(s) {
      const en0 = (s.en || [])[0] || "";
      const auto = en0 ? Grader.splitParts(s.vi || "", en0, null) : [];
      return auto.length ? "App tự chia:\n" + auto.map(p => `${p.vi || "…"} = ${p.en}`).join("\n")
        : "Để trống: app cắt ở chỗ có cụm chunk (câu rất ngắn thì gõ lại cả câu). Muốn tự chia thì gõ, ví dụ:\nDù hạn chót rất gấp = Although the deadline was very tight";
    }
    function parsePartsText(txt) {
      return String(txt || "").split("\n").map(l => {
        const k = l.indexOf("=");
        return k < 0 ? null : [l.slice(0, k).trim(), l.slice(k + 1).trim()];
      }).filter(p => p && p[1]);
    }

    function fillEditor(d) {
      editorEl.innerHTML = `
        <section class="box">
          <div class="box-head"><h2>${isNew ? "Xem trước & sửa" : "Nội dung cụm"}</h2></div>
          <div class="err-box" id="ed-errors" hidden></div>
          <div class="fields">
            <label class="field"><span>Cụm chunking *</span><input id="ed-chunk" value="${esc(d.chunk || "")}" placeholder="look forward to ..." autocomplete="off"></label>
            <label class="field"><span>Nghĩa tiếng Việt</span><input id="ed-meaning" value="${esc(d.meaning || "")}" autocomplete="off"></label>
            <label class="field"><span>Công thức</span><input id="ed-structure" value="${esc(d.structure || "")}" placeholder="look forward to + V-ing" autocomplete="off"></label>
            ${isNew ? "" : `<label class="field"><span>Bộ</span><select id="ed-deck">${deckOptions(deckOf(c))}</select></label>`}
          </div>
          <p class="hint">Mỗi câu gồm 1 câu tiếng Việt và các cách dịch tiếng Anh — <b>mỗi dòng một cách dịch</b>, dòng đầu tiên dùng cho phần Nghe.</p>
          <div id="ed-list">${(d.sentences || []).map(sentHtml).join("")}</div>
          <button class="btn sm" id="ed-add">${icon("plus")} Thêm câu</button>
          ${isNew ? "" : '<p class="hint">Lưu ý: sửa câu sẽ làm mới bài dịch đang làm dở của cụm này (điểm cao nhất vẫn giữ).</p>'}
          <div class="ed-foot">
            ${isNew ? "" : `<button class="btn danger" id="ed-delete">${icon("trash")}<span>Xoá cụm</span></button>`}
            <span class="spacer"></span>
            <a class="btn" href="${backHref}">Huỷ</a>
            <button class="btn primary" id="ed-save">${icon("check")} Lưu cụm</button>
          </div>
        </section>`;
      editorEl.querySelectorAll("textarea").forEach(grow);
      renumber();
      checkAll();
    }

    function grow(t) { t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; }
    function renumber() { editorEl.querySelectorAll(".ed-num").forEach((el, i) => { el.textContent = `Câu ${i + 1}`; }); }
    function checkAll() {
      const ch = editorEl.querySelector("#ed-chunk").value.trim();
      const m = ch ? Grader.makeChunkMatcher({ chunk: ch }) : null;
      editorEl.querySelectorAll(".ed-sent").forEach(row => {
        const lines = row.querySelector(".ed-en").value.split("\n").map(x => x.trim()).filter(Boolean);
        const bad = m ? lines.map((l, i) => (m.test(l) ? 0 : i + 1)).filter(Boolean) : [];
        const parts = parsePartsText(row.querySelector(".ed-pt").value);
        const N = t => Grader.normalizeText(t).join(" ");
        const partsBad = parts.length >= 2 && lines[0] && N(parts.map(p => p[1]).join(" ")) !== N(lines[0]);
        row.querySelector(".ed-warn").innerHTML = [
          bad.length ? `${icon("alert")} Dòng ${bad.join(", ")} chưa thấy cụm “${esc(m.label)}”` : "",
          partsBad ? `${icon("alert")} Các mảnh tiếng Anh ghép lại chưa khớp cách dịch 1` : "",
          parts.length === 1 ? `${icon("alert")} Cần ít nhất 2 mảnh (mỗi dòng một mảnh)` : ""
        ].filter(Boolean).join("<br>");
      });
    }

    function collect() {
      const get = sel => editorEl.querySelector(sel).value.trim();
      const sentences = [...editorEl.querySelectorAll(".ed-sent")].map(row => {
        const s = {
          level: row.querySelector(".ed-level").value,
          vi: row.querySelector(".ed-vi").value.trim(),
          en: row.querySelector(".ed-en").value.split("\n").map(x => x.trim()).filter(Boolean)
        };
        const parts = parsePartsText(row.querySelector(".ed-pt").value);
        if (parts.length >= 2) s.parts = parts;
        return s;
      }).filter(s => s.vi || s.en.length);
      return { chunk: get("#ed-chunk"), meaning: get("#ed-meaning"), structure: get("#ed-structure"), sentences };
    }

    async function save() {
      const d = collect();
      const errs = [];
      if (!d.chunk) errs.push("Chưa nhập cụm chunking");
      if (!d.sentences.length) errs.push("Cần ít nhất 1 câu");
      d.sentences.forEach((s, i) => {
        if (!s.vi) errs.push(`Câu ${i + 1} thiếu câu tiếng Việt`);
        if (!s.en.length) errs.push(`Câu ${i + 1} chưa có cách dịch`);
      });
      const box = editorEl.querySelector("#ed-errors");
      if (errs.length) {
        box.innerHTML = `${icon("alert")} ${esc(errs.join(" · "))}`;
        box.hidden = false;
        box.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      // Cụm không khớp đáp án nào của câu → thường do thiếu "…" ở chỗ trống giữa cụm
      const mt = Grader.makeChunkMatcher({ chunk: d.chunk, match: !isNew && c.match && c.chunk === d.chunk ? c.match : null });
      const miss = d.sentences.filter(s => !s.en.some(a => mt.test(a))).length;
      if (miss && !(await confirmDialog({
        title: `Cụm chưa khớp với ${miss}/${d.sentences.length} câu`,
        body: `App không thấy cụm “${esc(mt.label)}” trong đáp án của ${miss} câu. Thường là do thiếu dấu <b>…</b> ở chỗ trống giữa cụm (ví dụ: <i>like about … is</i>). Vẫn lưu?`,
        okText: "Vẫn lưu"
      }))) return;
      const chunk = { id: isNew ? uniqueId(slugify(d.chunk)) : c.id, chunk: d.chunk, meaning: d.meaning };
      const deckSel = app.querySelector("#ai-deck, #ed-deck");
      const deckId = deckSel ? deckSel.value : curDeck().id;
      if (isNew ? deckId !== "main" : c.deck) chunk.deck = isNew ? deckId : c.deck; // bộ gốc của cụm
      if (d.structure) chunk.structure = d.structure;
      chunk.sentences = d.sentences;
      if (!isNew) {
        if (c.match && c.chunk === d.chunk) chunk.match = c.match;   // regex tự viết chỉ giữ khi cụm không đổi
        if (c.listen) chunk.listen = c.listen;
        const core = arr => JSON.stringify((arr || []).map(x => ({ level: x.level, vi: x.vi, en: x.en }))); // chỉ sửa chia mảnh thì giữ tiến độ
        if (core(c.sentences) !== core(d.sentences)) {
          store.del("tr:" + c.id);                                  // bài dịch dở không còn khớp câu mới
          ["listen:", "cue:"].forEach(k => {
            const st = Object.assign({ done: [], rounds: 0 }, store.get(k + c.id, {}));
            st.done = [];
            store.set(k + c.id, st);
          });
        }
      }
      saveChunk(chunk);
      if (!isNew && deckId !== deckOf(chunk)) moveChunk(chunk, deckId);
      removePending(chunk.chunk);              // đã thêm thì bỏ khỏi danh sách chờ
      if (prefillChunk) removePending(prefillChunk);
      toast(isNew ? `Đã thêm cụm “${pretty(chunk.chunk)}”` : "Đã lưu thay đổi");
      location.hash = `#/c/${encodeURIComponent(chunk.id)}/translate`;
    }

    editorEl.addEventListener("input", e => {
      if (e.target.tagName === "TEXTAREA") grow(e.target);
      if (e.target.matches(".ed-en, .ed-pt, #ed-chunk")) checkAll();
    });
    editorEl.addEventListener("toggle", e => { if (e.target.matches(".ed-parts")) e.target.querySelectorAll("textarea").forEach(grow); }, true);
    editorEl.addEventListener("click", e => {
      const t = e.target;
      const rm = t.closest(".ed-remove");
      if (rm) {
        if (editorEl.querySelectorAll(".ed-sent").length > 1) { rm.closest(".ed-sent").remove(); renumber(); }
        return;
      }
      if (t.closest("#ed-add")) {
        const rows = editorEl.querySelectorAll(".ed-sent");
        const level = rows.length ? rows[rows.length - 1].querySelector(".ed-level").value : "B1";
        editorEl.querySelector("#ed-list").insertAdjacentHTML("beforeend", sentHtml({ level, vi: "", en: [] }));
        renumber();
        const added = editorEl.querySelector(".ed-sent:last-child .ed-vi");
        added.focus();
        return;
      }
      if (t.closest("#ed-save")) return save();
      if (t.closest("#ed-delete")) {
        askDeleteChunk(c).then(ok => {
          if (!ok) return;
          deleteChunk(c.id);
          toast(`Đã xoá cụm “${pretty(c.chunk)}”`);
          location.hash = "#/";
        });
      }
    });
  }

  // =========================================================
  // TỪ TƯƠNG ĐƯƠNG
  // =========================================================
  function renderEquiv() {
    document.title = "Từ tương đương · Chunking";
    const saved = store.get("equiv", DEFAULT_EQUIV);
    app.innerHTML = `
      <button class="back" id="eq-back">${icon("arrowLeft")} Quay lại</button>
      <h1 class="page-title">Từ tương đương</h1>
      <p class="lead">Những cách viết trong cùng một nhóm được coi là <b>giống nhau</b> khi chấm điểm — áp dụng cho cả câu bạn viết lẫn đáp án mẫu.</p>
      <section class="box">
        <div class="box-head"><h2>Bộ có sẵn</h2><span class="hint">Claude soạn sẵn, tự cập nhật — bật / tắt từng chủ đề</span></div>
        ${BUILTIN_EQUIV.map(t => `
          <div class="topic">
            <label class="switch"><input type="checkbox" data-topic="${t.id}"${topicOn(t) ? " checked" : ""}> <b>${esc(t.title)}</b> <span class="muted">${t.groups.length} nhóm${t.defaultOff ? " · mặc định tắt" : ""}</span></label>
            ${t.note ? `<div class="topic-note">${esc(t.note)}</div>` : ""}
            <details><summary>Xem danh sách</summary>
              <ul class="topic-list">${t.groups.map(g => `<li><code>${g.map(esc).join(" = ")}</code></li>`).join("")}</ul>
            </details>
          </div>`).join("")}
      </section>
      <section class="box">
        <div class="box-head"><h2>Danh sách của bạn</h2><span class="hint">Mỗi dòng một nhóm, cách nhau bằng dấu <b>=</b></span></div>
        <textarea class="eq-box" id="eq-text" spellcheck="false" rows="10">${esc(saved)}</textarea>
        <div class="row-actions">
          <span class="parse-status" id="eq-status"></span>
          <button class="btn ghost sm" id="eq-default">Khôi phục mặc định</button>
          <button class="btn primary" id="eq-save">${icon("check")} Lưu</button>
        </div>
        <p class="hint" style="margin:10px 0 0">Ví dụ: <code>i will = i'll = ill</code> · <code>kids = children</code> · <code>outside = outdoors</code>. Lưu xong, các câu đã chấm sẽ tự chấm lại.</p>
      </section>
      <section class="box">
        <div class="box-head"><h2>App đã tự hiểu sẵn</h2><span class="hint">Không cần thêm vào danh sách</span></div>
        <ul class="builtin">
          <li>Viết tắt: <b>don't</b> = do not, <b>I'm</b> = I am, <b>I'll</b> = I will, <b>I've</b> = I have, <b>I'd</b> = I would, <b>can't</b> = cannot, <b>won't</b> = will not, <b>it's / that's / what's</b> = … is</li>
          <li>Gõ thiếu dấu nháy: <b>dont, doesnt, didnt, cant, wont, isnt, arent, wasnt, werent, havent, hasnt, wouldnt, couldnt, shouldnt, im, ive, youre, theyre, thats, whats, itll, youll</b></li>
          <li>Chính tả Anh – Mỹ: centre = center, colour = color, favourite = favorite, organise = organize, travelling = traveling…</li>
          <li>Giờ: <b>5pm</b> = 5 p.m. = 5 pm · <b>ok</b> = okay</li>
          <li>Không phân biệt viết hoa, dấu câu, dấu gạch nối; gõ sai 1 chữ cái chỉ bị trừ nhẹ</li>
        </ul>
      </section>`;
    const ta = app.querySelector("#eq-text"), status = app.querySelector("#eq-status");
    const grow = () => { ta.style.height = "auto"; ta.style.height = ta.scrollHeight + 2 + "px"; };
    function check() {
      const { groups, problems } = parseEquiv(ta.value);
      status.className = "parse-status " + (problems.length ? "warn" : "ok");
      status.innerHTML = problems.length ? `${icon("alert")} ${esc(problems.join(" · "))}` : `${icon("circleCheck")} ${groups.length} nhóm`;
    }
    ta.addEventListener("input", () => { grow(); check(); });
    app.querySelector("#eq-default").addEventListener("click", () => { ta.value = DEFAULT_EQUIV; grow(); check(); });
    app.querySelector("#eq-save").addEventListener("click", () => {
      store.set("equiv", ta.value);
      applyEquiv();
      loadChunks();
      toast(`Đã lưu ${parseEquiv(ta.value).groups.length} nhóm từ tương đương`);
    });
    app.querySelector("#eq-back").addEventListener("click", () => { if (history.length > 1) history.back(); else location.hash = "#/"; });
    app.querySelectorAll("[data-topic]").forEach(cb => cb.addEventListener("change", () => {
      setTopic(cb.dataset.topic, cb.checked);
      applyEquiv();
      loadChunks();
      const t = BUILTIN_EQUIV.find(x => x.id === cb.dataset.topic);
      toast(`${cb.checked ? "Đã bật" : "Đã tắt"} “${t.title}”`);
    }));
    grow();
    check();
  }

  // =========================================================
  // SAO LƯU / KHÔI PHỤC (toàn bộ dữ liệu của app trong trình duyệt)
  // =========================================================
  function exportBackup() {
    const data = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k.startsWith("chunking:") && !k.startsWith("chunking:__")) data[k] = localStorage.getItem(k);
      }
    } catch (e) { return toast("Trình duyệt không cho đọc dữ liệu để sao lưu"); }
    const blob = new Blob([JSON.stringify({ app: "chunking-practice", version: 1, exported: new Date().toISOString(), data }, null, 2)],
      { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `chunking-sao-luu-${today()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast("Đã tải file sao lưu");
  }

  function importBackup(file) {
    file.text().then(txt => {
      let obj = null;
      try { obj = JSON.parse(txt); } catch (e) { /* xử lý bên dưới */ }
      if (!obj || obj.app !== "chunking-practice" || !obj.data || typeof obj.data !== "object") {
        return toast("File này không phải file sao lưu của app");
      }
      if (!confirm("Khôi phục sẽ thay toàn bộ dữ liệu hiện tại (cụm tự thêm, điểm, thời gian học) bằng dữ liệu trong file. Tiếp tục?")) return;
      try {
        Object.keys(localStorage).filter(k => k.startsWith("chunking:") && !k.startsWith("chunking:__")).forEach(k => localStorage.removeItem(k));
        Object.entries(obj.data).forEach(([k, v]) => { if (k.startsWith("chunking:") && !k.startsWith("chunking:__")) localStorage.setItem(k, v); });
      } catch (e) { return toast("Không ghi được dữ liệu vào trình duyệt"); }
      if (window.Sync) Sync.touchAll(); // đưa bản khôi phục lên tài khoản (nếu đã đăng nhập)
      applyEquiv();
      loadChunks();
      route();
      toast("Đã khôi phục dữ liệu");
    });
  }

  // =========================================================
  // TÀI KHOẢN & ĐỒNG BỘ (xem js/sync.js)
  // =========================================================
  const SYNC_TEXT = {
    off: "Chưa đồng bộ", loading: "Đang kết nối…", syncing: "Đang đồng bộ…",
    synced: "Đã đồng bộ", offline: "Đang offline — có mạng sẽ tự đồng bộ", error: "Lỗi đồng bộ — sẽ tự thử lại"
  };
  // đang đăng nhập (kể cả lúc mất mạng chưa kết nối lại được)
  function acctOn() {
    const s = window.Sync ? Sync.info() : null;
    return !!s && (s.loggedIn || (s.known && s.state !== "off"));
  }
  function acctHtml() {
    const s = window.Sync ? Sync.info() : { state: "off" };
    if (!acctOn()) return `<button class="btn sm" id="acct-login" aria-label="Đăng nhập">${icon("user")}<span class="lbl">Đăng nhập</span></button>`;
    const name = (s.email || "").split("@")[0] || "?";
    return `<button class="avatar" id="acct-menu" data-menu="acct" title="${esc(s.email)} · ${SYNC_TEXT[s.state] || ""}" aria-label="Tài khoản ${esc(s.email)} — ${SYNC_TEXT[s.state] || ""}">${esc(name.slice(0, 2))}<span class="sync-dot s-${s.state}"></span></button>`;
  }

  function openAccountMenu(anchor) {
    const s = Sync.info();
    const head = `<b>${esc(s.email || "")}</b><span>${SYNC_TEXT[s.state] || ""}${s.pending ? ` · ${s.pending} mục chờ` : ""}</span>`;
    PopMenu.open(anchor, [
      { act: "sync", icon: "refresh", label: "Đồng bộ ngay" },
      { act: "logout", icon: "logout", label: "Đăng xuất", danger: true }
    ], async act => {
      if (act === "sync") { await Sync.syncNow(); toast(Sync.info().state === "synced" ? "Đã đồng bộ" : SYNC_TEXT[Sync.info().state]); return; }
      const pending = Sync.hasPending();
      const ok = await confirmDialog({
        title: "Đăng xuất?",
        body: pending
          ? "Còn dữ liệu <b>chưa kịp lên mạng</b> (có thể do đang mất mạng). Đăng xuất bây giờ sẽ mất phần đó. Nên đợi có mạng rồi bấm “Đồng bộ ngay” trước."
          : "Dữ liệu vẫn nằm trong tài khoản. Trên máy này, dữ liệu sẽ được xoá để người khác dùng máy không xem được.",
        okText: "Đăng xuất", danger: pending
      });
      if (!ok) return;
      await Sync.signOut();
      location.hash = "#/";
      location.reload();
    }, head);
  }

  const AUTH_ERR = {
    "auth/invalid-email": "Email không hợp lệ.",
    "auth/missing-email": "Nhập email trước đã.",
    "auth/missing-password": "Nhập mật khẩu.",
    "auth/user-not-found": "Email hoặc mật khẩu không đúng.",
    "auth/wrong-password": "Email hoặc mật khẩu không đúng.",
    "auth/invalid-credential": "Email hoặc mật khẩu không đúng.",
    "auth/invalid-login-credentials": "Email hoặc mật khẩu không đúng.",
    "auth/email-already-in-use": "Email này đã có tài khoản — chuyển sang “Đăng nhập” nhé.",
    "auth/weak-password": "Mật khẩu cần ít nhất 6 ký tự.",
    "auth/network-request-failed": "Không kết nối được — kiểm tra mạng rồi thử lại.",
    "auth/too-many-requests": "Thử quá nhiều lần — đợi vài phút rồi thử lại."
  };
  const authMessage = e => AUTH_ERR[e && e.code] || (e && /tải được/.test(e.message) ? "Không tải được hệ thống đăng nhập — kiểm tra mạng rồi thử lại." : "Có lỗi, thử lại sau nhé.");

  function openLogin(mode) {
    if (!window.Sync) return toast("Chưa tải được phần đăng nhập");
    const wrap = document.createElement("div");
    wrap.className = "dlg-overlay";
    let email = "";
    const close = () => { document.removeEventListener("keydown", onKey, true); wrap.remove(); };
    const onKey = e => { if (e.key === "Escape") { e.stopPropagation(); close(); } };
    function render() {
      const up = mode === "up";
      wrap.innerHTML = `
        <form class="dlg login" novalidate>
          <div class="login-tabs">
            <button type="button" data-mode="in" class="${up ? "" : "on"}">Đăng nhập</button>
            <button type="button" data-mode="up" class="${up ? "on" : ""}">Tạo tài khoản</button>
          </div>
          <p class="hint">${up ? "Tạo tài khoản để học tiếp trên mọi máy. Dữ liệu đang có trên máy này sẽ được đưa lên tài khoản."
            : "Đăng nhập để đồng bộ điểm, tiến độ và các cụm của bạn giữa máy tính và điện thoại."}</p>
          <label class="field"><span>Email</span><input type="email" name="email" autocomplete="email" inputmode="email" value="${esc(email)}"></label>
          <label class="field"><span>Mật khẩu${up ? " (ít nhất 6 ký tự)" : ""}</span><input type="password" name="pw" autocomplete="${up ? "new-password" : "current-password"}"></label>
          ${up ? '<label class="field"><span>Nhập lại mật khẩu</span><input type="password" name="pw2" autocomplete="new-password"></label>'
            : '<button type="button" class="link forgot" data-reset>Quên mật khẩu?</button>'}
          <div class="login-msg" hidden></div>
          <div class="dlg-actions">
            <button type="button" class="btn" data-cancel>Huỷ</button>
            <button type="submit" class="btn primary">${up ? "Tạo tài khoản" : "Đăng nhập"}</button>
          </div>
        </form>`;
      (email ? wrap.querySelector('[name="pw"]') : wrap.querySelector('[name="email"]')).focus();
    }
    const msg = (text, ok) => { const m = wrap.querySelector(".login-msg"); m.className = "login-msg " + (ok ? "ok" : "err"); m.textContent = text; m.hidden = false; };
    wrap.addEventListener("input", e => { if (e.target.name === "email") email = e.target.value.trim(); });
    wrap.addEventListener("click", async e => {
      if (e.target === wrap || e.target.closest("[data-cancel]")) return close();
      const tab = e.target.closest("[data-mode]");
      if (tab && tab.dataset.mode !== mode) { mode = tab.dataset.mode; return render(); }
      if (e.target.closest("[data-reset]")) {
        if (!email) return msg("Nhập email ở trên rồi bấm “Quên mật khẩu?” lần nữa.");
        try { await Sync.resetPassword(email); msg(`Đã gửi email đặt lại mật khẩu tới ${email}. Mở email và làm theo hướng dẫn.`, true); }
        catch (err) { msg(authMessage(err)); }
      }
    });
    wrap.addEventListener("submit", async e => {
      e.preventDefault();
      const f = e.target, pw = f.pw.value;
      email = f.email.value.trim();
      if (!email || !pw) return msg("Nhập đủ email và mật khẩu.");
      if (mode === "up" && pw !== f.pw2.value) return msg("Hai lần nhập mật khẩu chưa khớp.");
      const btn = f.querySelector('[type="submit"]');
      btn.disabled = true;
      btn.textContent = mode === "up" ? "Đang tạo…" : "Đang đăng nhập…";
      try {
        if (mode === "up") await Sync.signUp(email, pw); else await Sync.signIn(email, pw);
        close();
        toast(mode === "up" ? "Đã tạo tài khoản — đang đưa dữ liệu lên…" : "Đã đăng nhập — đang đồng bộ…");
        if (!location.hash || location.hash === "#/") renderHome();
      } catch (err) {
        msg(authMessage(err));
        if (/password|credential/.test(err && err.code)) { f.pw.focus(); f.pw.select(); }
        btn.disabled = false;
        btn.textContent = mode === "up" ? "Tạo tài khoản" : "Đăng nhập";
      }
    });
    document.addEventListener("keydown", onKey, true);
    document.body.appendChild(wrap);
    render();
  }

  if (window.Sync) {
    // Dữ liệu mới từ máy khác → vẽ lại (trừ khi đang gõ, đang nghe hay đang sửa cụm: để lần chuyển trang sau)
    Sync.on("change", () => {
      applyEquiv();
      loadChunks();
      const a = document.activeElement;
      const typing = a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.value;
      const busy = typing || pauseActivePlayer || quickBusy || /^#\/(them|c\/[^/]+\/sua)/.test(location.hash);
      if (!busy) route();
      toast("Đã cập nhật dữ liệu từ tài khoản");
    });
    Sync.on("state", () => { const slot = document.getElementById("acct-slot"); if (slot) slot.innerHTML = acctHtml(); });
  }

  route();

  // Giọng AI: máy tính tạo giọng chạy nền cho mọi câu; điện thoại tải về từ tài khoản
  if (window.Tts) {
    Tts.setGenerate(store.get("tts-gen", Tts.genDefault));
    let told = false;
    Tts.on(st => {
      if (told || !st.genHere || st.engine !== "loading" || !st.firstLoad) return;
      told = true;
      toast(`Đang tải giọng đọc AI lần đầu (~${st.modelMB} MB) — trong lúc chờ, app đọc bằng giọng của máy`);
    });
    setTimeout(() => { ttsWantAll(); Tts.syncUp(); }, 2500);
    if (window.Sync) {
      Sync.on("change", () => setTimeout(ttsWantAll, 500)); // có cụm mới từ máy khác
      Sync.on("state", st => { if (st.loggedIn && st.state === "synced") Tts.syncUp(); });
    }
  }
})();
