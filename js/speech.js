/*
 * Đọc tiếng Anh:
 *  - Giọng AI Kokoro (voiceURI "kokoro:<giọng>"): phát file MP3 do js/tts.js chuẩn bị. Câu chưa có → giọng của máy.
 *  - Giọng của máy (voiceURI "sys:<uri>" hoặc ""): Web Speech API có sẵn trong trình duyệt.
 * speak() trả về Promise với thời lượng đọc thực tế (ms) → dùng để tính khoảng nghỉ.
 */
(function (root) {
  "use strict";
  const synth = root.speechSynthesis;
  // Các giọng "hiệu ứng" của macOS — không hợp để luyện nghe
  const NOVELTY = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Kathy|Ralph|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i;
  const PREFERRED = ["Ava", "Zoe", "Evan", "Nathan", "Microsoft Ava", "Microsoft Andrew", "Microsoft Emma", "Microsoft Aria", "Microsoft Jenny", "Samantha", "Google US English", "Allison", "Alex", "Daniel", "Google UK English Female", "Karen"];

  let voices = [];
  const listeners = [];
  let current = null; // giữ tham chiếu để Chrome không thu gom utterance giữa chừng

  function loadVoices() {
    if (!synth) return;
    voices = synth.getVoices()
      .filter(v => /^en[-_]/i.test(v.lang) && !NOVELTY.test(v.name))
      .sort((a, b) => rank(a) - rank(b));
    listeners.forEach(fn => fn(voices));
  }
  // Ưu tiên giọng chất lượng cao (Premium / Enhanced của Apple, Natural của Microsoft)
  function rank(v) {
    const i = PREFERRED.findIndex(p => v.name.startsWith(p));
    const id = v.name + " " + v.voiceURI;
    const q = /premium|natural/i.test(id) ? -40 : /enhanced/i.test(id) ? -30 : 0;
    return q + (i === -1 ? 50 : i) + (/en[-_]US/i.test(v.lang) ? 0 : 20);
  }
  if (synth) {
    loadVoices();
    synth.addEventListener ? synth.addEventListener("voiceschanged", loadVoices) : (synth.onvoiceschanged = loadVoices);
  }

  function estimateMs(text, rate) {
    const words = String(text).trim().split(/\s+/).length;
    return (words * 380) / (rate || 1) + 300;
  }

  // ---------- Giọng của máy ----------
  function speakSystem(text, opts = {}) {
    return new Promise(resolve => {
      const rate = opts.rate || 1;
      const estimate = estimateMs(text, rate);
      if (!synth) return setTimeout(() => resolve(estimate), estimate);

      const u = new SpeechSynthesisUtterance(text);
      const voice = voices.find(v => v.voiceURI === opts.voiceURI) || voices[0];
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = "en-US";
      u.rate = rate;

      let started = 0, done = false, idleTicks = 0;
      const finish = (reliable = true) => {
        if (done) return;
        done = true;
        clearTimeout(guard); clearInterval(poll);
        const measured = started ? performance.now() - started : 0;
        resolve(reliable && measured > 300 ? measured : estimate);
      };
      u.onstart = () => { started = performance.now(); };
      u.onend = () => finish();
      u.onerror = () => finish();
      // Đôi khi trình duyệt không bắn onend (nhất là câu đầu tiên) → tự kiểm tra trạng thái
      const poll = setInterval(() => {
        if (!started) return;
        idleTicks = synth.speaking || synth.pending ? 0 : idleTicks + 1;
        if (idleTicks >= 2) finish();
      }, 120);
      const guard = setTimeout(() => finish(false), estimate * 2.5 + 2500);

      current = u;
      synth.speak(u);
      if (synth.paused) synth.resume();
    });
  }

  // ---------- Phát file âm thanh (giọng AI) ----------
  const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
  let audio = null, unlocked = false, stopClip = null;
  const player = () => audio || (audio = new Audio());
  // iPhone chỉ cho phát âm thanh sau một lần chạm → "mở khoá" trình phát ở lần chạm / bấm phím đầu tiên
  function unlock() {
    const a = player();
    if (unlocked || !a.paused) return;
    unlocked = true;
    a.src = SILENCE;
    const p = a.play();
    if (p) p.catch(err => { if (err && err.name === "NotAllowedError") unlocked = false; });
  }
  ["pointerdown", "keydown", "touchend"].forEach(ev => document.addEventListener(ev, unlock, { capture: true, passive: true }));

  // clip = { url, d (ms) } · text: để đọc bằng giọng máy nếu không phát được file
  function playClip(clip, rate = 1, text) {
    return new Promise(resolve => {
      if (stopClip) stopClip();
      const a = player();
      const dur = clip.d / rate;
      let done = false, guard = 0;
      const finish = v => {
        if (done) return;
        done = true;
        clearTimeout(guard);
        a.onended = a.onerror = null;
        if (stopClip === stop) stopClip = null;
        resolve(v);
      };
      const stop = () => { a.pause(); finish(0); };
      const fallback = () => finish(text != null ? speakSystem(text, { rate }) : dur);
      stopClip = stop;
      unlocked = true;
      a.onended = () => finish(dur);
      a.onerror = fallback;
      a.src = clip.url;
      a.defaultPlaybackRate = rate;
      a.playbackRate = rate;
      a.preservesPitch = true;
      guard = setTimeout(() => finish(dur), dur + 4000);
      const p = a.play();
      if (p) p.catch(err => {
        if (err && err.name === "AbortError") return finish(0); // bị câu khác chen ngang
        fallback();
      });
    });
  }

  // ---------- Chung ----------
  let token = 0; // tăng mỗi lần cancel() → câu đang chờ tải / tạo giọng sẽ không đọc nữa
  function speak(text, opts = {}) {
    const rate = opts.rate || 1, v = opts.voiceURI || "";
    if (v.startsWith("kokoro:") && root.Tts) {
      const my = token;
      return root.Tts.clip(text, v.slice(7)).catch(() => null).then(clip => {
        if (my !== token) return 0;
        return clip ? playClip(clip, rate, text) : speakSystem(text, { rate });
      });
    }
    return speakSystem(text, { rate, voiceURI: v.replace(/^sys:/, "") });
  }

  function cancel() {
    token++;
    if (stopClip) stopClip();
    if (synth) synth.cancel();
    current = null;
  }

  root.Speech = {
    supported: !!synth || typeof Audio !== "undefined",
    speak, cancel, estimateMs, playClip,
    getVoices: () => voices,
    onVoices(fn) { listeners.push(fn); if (voices.length) fn(voices); }
  };
})(window);
