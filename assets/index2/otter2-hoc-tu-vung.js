/* ============================================================
   HỌC TỪ VỰNG — bản XuCup cho thichtiengtrung.io.vn
   Anh Huy giao (2026-11-25): mang NGUYÊN KHU HỌC TỪ của XuCup
   (Tra từ vựng HSK) sang thichtiengtrung, đặt tên mục "Học từ vựng":
   Danh sách · Flashcard · Trắc nghiệm · Thi thử · Từ cần ôn,
   giọng đọc Gemini + giọng máy, Đọc cả danh sách / Từ số này,
   Màu tô, Đọc cả nghĩa, Giản/Phồn, Hán–Việt bật/tắt, tìm kiếm.

   Nguyên tắc an toàn (luật của Cá):
   - Đọc kho gốc OTTER2_HSK_ALL_DATA (11.000 từ, đã gồm Hán-Việt
     trường `v` sau đợt hợp nhất f6358a1) — KHÔNG bám window.words.
   - KHÔNG đụng bất kỳ khoá localStorage tiến độ nào của site;
     sao ★ + từ sai trắc nghiệm lưu ở khoá RIÊNG ttc_hoc_tu_vung_v1.
   - Thi thử = nhảy sang Khu thi có sẵn của site (không làm trùng).
   - Khoá Premium (anh Huy chốt 2026-11-25): HSK 1–2 free, HSK 3–9
     khoá bằng chính cổng window.checkPremiumAccess/hasPremiumAccess
     của web (chip gắn 🔒) — như luật chung của thichtiengtrung.
   ============================================================ */
(function () {
  "use strict";

  var STORE_KEY = "ttc_hoc_tu_vung_v1";
  var BLUE = "#1b7fe0", NAVY = "#16283F", ORANGE = "#F97316", RED = "#d92d20";

  /* ---------------- tiện ích ---------------- */
  function $(sel, root) { try { return (root || document).querySelector(sel); } catch (e) { return null; } }
  function byId(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d");
  }
  function lsGet(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------------- kho từ (đọc thẳng kho gốc) ---------------- */
  var _packs = {}; /* level -> [words] theo đúng thứ tự kho gốc */
  function bankWords() {
    var d = window.OTTER2_HSK_ALL_DATA;
    return d && Array.isArray(d.words) ? d.words : [];
  }
  function packFor(level) {
    if (_packs[level]) return _packs[level];
    var out = bankWords().filter(function (w) {
      return Number(w.hsk) === Number(level) && w.h && w.m;
    });
    _packs[level] = out;
    return out;
  }
  function levelCount(level) { return packFor(level).length; }
  function wordKey(w) { return String(w.entry_id || w.lemma_id || (w.h + "|" + w.p)); }
  var _byKey = null;
  function wordByKey(key) {
    if (!_byKey) {
      _byKey = {};
      bankWords().forEach(function (w) { _byKey[wordKey(w)] = w; });
    }
    return _byKey[key] || null;
  }

  /* ---------------- kho riêng: sao ★ + từ sai ---------------- */
  var store = lsGet(STORE_KEY) || { stars: [], missed: [] };
  if (!Array.isArray(store.stars)) store.stars = [];
  if (!Array.isArray(store.missed)) store.missed = [];
  function saveStore() { lsSet(STORE_KEY, store); }
  function isStar(w) { return store.stars.indexOf(wordKey(w)) >= 0; }
  function toggleStar(w) {
    var k = wordKey(w), i = store.stars.indexOf(k);
    if (i >= 0) store.stars.splice(i, 1); else store.stars.push(k);
    saveStore();
    return i < 0;
  }
  function addMissed(w) {
    var k = wordKey(w);
    if (store.missed.indexOf(k) < 0) { store.missed.push(k); saveStore(); }
  }
  function reviewWords() {
    var seen = {}, out = [];
    store.stars.concat(store.missed).forEach(function (k) {
      if (seen[k]) return; seen[k] = 1;
      var w = wordByKey(k); if (w) out.push(w);
    });
    return out;
  }
  function reviewCount() { return reviewWords().length; }

  /* ---------------- trạng thái ---------------- */
  var S = {
    open: false, level: 1, mode: "list", query: "",
    hvOn: true, trad: false,
    voice: "s:gctts", speed: "1", readMeaning: false, hl: "#ffe066", gapSec: 0,
    fcIndex: 0, fcFlip: false,
    playing: false, paused: false, playToken: 0,
    access: null /* null = chưa rõ, true = có Premium/Free Trial, false = Free */
  };

  /* Tuỳ chọn nghe (giọng đọc / tốc độ / đọc cả nghĩa) LƯU RIÊNG bằng khoá
     của module để đổi giọng là NHỚ luôn qua các lần mở trang — trước đây S
     chỉ nằm trong RAM, mỗi lần tải lại trang giọng quay về mặc định
     "s:gctts" nên học viên tưởng "đổi giọng không ăn". Khoá này KHÔNG
     phải khoá tiến độ học, không đụng khoá nào khác của site. */
  var SETTINGS_KEY = "ttc_htv_settings_v1";
  (function loadSettings() {
    var st = lsGet(SETTINGS_KEY);
    if (!st) return;
    if (typeof st.voice === "string" && st.voice) S.voice = st.voice;
    if (typeof st.speed === "string" && st.speed) S.speed = st.speed;
    if (typeof st.readMeaning === "boolean") S.readMeaning = st.readMeaning;
    if (typeof st.gapSec === "number" && st.gapSec >= 0 && st.gapSec <= 20) S.gapSec = Math.round(st.gapSec);
  })();
  function saveSettings() {
    lsSet(SETTINGS_KEY, { voice: S.voice, speed: S.speed, readMeaning: S.readMeaning, gapSec: S.gapSec });
  }

  /* ---- cổng Premium theo luật chung của web: HSK 1–2 free, HSK 3–9 Premium ----
     Dùng đúng cổng sẵn có window.checkPremiumAccess / window.hasPremiumAccess
     (otter2-premium-gate.js) — cùng luồng đăng nhập/đăng ký như Lộ trình. */
  function refreshAccess() {
    if (typeof window.hasPremiumAccess === "function") {
      return Promise.resolve(window.hasPremiumAccess()).then(function (ok) {
        S.access = !!ok; return S.access;
      }).catch(function () { S.access = false; return false; });
    }
    return Promise.resolve(S.access);
  }
  function levelLocked(lv) { return Number(lv) >= 3 && S.access !== true; }
  var GEMINI_VOICES = [
    { n: "Kore", g: "Nữ" }, { n: "Zephyr", g: "Nữ" }, { n: "Aoede", g: "Nữ" },
    { n: "Leda", g: "Nữ" }, { n: "Sulafat", g: "Nữ" },
    { n: "Puck", g: "Nam" }, { n: "Charon", g: "Nam" }, { n: "Fenrir", g: "Nam" },
    { n: "Orus", g: "Nam" }, { n: "Alnilam", g: "Nam" }
  ];

  /* ---------------- hiển thị chữ Hán (Giản/Phồn chỉ đổi hiển thị) ---------------- */
  function dispH(text) {
    var s = String(text || "");
    if (!s) return s;
    try {
      if (S.trad && typeof window.__ttcTraditionalHanzi === "function") return window.__ttcTraditionalHanzi(s);
      if (!S.trad && typeof window.__ttcSimplifyHanzi === "function" && pageIsTrad()) return window.__ttcSimplifyHanzi(s);
    } catch (e) {}
    return s;
  }
  function pageIsTrad() {
    var b = byId("ttcScriptSwitch");
    return !!(b && b.dataset && b.dataset.scriptMode === "traditional");
  }

  /* ---------------- giọng đọc ---------------- */
  var _ttsCache = {}; /* voice|lang|text -> objectURL */
  var _geminiBrokenUntil = 0; /* cooldown giọng Gemini: trạm lỗi thì nghỉ tới mốc này rồi tự thử lại (không khoá cả buổi) */
  function deviceVoices() {
    try { return window.speechSynthesis ? window.speechSynthesis.getVoices() || [] : []; }
    catch (e) { return []; }
  }
  function pickDeviceVoice(langPrefix) {
    var vs = deviceVoices(), i;
    for (i = 0; i < vs.length; i++) if (vs[i].lang && vs[i].lang.toLowerCase().indexOf(langPrefix) === 0) return vs[i];
    for (i = 0; i < vs.length; i++) if (vs[i].lang && vs[i].lang.toLowerCase().indexOf(langPrefix.split("-")[0]) === 0) return vs[i];
    return null;
  }
  function speedRate() {
    var v = parseFloat(S.speed);
    if (!isNaN(v) && v > 0) return v;
    return S.speed === "slow" ? 0.5 : (S.speed === "fast" ? 1.5 : 1);
  }
  /* Dòng trạng thái nhỏ dưới ô chọn giọng: cho học viên BIẾT đang nghe
     giọng nào, và khi giọng đã chọn tạm thời không phát được phải đọc
     thay bằng giọng khác thì báo rõ — không fallback im lặng như trước. */
  function voiceStatus(msg) {
    var el = byId("htvVoiceStatus");
    if (el) el.textContent = msg || "";
  }
  function voiceLabel() {
    if (S.voice === "s:gctts") return "⚡ Đọc ngay · Giọng Google (dựng sẵn)";
    if (S.voice.indexOf("c:") === 0) {
      var gcNames = { A: "Nữ 1", B: "Nam 1", C: "Nữ 2", D: "Nam 2" };
      return "☁️ Google Cloud · " + (gcNames[S.voice.slice(2)] || S.voice.slice(2));
    }
    if (S.voice.indexOf("g:") === 0) return "⭐ " + S.voice.slice(2) + " · Gemini AI";
    if (S.voice.indexOf("d:") === 0) return "🔊 Giọng máy đã chọn";
    return S.voice;
  }
  function speakDevice(text, lang) {
    return new Promise(function (resolve) {
      if (!window.speechSynthesis || !text) { resolve(false); return; }
      try {
        var u = new SpeechSynthesisUtterance(String(text));
        u.lang = lang === "vi" ? "vi-VN" : "zh-CN";
        var v = null;
        if (lang !== "vi" && S.voice.indexOf("d:") === 0) {
          var uri = S.voice.slice(2), vs = deviceVoices();
          for (var vi = 0; vi < vs.length; vi++) if (vs[vi].voiceURI === uri) { v = vs[vi]; break; }
          if (!v) voiceStatus("⚠️ Chưa thấy giọng máy đã chọn trên thiết bị này — đang dùng giọng máy mặc định.");
        }
        if (!v) v = pickDeviceVoice(u.lang);
        if (v) u.voice = v;
        u.rate = speedRate();
        var done = false;
        var finish = function (ok) { if (!done) { done = true; resolve(ok); } };
        u.onend = function () { finish(true); };
        u.onerror = function () { finish(false); };
        setTimeout(function () { finish(true); }, Math.max(2500, text.length * 450));
        window.speechSynthesis.speak(u);
      } catch (e) { resolve(false); }
    });
  }
  var _audio = null;
  /* File tiếng DỰNG SẴN trên R2 (bucket tts-tu-vung): hai namespace —
     sha256("Zephyr|<lang>|<text>") + ".mp3" (Gemini Zephyr, đợt 1) và
     sha256("gctts|<lang>|<text>") + ".mp3" (Google Cloud TTS giọng
     Wavenet, đợt 2) — khớp pipeline ~/workspace/tts_prerender. Từ nào
     đã dựng sẵn thì bấm đọc là phát ngay, khỏi chờ trạm sinh tiếng. */
  var TTS_STATIC_BASE = "https://pub-9bc2d79b05424d0eb0fce279b7c78122.r2.dev";
  var _ttsStaticMiss = {}; /* key -> true: file tĩnh chưa có, khỏi thử lại trong buổi */
  function sha256Hex(str) {
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(str)).then(function (buf) {
      var b = new Uint8Array(buf), s = "";
      for (var i = 0; i < b.length; i++) s += ("0" + b[i].toString(16)).slice(-2);
      return s;
    });
  }
  function fetchTtsUrl(text, voiceName, lang) {
    var key = voiceName + "|" + lang + "|" + text;
    if (_ttsCache[key]) return Promise.resolve(_ttsCache[key]);
    if (voiceName === "Zephyr" && !_ttsStaticMiss[key] &&
        window.crypto && crypto.subtle && window.TextEncoder) {
      return sha256Hex(key).then(function (hex) {
        return probeStaticUrl(TTS_STATIC_BASE + "/" + hex + ".mp3", key);
      }).catch(function () {
        _ttsStaticMiss[key] = true;
        return fetchTtsViaStation(text, voiceName, lang, key);
      });
    }
    return fetchTtsViaStation(text, voiceName, lang, key);
  }
  /* Thử file tĩnh bằng chính phần tử Audio: phát media chéo origin
     KHÔNG cần CORS (giống cách web phát video truyện từ R2), trong
     khi fetch() bị chặn vì r2.dev không trả header
     Access-Control-Allow-Origin (đã kiểm chứng 2026-12-06). Tải được
     dữ liệu đầu tiên = file có thật -> ghi _ttsCache bằng URL tĩnh
     luôn (phát lại từ HTTP cache của trình duyệt); lỗi hoặc quá 5
     giây = chưa dựng -> reject để rơi xuống trạm. */
  function probeStaticUrl(url, key) {
    return new Promise(function (resolve, reject) {
      var a = new Audio();
      var done = false;
      var timer = setTimeout(function () { finish(false); }, 5000);
      function finish(ok) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        a.onloadeddata = null;
        a.onerror = null;
        try { a.removeAttribute("src"); a.load(); } catch (e) {}
        if (ok) { _ttsCache[key] = url; resolve(url); }
        else reject(new Error("static miss"));
      }
      a.onloadeddata = function () { finish(true); };
      a.onerror = function () { finish(false); };
      a.preload = "auto";
      a.src = url;
    });
  }
  /* Tải âm thanh TTS về objectURL và ghi _ttsCache. Có timeout 7 giây
     phía client (AbortController): trạm đơ thì tự ngắt, không treo cả
     buổi. Dùng chung cho phát tiếng lẫn nạp trước (prefetchWord). */
  /* Cache âm thanh bền qua các phiên (2026-12-15, rà soát hạn mức đợt 2):
     _ttsCache trong bộ nhớ mất khi tải lại trang nên mỗi phiên học lại
     gọi trạm /api/tts cho cùng một từ (mỗi lượt = 1 invocation Pages
     Function tính vào hạn mức Workers). Cache Storage giữ blob theo
     key provider|voice|lang|text ngay trên máy học viên: từ đã từng
     nghe ở phiên trước phát ngay, 0 lượt gọi. Lỗi cache -> bỏ qua lặng. */
  var TTS_CACHE_NAME = "ttc-tts-audio-v1";
  function ttsStoreKey(key) {
    return "https://tts-cache.local/" + encodeURIComponent(key);
  }
  function ttsStoreGet(key) {
    if (!window.caches) return Promise.resolve(null);
    return caches.open(TTS_CACHE_NAME).then(function (c) {
      return c.match(ttsStoreKey(key));
    }).then(function (res) {
      if (!res || !res.ok) return null;
      return res.blob();
    }).catch(function () { return null; });
  }
  function ttsStorePut(key, blob) {
    if (!window.caches || !blob) return;
    try {
      caches.open(TTS_CACHE_NAME).then(function (c) {
        return c.put(ttsStoreKey(key), new Response(blob, {
          headers: { "Content-Type": blob.type || "audio/mpeg" }
        }));
      }).catch(function () {});
    } catch (e) {}
  }
  function fetchTtsViaStation(text, voiceName, lang, key, provider) {
    if (_ttsCache[key]) return Promise.resolve(_ttsCache[key]);
    return ttsStoreGet(key).then(function (blob) {
      if (blob && blob.size) {
        var hitUrl = URL.createObjectURL(blob);
        _ttsCache[key] = hitUrl;
        return hitUrl;
      }
      return fetchTtsViaStationNetwork(text, voiceName, lang, key, provider);
    });
  }
  function fetchTtsViaStationNetwork(text, voiceName, lang, key, provider) {
    var ctrl = null, timer = null;
    try {
      ctrl = new AbortController();
      timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 7000);
    } catch (e) { ctrl = null; timer = null; }
    var payload = { text: String(text).slice(0, 300), voice: voiceName, lang: lang };
    if (provider) payload.provider = provider;
    var opts = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    };
    if (ctrl) opts.signal = ctrl.signal;
    return fetch("/api/tts", opts).then(function (r) {
      if (timer) { clearTimeout(timer); timer = null; }
      if (!r.ok) throw new Error("tts " + r.status);
      return r.blob();
    }).then(function (blob) {
      var url = URL.createObjectURL(blob);
      _ttsCache[key] = url;
      ttsStorePut(key, blob);
      return url;
    }).catch(function (err) {
      if (timer) { clearTimeout(timer); timer = null; }
      throw err;
    });
  }
  function playTtsUrl(url) {
    return new Promise(function (resolve) {
      try {
        if (_audio) { try { _audio.pause(); } catch (e) {} }
        _audio = new Audio(url);
        _audio.playbackRate = speedRate();
        _audio.onended = function () { resolve(true); };
        _audio.onerror = function () { resolve(false); };
        var p = _audio.play();
        if (p && p.catch) p.catch(function () { resolve(false); });
      } catch (e) { resolve(false); }
    });
  }
  function speakGemini(text, voiceName, lang) {
    return fetchTtsUrl(text, voiceName, lang).then(function (url) {
      return playTtsUrl(url);
    }).catch(function () { return false; });
  }
  /* Giọng Google Cloud (c:<chữ cái A-D>): dàn Wavenet THẬT qua trạm
     /api/tts provider "gctts" (anh Huy duyệt 2026-12-07) — nhiều
     giọng nam/nữ khác hẳn nhau, không bị trần 10 lượt/ngày như
     Gemini. Tên giọng đầy đủ theo ngôn ngữ đang đọc: zh ->
     cmn-CN-Wavenet-X, vi -> vi-VN-Wavenet-X. Cache key mang cả
     provider + tên giọng đầy đủ nên không lẫn với các họ giọng khác. */
  function gcloudVoiceName(letter, lang) {
    return (lang === "vi" ? "vi-VN-Wavenet-" : "cmn-CN-Wavenet-") + letter;
  }
  function gcloudKey(letter, lang, text) {
    return "gctts:" + gcloudVoiceName(letter, lang) + "|" + lang + "|" + text;
  }
  function speakGcloud(text, letter, lang) {
    return fetchTtsViaStation(text, gcloudVoiceName(letter, lang), lang, gcloudKey(letter, lang, text), "gctts").then(function (url) {
      return playTtsUrl(url);
    }).catch(function () { return false; });
  }
  /* Giọng "Đọc ngay" (s:gctts): thử file tĩnh Google Cloud TTS dựng
     sẵn (key "gctts|<lang>|<text>") trước; chưa có file -> rơi xuống
     trạm /api/tts với voice Zephyr như cũ; trạm lỗi -> giọng máy. */
  function fetchGcttsUrl(text, lang) {
    var key = "gctts|" + lang + "|" + text;
    if (_ttsCache[key]) return Promise.resolve(_ttsCache[key]);
    if (_ttsStaticMiss[key] || !(window.crypto && crypto.subtle && window.TextEncoder)) {
      return Promise.reject(new Error("static unavailable"));
    }
    return sha256Hex(key).then(function (hex) {
      return probeStaticUrl(TTS_STATIC_BASE + "/" + hex + ".mp3", key);
    }).catch(function () {
      _ttsStaticMiss[key] = true;
      throw new Error("static miss");
    });
  }
  function speakStatic(text, lang) {
    return fetchGcttsUrl(text, lang).then(function (url) {
      return playTtsUrl(url);
    }).catch(function () {
      if (Date.now() > _geminiBrokenUntil) {
        return speakGemini(text, "Zephyr", lang).then(function (ok) {
          if (ok) return true;
          _geminiBrokenUntil = Date.now() + 60000;
          voiceStatus("⚠️ Giọng mạng tạm thời không phát được — đang đọc bằng giọng máy.");
          return speakDevice(text, lang);
        });
      }
      voiceStatus("⚠️ Giọng mạng đang nghỉ ít phút — đang đọc bằng giọng máy.");
      return speakDevice(text, lang);
    });
  }
  function speak(text, lang) {
    text = String(text || "").trim();
    if (!text) return Promise.resolve(false);
    if (S.voice === "s:gctts") {
      return speakStatic(text, lang);
    }
    if (S.voice.indexOf("c:") === 0) {
      return speakGcloud(text, S.voice.slice(2), lang).then(function (ok) {
        if (ok) return true;
        voiceStatus("⚠️ Giọng Google Cloud tạm lỗi — đang đọc thay bằng giọng máy.");
        return speakDevice(text, lang);
      });
    }
    if (S.voice.indexOf("g:") === 0 && Date.now() > _geminiBrokenUntil) {
      return speakGemini(text, S.voice.slice(2), lang).then(function (ok) {
        if (ok) return true;
        /* Trạm lỗi: chỉ nghỉ 60 giây rồi tự thử lại giọng mạng, thay
           cho khoá vĩnh viễn cả buổi học như trước. */
        _geminiBrokenUntil = Date.now() + 60000;
        voiceStatus("⚠️ Giọng " + S.voice.slice(2) + " tạm thời không phát được — đang đọc bằng giọng máy.");
        return speakDevice(text, lang);
      });
    }
    return speakDevice(text, lang);
  }
  function speakWord(w) {
    var chain = speak(w.h, "zh");
    if (S.readMeaning && w.m) {
      chain = chain.then(function () { return speak(w.m, "vi"); });
    }
    return chain;
  }
  /* Nạp trước âm thanh của từ sắp đọc (chỉ khi đang dùng giọng Gemini
     và không trong cooldown) để vòng đọc danh sách khỏi phải chờ tải
     3-6 giây giữa các từ. Lỗi thì nuốt lặng, không phát tiếng. */
  function prefetchWord(w) {
    if (!w) return;
    if (S.voice === "s:gctts") {
      /* Giọng Đọc ngay: nạp trước file tĩnh của từ kế tiếp để vòng
         đọc danh sách phát ngay không chờ tải. */
      if (w.h) fetchGcttsUrl(w.h, "zh").catch(function () {});
      if (S.readMeaning && w.m) fetchGcttsUrl(w.m, "vi").catch(function () {});
      return;
    }
    if (S.voice.indexOf("c:") === 0) {
      /* Giọng Google Cloud: nạp trước qua trạm để vòng đọc danh sách
         khỏi chờ tải giữa các từ. Lỗi thì nuốt lặng. */
      var cl = S.voice.slice(2);
      if (w.h) fetchTtsViaStation(w.h, gcloudVoiceName(cl, "zh"), "zh", gcloudKey(cl, "zh", w.h), "gctts").catch(function () {});
      if (S.readMeaning && w.m) fetchTtsViaStation(w.m, gcloudVoiceName(cl, "vi"), "vi", gcloudKey(cl, "vi", w.m), "gctts").catch(function () {});
      return;
    }
    if (S.voice.indexOf("g:") !== 0) return;
    if (Date.now() <= _geminiBrokenUntil) return;
    var vn = S.voice.slice(2);
    if (w.h) fetchTtsUrl(w.h, vn, "zh").catch(function () {});
    if (S.readMeaning && w.m) fetchTtsUrl(w.m, vn, "vi").catch(function () {});
  }
  function stopSpeak() {
    S.playToken++;
    S.playing = false;
    S.paused = false;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    if (_audio) { try { _audio.pause(); } catch (e) {} _audio = null; }
    paintPlayButtons();
  }
  /* Nghe thử giọng (anh Huy yêu cầu 2026-12-07 "Anh cần nghe thử được
     luôn!"): phát câu mẫu bằng ĐÚNG giọng đang chọn, qua đúng chuỗi
     speak() của module (file dựng sẵn -> trạm -> giọng máy). Dùng chung
     cho nút "🔊 Nghe thử" và cho sự kiện đổi giọng (đổi là nghe luôn). */
  var PREVIEW_ZH = "你好，我们一起学中文吧！";
  var PREVIEW_VI = "Xin chào, chúng ta cùng học tiếng Trung nhé!";
  function previewVoice() {
    stopSpeak();
    voiceStatus("🔊 Nghe thử · " + voiceLabel());
    var chain = speak(PREVIEW_ZH, "zh");
    if (S.readMeaning) {
      chain = chain.then(function () { return speak(PREVIEW_VI, "vi"); });
    }
    return chain;
  }

  /* ---------------- CSS ---------------- */
  var _styleDone = false;
  function ensureStyle() {
    if (_styleDone) return; _styleDone = true;
    var css = [
      ".htv-card{display:flex;align-items:center;gap:12px;background:linear-gradient(135deg,#16283F,#1b7fe0);color:#fff;border-radius:18px;padding:14px 16px;margin:12px 0;box-shadow:0 8px 22px rgba(22,40,63,.22)}",
      ".htv-card-ico{font-size:30px;line-height:1}",
      ".htv-card-main{flex:1;min-width:0}",
      ".htv-card-title{display:block;font-size:18px;font-weight:900}",
      ".htv-card-sub{display:block;font-size:12.5px;opacity:.88;margin-top:2px}",
      ".htv-card-btn{background:#fff;color:#16283F;border:0;border-radius:999px;padding:9px 14px;font-weight:800;font-size:13.5px;cursor:pointer;white-space:nowrap}",
      ".htv-overview-btn{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;box-sizing:border-box;background:#fff;border:1.5px solid #d8e0ec;color:" + NAVY + ";border-radius:14px;padding:13px 16px;font-size:15.5px;font-weight:800;cursor:pointer;margin:2px 0 10px}",
      ".htv-overview-btn .htv-ov-sub{font-size:12.5px;font-weight:600;color:#7a8799}",
      ".htv-overview-btn .htv-ov-chev{font-size:14px;color:" + BLUE + ";font-weight:900}",
      ".htv-typerow{margin:2px 0 12px}",
      ".htv-typerow-lab{font-size:15px;font-weight:800;color:" + NAVY + ";margin-bottom:8px}",
      ".htv-typerow-lab small{color:#7a8799;font-weight:600;font-size:12.5px}",
      ".htv-typerow-chips{display:flex;flex-wrap:wrap;gap:8px}",
      ".htv-sec{font-size:16.5px;font-weight:900;color:" + NAVY + ";margin:18px 0 10px}",
      ".htv-sec small{color:#7a8799;font-weight:600;font-size:13px}",
      ".htv-ov-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}",
      ".htv-ov-card{border:1.5px solid #d8e0ec;background:#f8fafd;border-radius:16px;padding:14px 8px;cursor:pointer;text-align:center}",
      ".htv-ov-lv{display:block;font-size:19px;font-weight:900;color:" + NAVY + "}",
      ".htv-ov-n{display:block;font-size:13px;color:#63738a;font-weight:700;margin-top:3px}",
      ".htv-hub-list{display:grid;gap:10px;margin-top:6px}",
      ".htv-hub-row{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;box-sizing:border-box;border:1.5px solid #d8e0ec;background:#f8fafd;border-radius:16px;padding:16px;cursor:pointer;text-align:left}",
      ".htv-hub-name{font-size:18px;font-weight:900;color:" + NAVY + "}",
      ".htv-hub-n{font-size:13.5px;color:#63738a;font-weight:700}",
      ".htv-hub-chev{font-size:18px;color:" + BLUE + ";font-weight:900}",
      ".htv-topbtn{position:fixed;right:14px;bottom:calc(20px + env(safe-area-inset-bottom, 0px));z-index:12070;background:" + NAVY + ";color:#fff;border:none;border-radius:999px;padding:11px 16px;font-size:14.5px;font-weight:800;box-shadow:0 8px 22px rgba(15,35,60,.35);cursor:pointer}",
      ".htv-fab-n{position:absolute;top:-8px;right:-10px;background:#0f2a4a;color:#fff;font-size:11px;font-weight:800;border-radius:999px;padding:2px 7px;box-shadow:0 3px 8px rgba(0,0,0,.3)}",
      "/* Thanh nổi DUY NHẤT kiểu XuCup (anh Huy chốt 2026-11-25): chỉ 1 nút đổi theo trạng thái — đang đọc hiện ⏹ Dừng (đỏ), dừng xong thay bằng ⏵ Nghe tiếp (xanh); nút ⏸ màu đen đã bỏ vì thừa */",
      ".htv-ttsbar{position:fixed;right:14px;bottom:calc(86px + env(safe-area-inset-bottom, 0px));z-index:12070;display:flex;gap:10px}",
      ".htv-ttsbar button{width:52px;height:52px;border-radius:50%;border:none;color:#fff;font-size:20px;box-shadow:0 8px 22px rgba(15,35,60,.4);cursor:pointer;display:flex;align-items:center;justify-content:center}",
      ".htv-ttsbar button:active{transform:scale(.95)}",
      ".htv-tts-stop{background:#e5484d}",
      ".htv-tts-resume{background:#22a55b;position:relative}",
      "/* QUAN TRỌNG: CSS display:flex/inline-flex ở trên thắng thuộc tính hidden mặc định — phải ép ẩn tường minh, nếu không nút 'đã ẩn' vẫn hiện trên màn hình (lỗi anh Huy bắt được 2026-11-25) */",
      ".htv-ttsbar[hidden],.htv-ttsbar button[hidden],#htvResume[hidden]{display:none!important}",
      "#ttcHtvOverlay,#ttcTypeOverlay,#ttcOvOverlay,#ttcTypeHubOverlay{position:fixed;inset:0;background:#eef1f6;z-index:12060;overflow-y:auto;-webkit-overflow-scrolling:touch}",
      ".htv-wrap{max-width:880px;margin:0 auto;padding:10px 10px calc(28px + env(safe-area-inset-bottom,0px))}",
      ".htv-panel{background:#fff;border:1px solid #e3e8f0;border-radius:20px;padding:16px 14px;box-shadow:0 4px 18px rgba(22,40,63,.06)}",
      ".htv-title{font-size:21px;font-weight:900;color:" + NAVY + ";margin:2px 0 10px}",
      ".htv-title small{font-weight:600;color:#7a8799;font-size:14px}",
      ".htv-back{display:inline-block;background:#fff;border:1px solid #d8e0ec;color:" + BLUE + ";border-radius:12px;padding:9px 14px;font-size:14.5px;font-weight:600;cursor:pointer;margin-bottom:12px}",
      ".htv-close{float:right;background:#f1f4f9;border:1px solid #d8e0ec;color:" + NAVY + ";border-radius:12px;padding:9px 13px;font-size:14.5px;font-weight:700;cursor:pointer}",
      ".htv-search{width:100%;box-sizing:border-box;border:1px solid #d8e0ec;border-radius:14px;padding:13px 14px;font-size:15.5px;background:#fbfcfe;color:" + NAVY + "}",
      ".htv-chips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 4px}",
      ".htv-chip{border:1px solid #d8e0ec;background:#f4f6fa;color:" + NAVY + ";border-radius:999px;padding:9px 15px;font-size:14.5px;font-weight:700;cursor:pointer}",
      ".htv-chip.on{background:" + BLUE + ";border-color:" + BLUE + ";color:#fff}",
      ".htv-modes{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:12px 0 4px}",
      ".htv-mode{border:1px solid #d8e0ec;background:#fff;color:" + BLUE + ";border-radius:14px;padding:12px 10px;font-size:15px;font-weight:700;cursor:pointer;text-align:center}",
      ".htv-mode small{color:#7a8799;font-weight:600}",
      ".htv-mode.on{background:" + BLUE + ";border-color:" + BLUE + ";color:#fff}",
      ".htv-mode.on small{color:#dcecfb}",
      ".htv-mode.wide{grid-column:1/-1;text-align:left;padding-left:14px}",
      ".htv-row{display:flex;align-items:center;gap:10px;margin-top:14px;flex-wrap:wrap}",
      ".htv-lab{font-size:15.5px;font-weight:800;color:" + NAVY + "}",
      ".htv-lab small{color:#7a8799;font-weight:600}",
      ".htv-sel{flex:1;min-width:170px;border:1px solid #d8e0ec;border-radius:12px;padding:11px 12px;font-size:15px;background:#fff;color:" + NAVY + "}",
      ".htv-playbtn{display:inline-flex;align-items:center;gap:7px;border:1px solid #d8e0ec;background:#fff;color:" + BLUE + ";border-radius:12px;padding:11px 15px;font-size:15px;font-weight:700;cursor:pointer}",
      ".htv-playbtn.stop{background:#fdeceb;border-color:#f3c1bc;color:" + RED + "}",
      ".htv-num{width:96px;border:1px solid #d8e0ec;border-radius:12px;padding:11px 12px;font-size:15px;color:#9aa7b8;background:#fbfcfe}",
      ".htv-color{width:52px;height:40px;border:1px solid #d8e0ec;border-radius:12px;padding:3px;background:#fff;cursor:pointer}",
      ".htv-check{display:flex;align-items:center;gap:10px;font-size:15.5px;font-weight:800;color:" + NAVY + ";margin-top:14px;cursor:pointer}",
      ".htv-check input{width:21px;height:21px;accent-color:" + BLUE + "}",
      ".htv-check small{color:#7a8799;font-weight:600}",
      ".htv-hvbtn{margin-top:14px;background:" + BLUE + ";color:#fff;border:0;border-radius:12px;padding:12px 18px;font-size:15.5px;font-weight:800;cursor:pointer}",
      ".htv-hvbtn.off{background:#eef1f6;color:#5b6a7d;border:1px solid #d8e0ec}",
      ".htv-count{color:#5b6a7d;font-size:15px;margin:16px 2px 4px}",
      "/* Nhảy tới từ trong màn Tổng quát (anh Huy báo 2026-12-07: lưới HSK 5 có 1600 thẻ mà không có cách tìm từ đang học) */",
      ".ov-jump-num{width:110px;color:" + NAVY + "}",
      ".otter2-hsk1-card.ov-flash{outline:3px solid " + BLUE + ";outline-offset:2px;box-shadow:0 0 0 7px rgba(27,127,224,.20),0 10px 22px rgba(15,23,42,.10)}",
      ".htv-wrow{display:flex;gap:10px;padding:13px 6px;border-bottom:1px solid #edf0f5;align-items:flex-start;border-radius:10px;cursor:pointer;content-visibility:auto;contain-intrinsic-size:auto 88px}",
      ".htv-voicestatus{font-size:13.5px;color:#63738a;margin-top:6px;min-height:18px}",
      ".htv-wrow:hover{background:#f7f9fc}",
      ".htv-wrow.playing{box-shadow:inset 0 0 0 999px rgba(255,255,255,.25)}",
      ".htv-idx{color:#8b98a9;font-size:14px;min-width:26px;text-align:right;padding-top:9px}",
      ".htv-wmain{flex:1;min-width:0}",
      ".htv-hline{display:flex;align-items:center;flex-wrap:wrap;gap:7px}",
      ".htv-hz{font-size:27px;font-weight:800;color:#101c2c;line-height:1.15}",
      ".htv-hv{color:" + RED + ";font-size:16.5px;font-weight:700}",
      ".htv-py{color:#1565c0;font-size:17px;font-weight:600}",
      ".htv-type{background:#e8eef6;color:#3d4f66;border-radius:7px;padding:3px 9px;font-size:12.5px;font-weight:700}",
      ".htv-spk{border:1px solid #cfe0f4;background:#eef5fd;border-radius:999px;padding:6px 11px;font-size:15px;cursor:pointer}",
      ".htv-star{border:1px solid #ecd28a;background:#fffdf4;border-radius:999px;width:36px;height:36px;font-size:17px;color:#c9a227;cursor:pointer;flex:none}",
      ".htv-star.on{background:#ffe066;color:#8a6d00}",
      ".htv-mean{font-size:16.5px;color:#22314a;margin-top:3px;line-height:1.35}",
      ".htv-ex{font-size:13.5px;color:#63738a;margin-top:4px;line-height:1.4}",
      "/* Hộp ví dụ kiểu XuCup (lệnh anh Huy 2026-11-25): ẩn sẵn, nhấn vào từ mới hiện TO RÕ */",
      ".htv-exbox{margin-top:8px;background:#f7f9fc;border:1px solid #d8e0ec;border-radius:10px;padding:10px 12px}",
      ".htv-ex-h{font-size:20px;font-weight:700;color:#1d2a39;line-height:1.35}",
      ".htv-ex-p{color:#0a4d8c;font-weight:700;font-size:16px;margin-top:3px}",
      ".htv-ex-m{color:#31445a;font-weight:500;font-size:15.5px;margin-top:3px;line-height:1.4}",
      ".htv-spk-ex{margin-top:9px;color:#0b5ed7;font-weight:700;font-size:14px}",
      ".htv-more{display:block;margin:16px auto 4px;background:#fff;border:1px solid #d8e0ec;color:" + BLUE + ";border-radius:999px;padding:11px 22px;font-weight:800;font-size:14.5px;cursor:pointer}",
      ".htv-empty{padding:26px 8px;text-align:center;color:#63738a;font-size:15px;line-height:1.5}",
      "/* flashcard */",
      ".htv-fc{border:1.5px solid #d8e0ec;border-radius:20px;padding:30px 18px;text-align:center;cursor:pointer;user-select:none;background:linear-gradient(180deg,#fff,#f7fafd);min-height:220px;display:flex;flex-direction:column;justify-content:center;gap:8px;margin-top:8px}",
      ".htv-fc .htv-hz{font-size:52px}",
      ".htv-fc-mean{font-size:21px;font-weight:800;color:" + NAVY + "}",
      ".htv-fc-nav{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px}",
      ".htv-fc-nav button{border:1px solid #d8e0ec;background:#fff;color:" + BLUE + ";border-radius:12px;padding:11px 16px;font-weight:800;font-size:14.5px;cursor:pointer}",
      "/* quiz */",
      ".htv-qz-prompt{font-size:19px;font-weight:800;color:" + NAVY + ";line-height:1.45;margin:6px 0 4px}",
      ".htv-qz-big{font-size:34px;font-weight:900;color:#101c2c}",
      ".htv-qz-sub{color:#63738a;font-size:14.5px}",
      ".htv-qz-opts{display:grid;gap:9px;margin-top:14px}",
      ".htv-qz-opt{border:1.5px solid #d8e0ec;background:#fff;border-radius:14px;padding:13px 14px;font-size:16.5px;text-align:left;cursor:pointer;color:" + NAVY + "}",
      ".htv-qz-opt.ok{background:#e7f7ec;border-color:#39b26b;font-weight:800}",
      ".htv-qz-opt.bad{background:#fdeceb;border-color:#e5534b;font-weight:800}",
      ".htv-qz-opt:disabled{cursor:default;opacity:.92}",
      ".htv-qz-fb{margin-top:13px;border-radius:14px;padding:12px 14px;font-size:15px;line-height:1.5;display:none}",
      ".htv-qz-fb.show{display:block}",
      ".htv-qz-fb.ok{background:#e7f7ec;color:#14532d}",
      ".htv-qz-fb.bad{background:#fdeceb;color:#7a1d17}",
      ".htv-qz-bar{display:flex;align-items:center;justify-content:space-between;margin-top:16px;gap:10px}",
      ".htv-qz-next{background:" + BLUE + ";color:#fff;border:0;border-radius:12px;padding:12px 20px;font-weight:800;font-size:15px;cursor:pointer}",
      ".htv-qz-score{font-size:26px;font-weight:900;color:" + NAVY + ";text-align:center;margin:10px 0}",
      ".htv-toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);background:" + NAVY + ";color:#fff;border-radius:999px;padding:11px 18px;font-size:14px;font-weight:700;z-index:12090;box-shadow:0 10px 26px rgba(0,0,0,.25);max-width:92vw;text-align:center}"
    ].join("\n");
    var st = document.createElement("style");
    st.id = "ttcHtvStyle";
    st.textContent = css;
    document.head.appendChild(st);
  }
  var _toastTimer = null;
  function toast(msg) {
    var old = byId("ttcHtvToast"); if (old) old.remove();
    var t = document.createElement("div");
    t.className = "htv-toast"; t.id = "ttcHtvToast"; t.textContent = msg;
    document.body.appendChild(t);
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(function () { if (t.parentNode) t.remove(); }, 3400);
  }

  /* ---------------- khung XuCup ---------------- */
  /* Quãng chờ giữa 2 từ khi đọc cả danh sách (anh Huy 2026-12-11):
     đọc xong từ A, nghỉ đúng số giây đã chọn rồi mới qua từ B.
     0 = không chờ (như cũ), chọn được 1–20 giây, nhớ qua các lần mở. */
  function gapOptionsHtml() {
    var h = '<option value="0">0 giây · Không chờ</option>';
    for (var g = 1; g <= 20; g++) h += '<option value="' + g + '">' + g + ' giây</option>';
    return h;
  }
  function voiceOptionsHtml() {
    var h = '<optgroup label="⚡ Đọc ngay · Dựng sẵn">' +
      '<option value="s:gctts"' + (S.voice === "s:gctts" ? " selected" : "") + ">⚡ Đọc ngay · Giọng Google (dựng sẵn)</option>" +
      "</optgroup>";
    h += '<optgroup label="☁️ Google Cloud · giọng thật">';
    [["A", "Nữ 1"], ["B", "Nam 1"], ["C", "Nữ 2"], ["D", "Nam 2"]].forEach(function (p) {
      h += '<option value="c:' + p[0] + '"' + (S.voice === "c:" + p[0] ? " selected" : "") + ">☁️ Google Cloud · " + p[1] + "</option>";
    });
    h += "</optgroup>";
    h += '<optgroup label="⭐ Gemini AI">';
    GEMINI_VOICES.forEach(function (v) {
      h += '<option value="g:' + v.n + '"' + (S.voice === "g:" + v.n ? " selected" : "") + ">⭐ " + v.n + " · Gemini AI (" + v.g + ")</option>";
    });
    h += "</optgroup>";
    var dvs = deviceVoices().filter(function (v) { return v.lang && v.lang.toLowerCase().indexOf("zh") === 0; });
    if (dvs.length) {
      h += '<optgroup label="Giọng máy · Device">';
      dvs.forEach(function (v) {
        var val = "d:" + v.voiceURI;
        h += '<option value="' + esc(val) + '"' + (S.voice === val ? " selected" : "") + ">" + esc(v.name) + "</option>";
      });
      h += "</optgroup>";
    }
    return h;
  }
  function buildOverlay() {
    if (byId("ttcHtvOverlay")) return;
    ensureStyle();
    var ov = document.createElement("div");
    ov.id = "ttcHtvOverlay";
    ov.hidden = true;
    var chips = "";
    for (var lv = 1; lv <= 9; lv++) {
      chips += '<button type="button" class="htv-chip" data-htv-level="' + lv + '">HSK ' + lv + " · " + levelCount(lv) + "</button>";
    }
    ov.innerHTML =
      '<div class="htv-wrap"><div class="htv-panel">' +
      '<button type="button" class="htv-close" id="htvClose">✕ Đóng</button>' +
      '<div class="htv-title">📚 Học từ vựng <small>· HSK Vocabulary</small></div>' +
      '<button type="button" class="htv-back" id="htvBack">← Khu học tập · Study zone</button>' +
      '<input id="htvSearch" class="htv-search" type="search" placeholder="Tìm theo chữ Hán, pinyin hoặc nghĩa tiếng Việt · Search">' +
      '<div class="htv-chips" id="htvChips">' + chips + "</div>" +
      '<div class="htv-modes" id="htvModes">' +
      '<button type="button" class="htv-mode" data-htv-mode="list">📋 Danh sách <small>· List</small></button>' +
      '<button type="button" class="htv-mode" data-htv-mode="flash">🃏 Flashcard</button>' +
      '<button type="button" class="htv-mode" data-htv-mode="quiz">❓ Trắc nghiệm <small>· Quiz</small></button>' +
      '<button type="button" class="htv-mode" data-htv-mode="exam">📝 Thi thử <small>· Mock test</small></button>' +
      '<button type="button" class="htv-mode wide" data-htv-mode="review">⭐ Từ cần ôn <small>· Review</small> (<span id="htvReviewCount">0</span>)</button>' +
      "</div>" +
      '<div class="htv-row"><span class="htv-lab">🔊 Giọng đọc <small>· Voice</small></span>' +
      '<select id="htvVoice" class="htv-sel">' + voiceOptionsHtml() + "</select>" +
      '<button type="button" class="htv-playbtn" id="htvVoicePreview">🔊 Nghe thử</button></div>' +
      '<div class="htv-voicestatus" id="htvVoiceStatus"></div>' +
      '<div class="htv-row"><select id="htvSpeed" class="htv-sel">' +
      '<option value="0.25">🐢 0.25× · Rất chậm</option>' +
      '<option value="0.35">0.35×</option>' +
      '<option value="0.5">0.5× · Chậm</option>' +
      '<option value="0.75">0.75×</option>' +
      '<option value="1">🚶 1.0× · Vừa · Normal</option>' +
      '<option value="1.5">1.5×</option>' +
      '<option value="2">2.0× · Nhanh</option>' +
      '<option value="3">🏃 3.0× · Rất nhanh</option></select></div>' +
      '<div class="htv-row"><span class="htv-lab">⏳ Quãng chờ giữa 2 từ <small>· Pause</small></span>' +
      '<select id="htvGap" class="htv-sel">' + gapOptionsHtml() + "</select></div>" +
      '<div class="htv-row"><button type="button" class="htv-playbtn" id="htvPlayAll">▶️ Đọc cả danh sách <small>· Play all</small></button></div>' +
      '<div class="htv-row"><input id="htvFromNum" class="htv-num" type="number" min="1" placeholder="Số · No">' +
      '<button type="button" class="htv-playbtn" id="htvPlayFrom">▶️ Từ số này <small>· Play from #</small></button></div>' +
      '<div class="htv-row"><button type="button" class="htv-playbtn" id="htvResume" hidden>⏵ Nghe tiếp <small>· Resume</small> <span id="htvResumeN"></span></button></div>' +
      '<div class="htv-row"><span class="htv-lab">🎨 Màu tô <small>· Highlight</small></span>' +
      '<input id="htvHl" class="htv-color" type="color" value="' + esc(S.hl) + '"></div>' +
      '<label class="htv-check"><input type="checkbox" id="htvReadMeaning"> Đọc cả nghĩa <small>· Word + meaning</small></label>' +
      '<div class="htv-row"><span class="htv-lab">🌐 Dịch nghĩa sang <small>· Meanings in</small></span>' +
      '<select class="htv-sel" id="htvMeanLang"><option value="kho">Mặc định của kho</option></select></div>' +
      '<div class="htv-row"><span class="htv-lab">🀄 Chữ Hán <small>· Script</small></span>' +
      '<select id="htvScript" class="htv-sel">' +
      '<option value="simp">简体 Giản thể · Simplified</option>' +
      '<option value="trad">繁体 Phồn thể · Traditional</option></select></div>' +
      '<button type="button" class="htv-hvbtn" id="htvHvBtn">🔤 Hán–Việt: Bật · On</button>' +
      '<div class="htv-count" id="htvCount"></div>' +
      '<div id="htvBody"></div>' +
      "</div></div>";
    document.body.appendChild(ov);
    wireOverlay(ov);
  }
  function wireOverlay(ov) {
    ov.addEventListener("scroll", syncTopBtn, { passive: true });
    byId("htvClose").addEventListener("click", closeOverlay);
    byId("htvBack").addEventListener("click", closeOverlay);
    byId("htvSearch").addEventListener("input", function () {
      S.query = this.value || "";
      if (S.mode !== "list") setMode("list"); else renderBody();
    });
    byId("htvChips").addEventListener("click", function (e) {
      var b = e.target.closest("[data-htv-level]"); if (!b) return;
      var lv = Number(b.getAttribute("data-htv-level"));
      var enter = function () {
        stopSpeak();
        S.level = lv;
        S.fcIndex = 0; S.fcFlip = false;
        paintControls(); renderBody();
      };
      if (lv >= 3 && S.access !== true && typeof window.checkPremiumAccess === "function") {
        /* cổng của web tự lo: chưa đăng nhập -> mở đăng nhập + báo;
           Free -> báo nội dung Premium; Premium/Free Trial -> cho qua */
        Promise.resolve(window.checkPremiumAccess(lv)).then(function (ok) {
          if (ok) { enter(); refreshAccess().then(paintControls); }
          else refreshAccess().then(paintControls);
        }).catch(function () {});
        return;
      }
      enter();
    });
    byId("htvModes").addEventListener("click", function (e) {
      var b = e.target.closest("[data-htv-mode]"); if (!b) return;
      var m = b.getAttribute("data-htv-mode");
      if (m === "exam") { gotoExam(); return; }
      setMode(m);
    });
    byId("htvVoice").addEventListener("change", function () {
      S.voice = this.value; _geminiBrokenUntil = 0;
      saveSettings();      /* nhớ giọng cho lần mở trang sau */
      previewVoice();      /* đổi giọng là nghe thử luôn bằng giọng mới */
    });
    byId("htvVoicePreview").addEventListener("click", function () { previewVoice(); });
    byId("htvSpeed").addEventListener("change", function () { S.speed = this.value; saveSettings(); });
    byId("htvGap").addEventListener("change", function () { S.gapSec = parseInt(this.value, 10) || 0; saveSettings(); });
    byId("htvPlayAll").addEventListener("click", function () {
      if (S.playing) { stopSpeak(); return; }
      startPlayAll(0);
    });
    byId("htvPlayFrom").addEventListener("click", function () {
      var n = parseInt(byId("htvFromNum").value, 10);
      if (!n || n < 1) { toast("Nhập số thứ tự của từ muốn bắt đầu đọc nhé"); return; }
      startPlayAll(n - 1);
    });
    byId("htvResume").addEventListener("click", function () { resumePlay(); });
    byId("htvHl").addEventListener("input", function () { S.hl = this.value; });
    byId("htvReadMeaning").addEventListener("change", function () { S.readMeaning = this.checked; saveSettings(); });
    byId("htvScript").addEventListener("change", function () {
      S.trad = this.value === "trad";
      renderBody();
    });
    byId("htvHvBtn").addEventListener("click", function () {
      S.hvOn = !S.hvOn;
      paintControls(); renderBody();
    });
    if (window.speechSynthesis && window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = function () {
        var sel = byId("htvVoice");
        if (sel) { var cur = S.voice; sel.innerHTML = voiceOptionsHtml(); sel.value = cur; }
      };
    }
  }
  function paintControls() {
    var chips = document.querySelectorAll("[data-htv-level]");
    chips.forEach(function (c) {
      var lv = Number(c.getAttribute("data-htv-level"));
      c.classList.toggle("on", lv === S.level);
      c.textContent = "HSK " + lv + " · " + levelCount(lv) + (levelLocked(lv) ? " 🔒 học" : "");
    });
    var modes = document.querySelectorAll("[data-htv-mode]");
    modes.forEach(function (c) { c.classList.toggle("on", c.getAttribute("data-htv-mode") === S.mode); });
    var rc = byId("htvReviewCount"); if (rc) rc.textContent = reviewCount();
    var hv = byId("htvHvBtn");
    if (hv) {
      hv.textContent = S.hvOn ? "🔤 Hán–Việt: Bật · On" : "🔤 Hán–Việt: Tắt · Off";
      hv.classList.toggle("off", !S.hvOn);
    }
    var sc = byId("htvScript"); if (sc) sc.value = S.trad ? "trad" : "simp";
    var vsel = byId("htvVoice");
    if (vsel) {
      for (var oi = 0; oi < vsel.options.length; oi++) {
        if (vsel.options[oi].value === S.voice) { vsel.value = S.voice; break; }
      }
    }
    var sp = byId("htvSpeed"); if (sp) sp.value = S.speed;
    var gp = byId("htvGap"); if (gp) gp.value = String(S.gapSec);
    var rm = byId("htvReadMeaning"); if (rm) rm.checked = S.readMeaning;
    paintPlayButtons();
  }
  function paintPlayButtons() {
    var b = byId("htvPlayAll");
    if (!b) return;
    if (S.playing) { b.classList.add("stop"); b.innerHTML = "⏹ Dừng đọc <small>· Stop</small>"; }
    else { b.classList.remove("stop"); b.innerHTML = "▶️ Đọc cả danh sách <small>· Play all</small>"; }
    syncResume();
    syncTtsBar();
  }
  /* ---- Nghe tiếp · Resume kiểu XuCup (anh Huy lệnh 2026-11-25): vị trí đang
     nghe dở lưu theo từng cấp trong máy (khoá riêng của module, không đụng
     khoá tiến độ học); dừng giữa chừng thì lần sau bấm Nghe tiếp là đọc tiếp
     đúng từ đó, có nút trong bảng điều khiển + nút tròn xanh nổi. ---- */
  function posKey() { return "ttc_htv_pos_" + S.level; }
  function savePos(idx) { try { localStorage.setItem(posKey(), String(idx)); } catch (e) {} }
  function savedPos() { try { return Number(localStorage.getItem(posKey()) || 0) || 0; } catch (e) { return 0; } }
  function clearPos() { try { localStorage.removeItem(posKey()); } catch (e) {} }
  function syncResume() {
    var ov = byId("ttcHtvOverlay");
    var pos = savedPos();
    var list = S.mode === "list" ? currentList() : [];
    var ok = !!(ov && !ov.hidden && !S.playing && S.mode === "list" && pos > 0 && pos < list.length);
    var rb = byId("htvResume");
    if (rb) { rb.hidden = !ok; var rn = byId("htvResumeN"); if (rn) rn.textContent = ok ? "#" + (pos + 1) : ""; }
  }
  function resumePlay() {
    var pos = savedPos();
    var list = currentList();
    if (pos <= 0 || pos >= list.length) { syncResume(); return; }
    if (_shown < list.length) { _shown = list.length; paintRows(byId("htvBody"), list); }
    startPlayAll(pos);
  }
  /* ---- Thanh nổi DUY NHẤT kiểu XuCup (anh Huy lệnh 2026-11-25, tin 215 +
     chốt lại khi thử thật): chỉ 1 nút đổi theo trạng thái — đang đọc thì
     hiện ⏹ Dừng (đỏ); dừng xong ⏹ biến mất, thay bằng ⏵ Nghe tiếp (xanh)
     ngay tại đó — đúng cơ chế syncTtsBar của XuCup. ---- */
  function buildTtsBar() {
    if (byId("htvTtsBar")) return;
    ensureStyle();
    var bar = document.createElement("div");
    bar.id = "htvTtsBar";
    bar.className = "htv-ttsbar";
    bar.hidden = true;
    /* Anh Huy chốt: bỏ nút ⏸ màu đen (thừa) — thanh chỉ còn 1 nút đổi theo
       trạng thái: ⏹ Dừng khi đang đọc, ⏵ Nghe tiếp khi đã dừng. */
    bar.innerHTML = '<button type="button" class="htv-tts-stop" id="htvTtsStop" title="Dừng đọc · Stop">⏹</button>' +
      '<button type="button" class="htv-tts-resume" id="htvTtsResume" title="Nghe tiếp · Resume">⏵<span class="htv-fab-n" id="htvBarResumeN"></span></button>';
    document.body.appendChild(bar);
    byId("htvTtsStop").addEventListener("click", function () { stopSpeak(); });
    byId("htvTtsResume").addEventListener("click", function () { resumePlay(); });
  }
  function syncTtsBar() {
    buildTtsBar();
    var ov = byId("ttcHtvOverlay");
    var bar = byId("htvTtsBar");
    if (!bar) return;
    var bs = byId("htvTtsStop"), br = byId("htvTtsResume");
    var ovOpen = !!(ov && !ov.hidden);
    if (ovOpen && S.playing) {
      bar.hidden = false;
      if (bs) bs.hidden = false;
      if (br) br.hidden = true;
      return;
    }
    var pos = savedPos();
    var list = S.mode === "list" ? currentList() : [];
    if (ovOpen && S.mode === "list" && pos > 0 && pos < list.length) {
      bar.hidden = false;
      if (bs) bs.hidden = true;
      if (br) { br.hidden = false; var bn = byId("htvBarResumeN"); if (bn) bn.textContent = "#" + (pos + 1); }
    } else {
      bar.hidden = true;
    }
  }
  function setMode(m) {
    if ((m === "flash" || m === "quiz" || m === "review") && levelLocked(S.level)
        && typeof window.checkPremiumAccess === "function") {
      // HỌC có cấu trúc ở HSK3-9: qua cổng Premium của web (tự lo đăng
      // nhập + báo; trong cửa sổ free tới 06/12 thì cổng trả true).
      Promise.resolve(window.checkPremiumAccess(S.level)).then(function (ok) {
        if (ok) { applyMode(m); refreshAccess().then(paintControls); }
        else refreshAccess().then(paintControls); // ở lại Danh sách
      }).catch(function () {});
      return;
    }
    applyMode(m);
  }
  function applyMode(m) {
    stopSpeak();
    S.mode = m; S.fcFlip = false;
    if (m === "flash") S.fcIndex = Math.min(S.fcIndex, Math.max(0, currentList().length - 1));
    paintControls(); renderBody();
    syncTopBtn();
  }
  function gotoExam() {
    closeOverlay();
    var b = byId("otter2FeatExam");
    if (b) { b.click(); return; }
    var nav = document.querySelector('[data-ttc-act="exam"],[data-act="exam"]');
    if (nav) { nav.click(); return; }
    toast("Anh mở mục Thi HSK ở thanh dưới giúp em nhé 🙏");
  }
  function openOverlay() {
    /* Mở free chữa cháy: khách vào học luôn, không bắt đăng nhập */
    if (!window.currentUser && !(typeof window.ttcOpenFreeNow === "function" && window.ttcOpenFreeNow())) {
      if (typeof window.otter2AccountOpenLogin === "function") { try { window.otter2AccountOpenLogin(); } catch (e) {} }
      alert("🔒 Học từ vựng là phần HỌC — vui lòng đăng ký hoặc đăng nhập tài khoản trước.\n\nTài khoản miễn phí học được HSK 1–2; HSK 3–9 dành cho Premium.\nTra từ vựng vẫn miễn phí cho mọi người, không cần tài khoản.");
      return;
    }
    buildOverlay();
    S.trad = pageIsTrad();
    var ov = byId("ttcHtvOverlay");
    ov.hidden = false;
    S.open = true;
    document.body.style.overflow = "hidden";
    paintControls(); renderBody();
    refreshAccess().then(paintControls);
    ov.scrollTop = 0;
    syncTopBtn();
  }

  function closeOverlay() {
    stopSpeak();
    var ov = byId("ttcHtvOverlay");
    if (ov) ov.hidden = true;
    S.open = false;
    document.body.style.overflow = "";
    syncTopBtn();
    syncResume();
    syncTtsBar();
  }

  /* ---- nút nổi "⬆ Từ số 1" trong các màn full màn hình ----
     Đúng ý anh Huy (2026-11-25): đang kéo xuống xem từ, nhấn 1 cái là về
     ngay từ số 1 trong chính màn đó — không phải quay về đầu trang rồi
     lại kéo xuống như ở ngoài Phòng. Chỉ hiện khi đã cuộn sâu > 500px. */
  function activeScrollOverlay() {
    if (typeof T !== "undefined" && T.open) return byId("ttcTypeOverlay");
    if (typeof OV !== "undefined" && OV.open) return byId("ttcOvOverlay");
    /* Màn Học từ vựng cũng có nút ⬆ Từ số 1 (anh Huy hỏi 2026-11-25) —
       chỉ ở chế độ Danh sách/Từ cần ôn, nơi có danh sách dài để kéo. */
    if (S.open && (S.mode === "list" || S.mode === "review")) return byId("ttcHtvOverlay");
    return null;
  }
  function buildTopBtn() {
    if (byId("ttcTopBtn")) return;
    ensureStyle();
    var b = document.createElement("button");
    b.type = "button";
    b.id = "ttcTopBtn";
    b.className = "htv-topbtn";
    b.textContent = "⬆ Từ số 1";
    b.hidden = true;
    b.addEventListener("click", function () {
      var ov = activeScrollOverlay();
      if (ov) ov.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.body.appendChild(b);
  }
  function syncTopBtn() {
    buildTopBtn();
    var btn = byId("ttcTopBtn");
    var ov = activeScrollOverlay();
    btn.hidden = !(ov && !ov.hidden && ov.scrollTop > 500);
  }

  /* ---------------- danh sách hiện tại ---------------- */
  function currentList() {
    if (S.mode === "review") return reviewWords();
    var pack = packFor(S.level);
    var q = norm(S.query).trim();
    if (!q) return pack;
    return pack.filter(function (w) {
      return norm(w.h).indexOf(q) >= 0 || norm(w.p).indexOf(q) >= 0 ||
        norm(w.m).indexOf(q) >= 0 || norm(w.v).indexOf(q) >= 0;
    });
  }
  function rowHtml(w, idx) {
    var star = isStar(w);
    var hv = S.hvOn && w.v ? '<span class="htv-hv">[' + esc(String(w.v).toUpperCase()) + "]</span>" : "";
    /* Ví dụ kiểu XuCup: hộp ẩn sẵn trong hàng, nhấn vào từ mới xổ ra (xem paintRows). */
    var ex = '<div class="htv-exbox" hidden>' + (w.example
      ? '<div class="htv-ex-h">' + esc(dispH(w.example)) + "</div>" +
        (w.examplePinyin ? '<div class="htv-ex-p">' + esc(w.examplePinyin) + "</div>" : "") +
        (w.exampleMeaning ? '<div class="htv-ex-m">' + esc(w.exampleMeaning) + "</div>" : "") +
        '<button type="button" class="htv-spk htv-spk-ex" data-htv-speakex="' + idx + '">🔊 Nghe ví dụ · Hear example</button>'
      : '<div class="htv-ex-m">Chưa có ví dụ. · No example yet.</div>') + "</div>";
    return '<div class="htv-wrow" data-htv-row="' + idx + '">' +
      '<div class="htv-idx">' + (idx + 1) + "</div>" +
      '<div class="htv-wmain"><div class="htv-hline">' +
      '<span class="htv-hz">' + esc(dispH(w.h)) + "</span>" + hv +
      '<span class="htv-py">' + esc(w.p) + "</span>" +
      (w.t ? '<span class="htv-type">' + esc(w.t) + "</span>" : "") +
      '<button type="button" class="htv-spk" data-htv-speak="' + idx + '" aria-label="Nghe phát âm">🔊</button>' +
      '<button type="button" class="htv-star' + (star ? " on" : "") + '" data-htv-star="' + idx + '" aria-label="Đánh dấu cần ôn">' + (star ? "★" : "☆") + "</button>" +
      '<button type="button" class="htv-detailbtn" data-htv-detail="' + idx + '">Chi tiết</button>' +
      '</div><div class="htv-mean">' + esc(w.m) + "</div>" + ex + "</div></div>";
  }
  var PAGE = 120, _shown = PAGE, _painted = 0;
  function renderBody() {
    var body = byId("htvBody"); if (!body) return;
    var count = byId("htvCount");
    if (S.mode === "flash") { renderFlash(body); if (count) count.textContent = ""; return; }
    if (S.mode === "quiz") { renderQuizStart(body); if (count) count.textContent = ""; return; }
    var list = currentList();
    if (count) {
      count.textContent = S.mode === "review"
        ? list.length + " từ cần ôn · review words"
        : list.length + " từ · words — HSK " + S.level;
    }
    if (!list.length) {
      body.innerHTML = '<div class="htv-empty">' +
        (S.mode === "review"
          ? "Chưa có từ cần ôn nào.<br>Bấm ☆ ở danh sách để lưu từ, hoặc làm Trắc nghiệm — từ trả lời sai sẽ tự vào đây nhé ⭐"
          : "Không tìm thấy từ nào khớp. Thử từ khoá khác nhé 🔍") + "</div>";
      return;
    }
    _shown = Math.min(PAGE, list.length);
    paintRows(body, list);
    syncResume();
    syncTtsBar();
  }
  /* Gắn sự kiện cho các dòng nằm trong `scope`: toàn bộ body khi dựng
     mới, hoặc chỉ cụm dòng vừa thêm khi nạp thêm — một bộ handler duy
     nhất cho cả hai đường. */
  function bindRowEvents(scope, list) {
    scope.querySelectorAll("[data-htv-speak]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        var w = list[Number(b.getAttribute("data-htv-speak"))];
        if (w) speakWord(w);
      });
    });
    scope.querySelectorAll("[data-htv-speakex]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        var w = list[Number(b.getAttribute("data-htv-speakex"))];
        if (w && w.example) speak(dispH(w.example), "zh");
      });
    });
    scope.querySelectorAll("[data-htv-row]").forEach(function (r) {
      r.addEventListener("click", function () {
        var box = r.querySelector(".htv-exbox");
        if (box) { box.hidden = !box.hidden; r.classList.toggle("open", !box.hidden); }
      });
    });
    scope.querySelectorAll("[data-htv-star]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        var w = list[Number(b.getAttribute("data-htv-star"))];
        if (!w) return;
        var on = toggleStar(w);
        b.classList.toggle("on", on);
        b.textContent = on ? "★" : "☆";
        var rc = byId("htvReviewCount"); if (rc) rc.textContent = reviewCount();
        if (S.mode === "review" && !on) renderBody();
      });
    });
    scope.querySelectorAll("[data-htv-detail]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        var w = list[Number(b.getAttribute("data-htv-detail"))];
        if (w) openWordDetail(w);
      });
    });
  }
  function wireMore(body, list) {
    var more = byId("htvMore");
    if (more) more.addEventListener("click", function () {
      _shown = Math.min(_shown + PAGE, list.length);
      appendRows(body, list);
    });
  }
  function paintRows(body, list) {
    var h = "";
    for (var i = 0; i < _shown; i++) h += rowHtml(list[i], i);
    if (_shown < list.length) {
      h += '<button type="button" class="htv-more" id="htvMore">Xem thêm · More (' + (list.length - _shown) + " từ nữa)</button>";
    }
    body.innerHTML = h;
    _painted = _shown;
    bindRowEvents(body, list);
    wireMore(body, list);
  }
  /* Nạp thêm trang: CHỈ dựng + gắn sự kiện cho các dòng MỚI rồi append
     vào cuối danh sách. Trước đây mỗi lần "Xem thêm" lại gán lại
     innerHTML của TOÀN BỘ danh sách (vài trăm tới gần 2.000 dòng) và
     gắn lại mọi listener -> cuộn càng sâu càng khựng (lỗi anh Huy báo
     2026-12-07). */
  function appendRows(body, list) {
    if (!body || _painted >= _shown) return;
    var old = byId("htvMore"); if (old) old.remove();
    var h = "";
    for (var i = _painted; i < _shown; i++) h += rowHtml(list[i], i);
    if (_shown < list.length) {
      h += '<button type="button" class="htv-more" id="htvMore">Xem thêm · More (' + (list.length - _shown) + " từ nữa)</button>";
    }
    var tmp = document.createElement("div");
    tmp.innerHTML = h;
    bindRowEvents(tmp, list);
    while (tmp.firstChild) body.appendChild(tmp.firstChild);
    _painted = _shown;
    wireMore(body, list);
  }

  /* ---------------- Đọc cả danh sách ---------------- */
  function startPlayAll(fromIdx) {
    if (S.mode !== "list" && S.mode !== "review") {
      S.mode = "list"; S.fcFlip = false;
      paintControls(); renderBody();
    }
    var list = currentList();
    if (!list.length) { toast("Danh sách đang trống"); return; }
    if (fromIdx >= list.length) { toast("Số này vượt quá danh sách (" + list.length + " từ)"); return; }
    stopSpeak();
    var token = S.playToken;
    S.playing = true;
    paintPlayButtons();
    var i = fromIdx;
    var step = function () {
      if (token !== S.playToken || !S.playing) return;
      if (i >= list.length) { clearPos(); stopSpeak(); toast("Đã đọc hết danh sách 🎉"); return; }
      var rows = document.querySelectorAll("[data-htv-row]");
      rows.forEach(function (r) { r.classList.remove("playing"); r.style.background = ""; });
      if ((S.mode === "list" || S.mode === "review") && i >= _shown) {
        _shown = Math.min(i + PAGE, list.length);
        appendRows(byId("htvBody"), list);
        rows = document.querySelectorAll("[data-htv-row]");
      }
      var row = document.querySelector('[data-htv-row="' + i + '"]');
      if (row) {
        row.classList.add("playing");
        row.style.background = S.hl;
        try { row.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {}
      }
      if (S.mode === "list") savePos(i);
      var w = list[i];
      i++;
      prefetchWord(list[i]);     /* nạp trước từ kế tiếp */
      prefetchWord(list[i + 1]); /* nạp trước từ kế nữa */
      speakWord(w).then(function () {
        if (token !== S.playToken) return;
        /* Đang tạm dừng thì giữ nguyên từ đang đọc, không bước tiếp —
           cần thiết vì giọng máy có hẹn giờ dự phòng tự xong dù đang dừng. */
        var afterSpeak = function () {
          if (token !== S.playToken) return;
          if (S.paused) { setTimeout(afterSpeak, 200); return; }
          /* Quãng chờ giữa 2 từ: nghỉ đủ S.gapSec giây rồi mới qua từ
             kế; đang tạm dừng thì đồng hồ chờ đứng yên, dừng hẳn thì
             token đổi và vòng chờ tự huỷ. 0 giây = nhịp cũ 260ms. */
          var remain = S.gapSec > 0 ? S.gapSec * 1000 : 260;
          var tickWait = function () {
            if (token !== S.playToken || !S.playing) return;
            if (!S.paused) remain -= 200;
            if (remain <= 0) { step(); return; }
            setTimeout(tickWait, 200);
          };
          setTimeout(tickWait, 200);
        };
        afterSpeak();
      });
    };
    setTimeout(step, 60);
  }

  /* ---------------- Flashcard ---------------- */
  var _fcCacheKey = "", _fcList = null;
  function fcList() {
    var key = S.mode + "|" + S.level + "|" + S.query + "|" + (S.mode === "review" ? reviewCount() : "");
    if (_fcList && _fcCacheKey === key) return _fcList;
    _fcList = currentList().slice();
    _fcCacheKey = key;
    return _fcList;
  }
  function renderFlash(body) {
    var list = fcList();
    if (!list.length) {
      body.innerHTML = '<div class="htv-empty">Chưa có từ nào để lật thẻ.<br>Chọn cấp HSK khác hoặc xoá ô tìm kiếm nhé 🃏</div>';
      return;
    }
    if (S.fcIndex >= list.length) S.fcIndex = 0;
    var w = list[S.fcIndex];
    var star = isStar(w);
    var front =
      '<div class="htv-hz">' + esc(dispH(w.h)) + "</div>" +
      (S.hvOn && w.v ? '<div class="htv-hv" style="font-size:19px">[' + esc(String(w.v).toUpperCase()) + "]</div>" : "") +
      '<div class="htv-py" style="font-size:20px">' + esc(w.p) + "</div>" +
      (w.t ? '<div><span class="htv-type">' + esc(w.t) + "</span></div>" : "") +
      '<div class="htv-qz-sub">Chạm vào thẻ để xem nghĩa 👆</div>';
    var back =
      '<div class="htv-fc-mean">' + esc(w.m) + "</div>" +
      (w.example ? '<div class="htv-ex" style="text-align:left;font-size:15px">' + esc(dispH(w.example)) +
        (w.examplePinyin ? " · " + esc(w.examplePinyin) : "") +
        (w.exampleMeaning ? "<br>" + esc(w.exampleMeaning) : "") + "</div>" : "") +
      '<div class="htv-qz-sub">Chạm để lật lại 👆</div>';
    body.innerHTML =
      '<div class="htv-fc" id="htvFcCard">' + (S.fcFlip ? back : front) + "</div>" +
      '<div class="htv-fc-nav">' +
      '<button type="button" id="htvFcPrev">⬅ Trước</button>' +
      '<span class="htv-qz-sub">' + (S.fcIndex + 1) + " / " + list.length + "</span>" +
      '<button type="button" id="htvFcSpeak">🔊 Nghe</button>' +
      '<button type="button" id="htvFcStar">' + (star ? "★ Đã lưu" : "☆ Lưu ôn") + "</button>" +
      '<button type="button" id="htvFcShuffle">🔀 Trộn</button>' +
      '<button type="button" id="htvFcNext">Tiếp ➡</button>' +
      "</div>" +
      '<button type="button" class="htv-detailbtn htv-detailbtn-fc" id="htvFcDetail">💬 Chi tiết &amp; góp ý</button>';
    byId("htvFcCard").addEventListener("click", function () { S.fcFlip = !S.fcFlip; renderFlash(body); });
    byId("htvFcDetail").addEventListener("click", function () { openWordDetail(w); });
    byId("htvFcPrev").addEventListener("click", function () { S.fcIndex = (S.fcIndex - 1 + list.length) % list.length; S.fcFlip = false; renderFlash(body); });
    byId("htvFcNext").addEventListener("click", function () { S.fcIndex = (S.fcIndex + 1) % list.length; S.fcFlip = false; renderFlash(body); });
    byId("htvFcSpeak").addEventListener("click", function () { speakWord(w); });
    byId("htvFcStar").addEventListener("click", function () { toggleStar(w); var rc = byId("htvReviewCount"); if (rc) rc.textContent = reviewCount(); renderFlash(body); });
    byId("htvFcShuffle").addEventListener("click", function () {
      _fcList = shuffle(_fcList || list);
      S.fcIndex = 0; S.fcFlip = false;
      renderFlash(body);
    });
  }

  /* ---------------- Trắc nghiệm (luật vàng: đúng 1 đáp án) ---------------- */
  var NUMERALS = { "一": 1, "二": 1, "三": 1, "四": 1, "五": 1, "六": 1, "七": 1, "八": 1, "九": 1, "十": 1, "百": 1, "千": 1, "万": 1, "两": 1, "几": 1, "多": 1, "半": 1 };
  var PRONOUNS = { "我": 1, "你": 1, "他": 1, "她": 1, "它": 1, "我们": 1, "你们": 1, "他们": 1, "她们": 1, "它们": 1, "谁": 1, "这": 1, "那": 1, "自己": 1 };
  var TIMEWORDS = { "今天": 1, "明天": 1, "昨天": 1, "上午": 1, "下午": 1, "晚上": 1, "早上": 1, "现在": 1, "时候": 1, "时间": 1, "年": 1, "月": 1, "日": 1, "星期": 1, "点": 1, "以前": 1, "以后": 1 };
  var POSITIONS = { "上": 1, "下": 1, "前": 1, "后": 1, "左": 1, "右": 1, "里": 1, "外": 1, "东": 1, "西": 1, "南": 1, "北": 1, "中": 1, "旁边": 1, "上面": 1, "下面": 1, "里面": 1, "外面": 1 };
  var _hanziSet = null, _sentenceSet = null;
  function bankCaches() {
    if (_hanziSet) return;
    _hanziSet = {}; _sentenceSet = {};
    bankWords().forEach(function (w) {
      if (w.h) _hanziSet[w.h] = 1;
      if (w.example) _sentenceSet[String(w.example).replace(/\s+/g, "")] = 1;
    });
  }
  function countOcc(s, sub) { if (!sub) return 0; return String(s || "").split(String(sub)).length - 1; }
  function glossParts(m) {
    return String(m || "").split(/[;,、]/).map(function (x) { return norm(x).trim(); }).filter(Boolean);
  }
  function glossOverlap(a, b) {
    var pa = glossParts(a), pb = glossParts(b), i, j;
    for (i = 0; i < pa.length; i++) for (j = 0; j < pb.length; j++) {
      if (pa[i] === pb[j]) return true;
      if (pa[i].length >= 3 && pb[j].indexOf(pa[i]) >= 0) return true;
      if (pb[j].length >= 3 && pa[i].indexOf(pb[j]) >= 0) return true;
    }
    return false;
  }
  function blankOutSmart(sentence, word) {
    bankCaches();
    var s = String(sentence || ""), w = String(word || "");
    if (!w) return null;
    var from = 0;
    while (true) {
      var idx = s.indexOf(w, from);
      if (idx < 0) return null;
      var prev = idx > 0 ? s.charAt(idx - 1) : "";
      var next = idx + w.length < s.length ? s.charAt(idx + w.length) : "";
      var dirty = false, cands = [];
      if (prev) cands.push(prev + w);
      if (next) cands.push(w + next);
      if (prev && next) cands.push(prev + w + next);
      for (var i = 0; i < cands.length; i++) {
        if (cands[i] !== w && _hanziSet[cands[i]]) { dirty = true; break; }
      }
      if (!dirty) return s.slice(0, idx) + "＿＿" + s.slice(idx + w.length);
      from = idx + 1;
    }
  }
  function clozeQuantFrame(blanked) {
    var s = String(blanked || ""), i = s.indexOf("＿＿");
    if (i < 0) return false;
    var after = s.charAt(i + 2), before = i > 0 ? s.charAt(i - 1) : "";
    return "个本张件条只双对块元次".indexOf(after) >= 0 || before === "第";
  }
  function clozeDistractorBad(target, blanked, sentence, cand) {
    var T = String(target.h || ""), D = String(cand.h || "");
    if (!D || D === T) return true;
    bankCaches();
    var filled = blanked.replace("＿＿", D).replace(/\s+/g, "");
    if (_sentenceSet[filled]) return true;
    var pinned = countOcc(sentence, T) >= 2;
    if (!pinned) {
      if (clozeQuantFrame(blanked) && NUMERALS[T] && NUMERALS[D]) return true;
      if (PRONOUNS[T] && PRONOUNS[D]) return true;
      if (TIMEWORDS[T] && TIMEWORDS[D]) return true;
      if (POSITIONS[T] && POSITIONS[D]) return true;
    }
    return false;
  }
  function pickDistractors(pack, target, mode, blanked, sentence) {
    var sameType = [], others = [];
    pack.forEach(function (x) {
      if (!x || x === target || !x.h || x.h === target.h) return;
      if (mode === "cloze") {
        if (clozeDistractorBad(target, blanked, sentence, x)) return;
        if (sentence.indexOf(x.h) >= 0) return;
      } else {
        if (!x.m || glossOverlap(x.m, target.m)) return;
      }
      if (x.t && target.t && x.t === target.t) sameType.push(x); else others.push(x);
    });
    var cand = shuffle(sameType).concat(shuffle(others));
    var out = [], seenM = {};
    for (var i = 0; i < cand.length && out.length < 3; i++) {
      if (mode === "meaning" || mode === "word") {
        var nm = norm(cand[i].m);
        if (!nm || seenM[nm]) continue;
        seenM[nm] = 1;
      }
      out.push(cand[i]);
    }
    return out;
  }
  function buildQuestion(target, pack) {
    var types = [];
    var dMeaning = pickDistractors(pack, target, "meaning");
    if (dMeaning.length >= 3) types.push("meaning");
    var dWord = pickDistractors(pack, target, "word");
    if (dWord.length >= 3) types.push("word");
    var blanked = null, dCloze = null;
    if (target.example) {
      blanked = blankOutSmart(target.example, target.h);
      if (blanked) {
        dCloze = pickDistractors(pack, target, "cloze", blanked, target.example);
        if (dCloze.length >= 3) types.push("cloze");
      }
    }
    if (!types.length) return null;
    var type = types[Math.floor(Math.random() * types.length)];
    var distract = type === "meaning" ? dMeaning : (type === "word" ? dWord : dCloze);
    var opts;
    if (type === "meaning") {
      opts = shuffle([{ txt: target.m, ok: true }].concat(distract.map(function (d) { return { txt: d.m, ok: false }; })));
    } else {
      opts = shuffle([{ txt: dispH(target.h), ok: true }].concat(distract.map(function (d) { return { txt: dispH(d.h), ok: false }; })));
    }
    return { w: target, type: type, blanked: type === "cloze" ? dispH(blanked) : null, opts: opts, picked: -1 };
  }
  function buildRound(sourceWords, pack) {
    var targets = shuffle(sourceWords).slice(0, 40), qs = [];
    for (var i = 0; i < targets.length && qs.length < 10; i++) {
      var q = buildQuestion(targets[i], pack);
      if (q) qs.push(q);
    }
    return qs;
  }

  var QZ = null; /* {qs, idx, score, missed:[w]} */
  function renderQuizStart(body) {
    body.innerHTML =
      '<div class="htv-empty" style="text-align:left;padding:10px 4px">' +
      "<b style='font-size:17px;color:" + NAVY + "'>❓ Trắc nghiệm HSK " + S.level + "</b><br>" +
      "10 câu · 3 dạng: chọn nghĩa · chọn chữ · điền khuyết câu ví dụ.<br>" +
      "Không bấm giờ, chọn đáp án là biết đúng/sai ngay. Từ trả lời sai sẽ tự vào ⭐ Từ cần ôn.</div>" +
      '<button type="button" class="htv-qz-next" id="htvQzStart" style="width:100%">▶ Bắt đầu</button>';
    byId("htvQzStart").addEventListener("click", function () { startQuiz(packFor(S.level), packFor(S.level)); });
  }
  function startQuiz(sourceWords, pack) {
    var qs = buildRound(sourceWords, pack);
    if (qs.length < 4) { toast("Chưa đủ dữ kiện để tạo vòng trắc nghiệm 😅"); return; }
    QZ = { qs: qs, idx: 0, score: 0, missed: [] };
    renderQuizQ();
  }
  function quizExplain(w) {
    return "<b>" + esc(dispH(w.h)) + "</b> " + esc(w.p) +
      (S.hvOn && w.v ? ' <span style="color:' + RED + '">[' + esc(String(w.v).toUpperCase()) + "]</span>" : "") +
      " — " + esc(w.m) +
      (w.example ? "<br>" + esc(dispH(w.example)) + (w.examplePinyin ? " · " + esc(w.examplePinyin) : "") +
        (w.exampleMeaning ? "<br>" + esc(w.exampleMeaning) : "") : "");
  }
  function renderQuizQ() {
    var body = byId("htvBody"); if (!body || !QZ) return;
    var q = QZ.qs[QZ.idx], w = q.w;
    var prompt = "";
    if (q.type === "meaning") {
      prompt = '<div class="htv-qz-sub">Từ này nghĩa là gì?</div><div class="htv-qz-big">' + esc(dispH(w.h)) +
        '</div><div class="htv-qz-sub">' + esc(w.p) + (w.t ? " · " + esc(w.t) : "") + "</div>";
    } else if (q.type === "word") {
      prompt = '<div class="htv-qz-sub">Nghĩa này là của từ nào?</div><div class="htv-qz-prompt">' + esc(w.m) + "</div>";
    } else {
      prompt = '<div class="htv-qz-sub">Điền từ đúng vào chỗ trống:</div><div class="htv-qz-prompt">' + esc(q.blanked) + "</div>" +
        (w.exampleMeaning ? '<div class="htv-qz-sub">' + esc(w.exampleMeaning) + "</div>" : "");
    }
    var opts = q.opts.map(function (o, i) {
      return '<button type="button" class="htv-qz-opt" data-htv-opt="' + i + '">' + esc(o.txt) + "</button>";
    }).join("");
    body.innerHTML =
      '<div class="htv-qz-sub">Câu ' + (QZ.idx + 1) + " / " + QZ.qs.length + " · Đúng: " + QZ.score + "</div>" +
      prompt + '<div class="htv-qz-opts">' + opts + "</div>" +
      '<div class="htv-qz-fb" id="htvQzFb"></div>' +
      '<div class="htv-qz-bar"><span></span><button type="button" class="htv-qz-next" id="htvQzNext" hidden>' +
      (QZ.idx + 1 >= QZ.qs.length ? "Xem kết quả 🏁" : "Câu tiếp ➡") + "</button></div>";
    body.querySelectorAll("[data-htv-opt]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (q.picked >= 0) return;
        var i = Number(b.getAttribute("data-htv-opt"));
        q.picked = i;
        var ok = q.opts[i].ok;
        if (ok) QZ.score++;
        else { QZ.missed.push(w); addMissed(w); }
        body.querySelectorAll("[data-htv-opt]").forEach(function (x, xi) {
          x.disabled = true;
          if (q.opts[xi].ok) x.classList.add("ok");
          else if (xi === i) x.classList.add("bad");
        });
        var fb = byId("htvQzFb");
        fb.className = "htv-qz-fb show " + (ok ? "ok" : "bad");
        fb.innerHTML = (ok ? "✅ Đúng rồi! " : "❌ Chưa đúng. ") + quizExplain(w);
        var rc = byId("htvReviewCount"); if (rc) rc.textContent = reviewCount();
        var nx = byId("htvQzNext"); if (nx) nx.hidden = false;
        speak(w.h, "zh");
      });
    });
    var nx = byId("htvQzNext");
    if (nx) nx.addEventListener("click", function () {
      QZ.idx++;
      if (QZ.idx >= QZ.qs.length) renderQuizEnd(); else renderQuizQ();
    });
  }
  function renderQuizEnd() {
    var body = byId("htvBody"); if (!body || !QZ) return;
    var total = QZ.qs.length;
    var missedHtml = "";
    if (QZ.missed.length) {
      missedHtml = '<div style="margin-top:12px"><b>Từ cần ôn lại:</b>' +
        QZ.missed.map(function (w) {
          return '<div class="htv-ex" style="font-size:15px">• <b>' + esc(dispH(w.h)) + "</b> " + esc(w.p) + " — " + esc(w.m) + "</div>";
        }).join("") + "</div>";
    }
    body.innerHTML =
      '<div class="htv-qz-score">🏁 ' + QZ.score + " / " + total + "</div>" +
      '<div class="htv-empty" style="padding:4px">' +
      (QZ.score === total ? "Xuất sắc! Đúng hết luôn 🎉" :
        QZ.score >= total * 0.7 ? "Khá lắm! Ôn lại mấy từ sai là chắc bài 💪" :
          "Không sao, từ sai đã vào ⭐ Từ cần ôn — luyện lại là nhớ ngay 🌱") + "</div>" +
      missedHtml +
      '<div class="htv-qz-bar">' +
      (QZ.missed.length ? '<button type="button" class="htv-playbtn" id="htvQzRetry">🔁 Luyện lại từ sai</button>' : "<span></span>") +
      '<button type="button" class="htv-qz-next" id="htvQzAgain">↻ Vòng mới</button></div>' +
      '<button type="button" class="htv-more" id="htvQzToList">📋 Về danh sách</button>';
    var rt = byId("htvQzRetry");
    if (rt) rt.addEventListener("click", function () {
      var pack = packFor(S.level);
      startQuiz(QZ.missed.slice(), pack);
    });
    byId("htvQzAgain").addEventListener("click", function () { startQuiz(packFor(S.level), packFor(S.level)); });
    byId("htvQzToList").addEventListener("click", function () { setMode("list"); });
  }

  /* ---------------- điểm vào ---------------- */
  function buildEntry() {
    var journey = byId("otter2HskJourney");
    if (!journey) return false;
    ensureStyle();
    if (!byId("ttcHocTuVungCard")) {
      var card = document.createElement("div");
      card.className = "htv-card";
      card.id = "ttcHocTuVungCard";
      card.innerHTML =
        '<span class="htv-card-ico" aria-hidden="true">📚</span>' +
        '<span class="htv-card-main"><span class="htv-card-title">Học từ vựng</span>' +
        '<span class="htv-card-sub">Kiểu XuCup: danh sách · flashcard · trắc nghiệm · từ cần ôn — 11.000 từ HSK 1–9, giọng Gemini</span></span>' +
        '<button type="button" class="htv-card-btn" id="ttcHtvCardBtn">▶ Vào học</button>';
      var bar = byId("ttcVocabRoomBar");
      if (bar && bar.parentNode === journey) journey.insertBefore(card, bar.nextSibling);
      else if (journey.firstElementChild) journey.insertBefore(card, journey.firstElementChild.nextSibling);
      else journey.appendChild(card);
      byId("ttcHtvCardBtn").addEventListener("click", openOverlay);
    }
    var picker = journey.querySelector("[data-vr-picker]");
    if (picker && !picker.querySelector("[data-htv-game]")) {
      var tile = document.createElement("button");
      tile.type = "button";
      tile.className = "ttc-vr-game";
      tile.setAttribute("data-htv-game", "hoctuvung");
      tile.innerHTML =
        '<span class="ttc-vr-gico" aria-hidden="true">📚</span>' +
        '<span><span class="ttc-vr-gname">Học từ vựng</span>' +
        '<span class="ttc-vr-gsub">Danh sách · Flashcard · Trắc nghiệm kiểu XuCup</span></span>';
      tile.addEventListener("click", openOverlay);
      picker.insertBefore(tile, picker.firstChild);
    }
    buildOverviewToggle();
    buildTypeEntry();
    return true;
  }
  /* ================= TỔNG QUÁT + LOẠI TỪ — FULL MÀN HÌNH =================
     Anh Huy chốt 2026-11-25: nút "Xem tổng quát từ vựng" phải bật FULL MÀN
     HÌNH như mục Học từ vựng (xổ tại chỗ ra y hệt ban đầu = thừa); hàng nút
     LOẠI TỪ để riêng, mỗi nút cũng mở full màn hình độc lập: vào 1 loại ->
     chọn HSK 1–9 (kèm số từ từng cấp) -> học luôn trong đó (Danh sách ·
     Flashcard · Trắc nghiệm). 2 hàng gốc #otter2HskLevelRow/#otter2TypeRow
     ẩn hẳn cho gọn; chọn cấp trong màn Tổng quát vẫn bấm nút vòng tròn THẬT
     của engine nên cổng đăng nhập/tiến độ giữ nguyên 100%. Loại từ dùng
     đúng 5 loại + đúng cách khớp của engine (wordMatchesType). */
  var TYPE_NAMES = ["Động từ", "Danh từ", "Tính từ", "Đại từ", "Số từ"];
  function normTypeTok(s) { return String(s || "").toLocaleLowerCase("vi").replace(/\s+/g, " ").trim(); }
  function typeMatches(w, type) {
    var raw = String(w.t || "").trim();
    if (!raw) return false;
    var wanted = normTypeTok(type);
    return raw.split(/[\/,;|]+/).some(function (item) {
      var n = normTypeTok(item);
      return n === wanted || n.indexOf(wanted + " ") === 0;
    });
  }
  var _typeCounts = null; /* {type: {1..9: n, total: n}} */
  function typeCounts() {
    if (_typeCounts) return _typeCounts;
    var out = {}, lv;
    TYPE_NAMES.forEach(function (t) { out[t] = { total: 0 }; for (lv = 1; lv <= 9; lv++) out[t][lv] = 0; });
    bankWords().forEach(function (w) {
      var l = Number(w.hsk);
      if (!(l >= 1 && l <= 9)) return;
      TYPE_NAMES.forEach(function (t) { if (typeMatches(w, t)) { out[t][l]++; out[t].total++; } });
    });
    _typeCounts = out;
    return out;
  }
  var _typePacks = {}; /* "type|level" -> [words] */
  function typePack(type, level) {
    var k = type + "|" + level;
    if (_typePacks[k]) return _typePacks[k];
    var out = packFor(level).filter(function (w) { return typeMatches(w, type); });
    _typePacks[k] = out;
    return out;
  }
  function roomPracticeOn() {
    var pk = document.querySelector("[data-vr-picker]");
    return !!(pk && window.getComputedStyle(pk).display !== "none");
  }
  function hideOldRows() {
    var lr = byId("otter2HskLevelRow"), tr = byId("otter2TypeRow");
    if (lr && lr.style.display !== "none") lr.style.display = "none";
    if (tr && tr.style.display !== "none") tr.style.display = "none";
  }
  function paintRoomEntries() {
    var prac = roomPracticeOn();
    ["ttcOverviewBtn", "ttcTypeEntry"].forEach(function (id) {
      var el = byId(id);
      if (el) el.style.display = prac ? "none" : "";
    });
  }

  /* ---- nút "Xem tổng quát từ vựng" ở Phòng từ vựng -> mở full màn hình ---- */
  function buildOverviewToggle() {
    var lr = byId("otter2HskLevelRow");
    if (!lr || !lr.parentNode) return false;
    hideOldRows();
    if (!byId("ttcOverviewBtn")) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "htv-overview-btn";
      btn.id = "ttcOverviewBtn";
      btn.innerHTML = '<span>📋 Xem tổng quát từ vựng <span class="htv-ov-sub">· toàn cảnh kho từ, mở full màn hình</span></span><span class="htv-ov-chev">Mở ➜</span>';
      btn.addEventListener("click", openOvOverlay);
      lr.parentNode.insertBefore(btn, lr);
    }
    paintRoomEntries();
    return true;
  }

  /* ---- 1 nút "Loại từ" duy nhất ở Phòng từ vựng -> mở hub full màn hình ----
     (anh Huy chốt bước 3, 2026-11-25: 5 nút loại từ gộp thành 1 nút "Loại từ";
     nhấn vào mở toàn màn hình chọn loại, nhấn 1 loại mở HSK 1–9 để chọn) */
  function buildTypeEntry() {
    var anchor = byId("ttcOverviewBtn") || byId("otter2HskLevelRow");
    if (!anchor || !anchor.parentNode) return false;
    if (!byId("ttcTypeEntry")) {
      var wrap = document.createElement("div");
      wrap.id = "ttcTypeEntry";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "htv-overview-btn";
      btn.id = "ttcTypeEntryBtn";
      btn.innerHTML = '<span>🏷 Loại từ <span class="htv-ov-sub">· 5 loại — mở full màn hình, chọn loại rồi chọn cấp HSK 1–9</span></span><span class="htv-ov-chev">Mở ➜</span>';
      btn.addEventListener("click", openTypeHub);
      wrap.appendChild(btn);
      anchor.parentNode.insertBefore(wrap, anchor.nextSibling);
    }
    paintRoomEntries();
    return true;
  }

  /* ---- hub LOẠI TỪ (full màn hình): chọn 1 loại ---- */
  function buildTypeHub() {
    if (byId("ttcTypeHubOverlay")) return;
    ensureStyle();
    var counts = typeCounts();
    var ov = document.createElement("div");
    ov.id = "ttcTypeHubOverlay";
    ov.hidden = true;
    ov.innerHTML =
      '<div class="htv-wrap"><div class="htv-panel">' +
      '<button type="button" class="htv-close" id="hubClose">✕ Đóng</button>' +
      '<div class="htv-title">🏷 Loại từ <small>· chọn 1 loại để mở HSK 1–9</small></div>' +
      '<button type="button" class="htv-back" id="hubBack">← Phòng từ vựng</button>' +
      '<div class="htv-hub-list" id="hubList">' + TYPE_NAMES.map(function (t) {
        return '<button type="button" class="htv-hub-row" data-hub-type="' + esc(t) + '">' +
          '<span><span class="htv-hub-name">' + esc(t) + '</span><br><span class="htv-hub-n">' + counts[t].total + " từ trong kho HSK 1–9</span></span>" +
          '<span class="htv-hub-chev">➜</span></button>';
      }).join("") + "</div>" +
      "</div></div>";
    document.body.appendChild(ov);
    byId("hubClose").addEventListener("click", closeTypeHub);
    byId("hubBack").addEventListener("click", closeTypeHub);
    byId("hubList").addEventListener("click", function (e) {
      var b = e.target.closest("[data-hub-type]"); if (!b) return;
      openTypeOverlay(b.getAttribute("data-hub-type"), true);
    });
  }
  function openTypeHub() {
    buildTypeHub();
    var ov = byId("ttcTypeHubOverlay");
    ov.hidden = false;
    document.body.style.overflow = "hidden";
    ov.scrollTop = 0;
  }
  function closeTypeHub() {
    var ov = byId("ttcTypeHubOverlay");
    if (ov) ov.hidden = true;
    if (!S.open && !T.open) document.body.style.overflow = "";
  }

  /* ---- màn hình TỔNG QUÁT (full màn hình) ----
     Anh Huy chốt rõ (2026-11-25): "Xem tổng quát" CHÍNH LÀ DANH SÁCH LƯỚI
     THẺ cũ của thichtiengtrung vốn có từ đầu (lưới #otter2Hsk1Cards trong
     Phòng từ vựng) — KHÔNG phải danh sách kiểu XuCup lắp vào. Màn này bê
     NGUYÊN cụm lưới thẻ THẬT của web vào full màn hình (dời node thật, đóng
     màn thì trả về chỗ cũ): thẻ, nút nghe đọc, đánh dấu đã học... đều là
     của web, chạy y nguyên. Chip cấp bấm qua nút cấp THẬT của web nên cổng
     đăng nhập/Premium vẫn do web xử lý. Nút "⬆ Từ số 1" ở ngay trong màn. */
  var OV = { open: false, level: 1, paintedLevel: 0, moved: false, home: null, next: null };
  function ovGridBox() { return byId("otter2Hsk1Cards"); }
  function ovTitleLevel() {
    var t = byId("otter2Hsk1Title");
    if (t) { var m = /HSK\s*(\d)/.exec(t.textContent || ""); if (m) return Number(m[1]); }
    return 0;
  }
  function ovPaintChips() {
    var chips = byId("ovChips"); if (!chips) return;
    var cur = ovTitleLevel() || OV.level;
    OV.level = cur;
    if (OV.paintedLevel === cur && chips.children.length) { ovPaintCount(); return; }
    OV.paintedLevel = cur;
    var h = "";
    for (var lv = 1; lv <= 9; lv++) {
      h += '<button type="button" class="htv-chip' + (lv === cur ? " on" : "") + '" data-ov-level="' + lv + '">HSK ' + lv + " · " + levelCount(lv) + (levelLocked(lv) ? " 🔒 học" : "") + "</button>";
    }
    chips.innerHTML = h;
    ovPaintCount();
  }
  function ovPaintCount() {
    var count = byId("ovCount"); if (!count) return;
    var box = ovGridBox();
    var n = box ? box.children.length : 0;
    var empty = byId("ovEmpty");
    if (empty) empty.hidden = n > 0;
    count.textContent = n
      ? "Lưới thẻ HSK " + OV.level + " · " + n + " thẻ — lưới cũ của web, kéo xuống xem tiếp"
      : "Chạm 1 cấp ở trên để mở lưới thẻ của cấp đó";
  }
  function ovMoveIn() {
    var box = ovGridBox(), slot = byId("ovGridSlot");
    if (!box || !slot || OV.moved) return;
    OV.home = box.parentNode; OV.next = box.nextSibling;
    slot.appendChild(box);
    OV.moved = true;
  }
  function ovMoveBack() {
    var box = ovGridBox();
    if (!box || !OV.moved) return;
    if (OV.home) {
      if (OV.next && OV.next.parentNode === OV.home) OV.home.insertBefore(box, OV.next);
      else OV.home.appendChild(box);
    }
    OV.moved = false; OV.home = null; OV.next = null;
  }
  /* Nút bật/tắt pinyin NGAY TRONG màn Tổng quát (Anh Huy báo 2026-12-07:
     trước đây nút này chỉ có ở ngoài Phòng từ vựng — "nó đang bị ở bên
     ngoài"). Trạng thái pinyin là state.pinyinOn của engine lưới thẻ
     (window.otter2HskVocab / otter2Hsk1, chỉ sống trong RAM, mặc định
     MỞ, KHÔNG lưu localStorage); thẻ ẩn pinyin bằng class is-pinyin-off
     (CSS ở otter2-hsk1.css). Nút trong màn uỷ thác cho nút THẬT bên
     ngoài (#otter2Hsk1PinyinToggle) bấm hộ → 1 nguồn trạng thái duy
     nhất, nhãn 2 nút luôn khớp, lưới dựng lại tại chỗ kể cả khi node
     lưới đang nằm trong overlay. */
  function ovPinyinOn() {
    var st = window.otter2HskVocab || window.otter2Hsk1;
    return st ? !!st.pinyinOn : true;
  }
  function ovSyncPinyinBtn() {
    var b = byId("ovPinyinToggle"); if (!b) return;
    var on = ovPinyinOn();
    b.textContent = on ? "pinyin：mở" : "pinyin：đóng";
    b.setAttribute("aria-pressed", on ? "true" : "false");
  }
  function ovTogglePinyin() {
    var real = byId("otter2Hsk1PinyinToggle");
    if (real) { real.click(); ovSyncPinyinBtn(); return; }
    /* Dự phòng (nút ngoài chưa được bind): lật state + class tay. */
    var st = window.otter2HskVocab || window.otter2Hsk1;
    if (st) {
      st.pinyinOn = !st.pinyinOn;
      var box = ovGridBox();
      if (box) Array.prototype.forEach.call(box.children, function (c) {
        c.classList.toggle("is-pinyin-off", !st.pinyinOn);
      });
    }
    ovSyncPinyinBtn();
  }
  /* ---- Tìm / nhảy tới từ NGAY TRONG màn Tổng quát (anh Huy báo
     2026-12-07: panel học chính có ô "Số · No" + "▶️ Từ số này" mà màn
     Tổng quát không có gì để tìm — xem lưới HSK 5 · 1600 thẻ không nhảy
     tới từ đang học được).
     Thẻ của lưới web: <article class="otter2-hsk1-card"
     data-otter2-idx="i">, nhãn "HSK L · i+1" — số thứ tự = idx + 1.
     Engine lưới (inline index2.html) render TOÀN BỘ thẻ của cấp trong 1
     lần render(); vòng chờ dưới đây vẫn thử lại + thỉnh thoảng cuộn
     xuống đáy overlay để dự phòng mọi cơ chế render thêm khi cuộn. */
  function ovGridState() { return window.otter2HskVocab || window.otter2Hsk1; }
  function ovTotal() {
    var st = ovGridState();
    if (st && Array.isArray(st.currentList) && st.currentList.length) return st.currentList.length;
    var box = ovGridBox();
    if (box && box.children.length) return box.children.length;
    return levelCount(OV.level) || 0;
  }
  function ovFindCard(idx) {
    var box = ovGridBox(); if (!box) return null;
    return box.querySelector('[data-otter2-idx="' + idx + '"]') || box.children[idx] || null;
  }
  function ovNote(text) {
    ovPaintCount();
    var count = byId("ovCount");
    if (count && text) count.textContent = count.textContent + " — " + text;
  }
  var _ovFlashCard = null;
  /* Viền .ov-flash BỀN (bản trước tự tắt sau 2,5 giây nên dễ lỡ nhịp
     nhìn trên lưới cuộn dài — đo thật: cơ chế gắn class chạy đúng hết
     mà mắt vẫn không kịp thấy viền). Class giữ nguyên cho tới khi:
     nhảy lần mới (gỡ ở thẻ cũ), đổi cấp (ovPickLevel) hoặc đóng
     overlay (closeOvOverlay) — hai điểm sau gọi ovClearFlash(). */
  function ovFlash(card) {
    if (_ovFlashCard && _ovFlashCard !== card) _ovFlashCard.classList.remove("ov-flash");
    _ovFlashCard = card;
    card.classList.add("ov-flash");
  }
  function ovClearFlash() {
    if (_ovFlashCard) { _ovFlashCard.classList.remove("ov-flash"); _ovFlashCard = null; }
  }
  /* SỬA LẦN 2 (bản poll scrollTop trượt trên trang thật 5/5 lần):
     cuộn mượt tới thẻ xa chưa kịp đổi scrollTop trong 200–300ms đầu
     nên "đứng yên 2 nhịp" là DƯƠNG TÍNH GIẢ — viền tô ngay khi cuộn
     chưa chạy rồi cháy hết 2,5 giây giữa đường cuộn dài. Cách mới
     không phụ thuộc phần tử cuộn nào: ovJumpTo tô viền NGAY khi bấm,
     vòng poll này tra lại node theo idx mỗi 120ms, hễ thẻ đã vào
     khung nhìn thì bảo đảm class đang gắn (mất thì gắn lại + chạy
     lại giờ), và khi rect của thẻ đứng yên 3 nhịp liên tiếp trong
     khung nhìn thì ovFlash() lần cuối (khởi động lại 2,5 giây) rồi
     dừng. Poll tối đa 8 giây; _ovJumpSeq huỷ vòng chờ của lần bấm
     trước khi có lần bấm mới. */
  var _ovJumpSeq = 0;
  function ovFlashUntilSettled(seq, idx) {
    var ov = byId("ttcOvOverlay");
    var lastTop = null, lastLeft = null, stable = 0, waited = 0;
    var tick = function () {
      if (seq !== _ovJumpSeq) return;
      waited += 120;
      var card = ovFindCard(idx);
      if (card) {
        var r = card.getBoundingClientRect();
        var vr = ov ? ov.getBoundingClientRect()
          : { top: 0, left: 0, bottom: window.innerHeight, right: window.innerWidth };
        var inView = r.bottom > vr.top && r.top < vr.bottom &&
          r.right > vr.left && r.left < vr.right;
        if (inView) {
          if (!card.classList.contains("ov-flash")) ovFlash(card);
          if (lastTop !== null && Math.abs(r.top - lastTop) < 1 && Math.abs(r.left - lastLeft) < 1) stable++;
          else stable = 0;
          lastTop = r.top; lastLeft = r.left;
          if (stable >= 3) { ovFlash(card); return; }
        } else { stable = 0; lastTop = null; lastLeft = null; }
      }
      if (waited >= 8000) {
        var c2 = ovFindCard(idx);
        if (c2) ovFlash(c2);
        return;
      }
      setTimeout(tick, 120);
    };
    setTimeout(tick, 120);
  }
  function ovJumpTo(n, noteText) {
    var total = ovTotal();
    if (!total) { ovNote("Cấp này chưa có thẻ nào để nhảy tới"); return; }
    var target = Math.max(1, Math.min(total, Math.floor(n) || 1));
    var clamped = target !== n;
    var tries = 0;
    var seq = ++_ovJumpSeq;
    var attempt = function () {
      var card = ovFindCard(target - 1);
      if (card) {
        try { card.scrollIntoView({ block: "center", behavior: "smooth" }); }
        catch (e) { try { card.scrollIntoView(); } catch (e2) {} }
        ovNote(noteText || ("Đã tới từ số " + target + " · HSK " + OV.level +
          (clamped ? " (số nhập ngoài phạm vi — đã kẹp về từ " + target + ")" : "")));
        /* Tô viền NGAY khi bấm (như bản gốc) + vòng poll giữ/tô lại
           viền cho tới khi thẻ thật sự vào khung nhìn và đứng yên —
           xem ovFlashUntilSettled. */
        ovFlash(card);
        ovFlashUntilSettled(seq, target - 1);
        return;
      }
      tries++;
      if (tries > 24) { ovNote("Chưa thấy thẻ số " + target + " — kéo xuống thêm rồi thử lại nhé"); return; }
      if (tries % 3 === 0) { var ov = byId("ttcOvOverlay"); if (ov) ov.scrollTop = ov.scrollHeight; }
      setTimeout(attempt, 250);
    };
    attempt();
  }
  function ovJumpFromInput() {
    var inp = byId("ovJumpNum");
    var raw = inp ? String(inp.value || "") : "";
    var n = parseInt(raw, 10);
    if (raw === "" || isNaN(n)) {
      ovNote("Nhập số thứ tự của từ muốn tới vào ô Số nhé");
      if (inp) { try { inp.focus(); } catch (e) {} }
      return;
    }
    ovJumpTo(n);
  }
  /* Vị trí đang học của HTV lưu ở khoá "ttc_htv_pos_" + cấp (xem
     posKey()/savePos() của panel chính: chỉ số 0-based của từ đang
     đọc). Ở đây chỉ ĐỌC khoá của đúng cấp overlay đang xem — tuyệt
     đối không ghi/xoá khoá tiến độ. */
  function ovSavedPosFor(lv) {
    try { return Number(localStorage.getItem("ttc_htv_pos_" + lv) || 0) || 0; } catch (e) { return 0; }
  }
  function ovJumpToCurrent() {
    var lv = OV.level || ovTitleLevel() || 1;
    var pos = ovSavedPosFor(lv);
    if (pos > 0) ovJumpTo(pos + 1, "📍 Từ đang học của HSK " + lv + ": số " + (pos + 1));
    else ovJumpTo(1, "HSK " + lv + " chưa học từ nào — đang ở từ số 1");
  }
  function ovPickLevel(lv) {
    ovClearFlash();
    var btn = document.querySelector('#otter2HskLevelRow [data-otter2-hsk="' + lv + '"]');
    if (btn) btn.click();
    var ov = byId("ttcOvOverlay"); if (ov) ov.scrollTop = 0;
    setTimeout(function () { OV.paintedLevel = 0; ovPaintChips(); }, 700);
  }
  function buildOvOverlay() {
    if (byId("ttcOvOverlay")) return;
    ensureStyle();
    var ov = document.createElement("div");
    ov.id = "ttcOvOverlay";
    ov.hidden = true;
    ov.innerHTML =
      '<div class="htv-wrap"><div class="htv-panel">' +
      '<button type="button" class="htv-close" id="ovClose">✕ Đóng</button>' +
      '<div class="htv-title">📋 Tổng quát từ vựng <small>· lưới thẻ từ của web, full màn hình</small></div>' +
      '<button type="button" class="htv-back" id="ovBack">← Phòng từ vựng</button>' +
      '<div class="htv-chips" id="ovChips"></div>' +
      '<div class="htv-chips" style="margin-top:8px"><button type="button" class="htv-chip" id="ovPinyinToggle" aria-pressed="true">pinyin：mở</button></div>' +
      '<div class="htv-chips" style="margin-top:8px"><input id="ovJumpNum" class="htv-num ov-jump-num" type="number" min="1" placeholder="Số · No">' +
      '<button type="button" class="htv-chip" id="ovJumpGo">Tới từ này</button>' +
      '<button type="button" class="htv-chip" id="ovJumpPos">📍 Từ đang học</button></div>' +
      '<div class="htv-count" id="ovCount"></div>' +
      '<div id="ovGridSlot"></div>' +
      '<div class="htv-empty" id="ovEmpty" hidden>Chạm 1 cấp ở trên để mở lưới thẻ của cấp đó nha 🦦</div>' +
      "</div></div>";
    document.body.appendChild(ov);
    ov.addEventListener("scroll", syncTopBtn, { passive: true });
    byId("ovClose").addEventListener("click", closeOvOverlay);
    byId("ovBack").addEventListener("click", closeOvOverlay);
    byId("ovPinyinToggle").addEventListener("click", ovTogglePinyin);
    byId("ovJumpGo").addEventListener("click", ovJumpFromInput);
    byId("ovJumpPos").addEventListener("click", ovJumpToCurrent);
    byId("ovJumpNum").addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); ovJumpFromInput(); }
    });
    byId("ovChips").addEventListener("click", function (e) {
      var b = e.target.closest("[data-ov-level]"); if (!b) return;
      ovPickLevel(Number(b.getAttribute("data-ov-level")));
    });
  }
  function openOvOverlay() {
    if (!window.currentUser && !(typeof window.ttcOpenFreeNow === "function" && window.ttcOpenFreeNow())) {
      if (typeof window.otter2AccountOpenLogin === "function") { try { window.otter2AccountOpenLogin(); } catch (e) {} }
      alert("🔒 Học từ vựng là phần HỌC — vui lòng đăng ký hoặc đăng nhập tài khoản trước.\n\nTài khoản miễn phí học được HSK 1–2; HSK 3–9 dành cho Premium.\nTra từ vựng vẫn miễn phí cho mọi người, không cần tài khoản.");
      return;
    }
    buildOvOverlay();
    var ov = byId("ttcOvOverlay");
    ov.hidden = false;
    OV.open = true;
    document.body.style.overflow = "hidden";
    ov.scrollTop = 0;
    ovMoveIn();
    var box = ovGridBox();
    /* Đang lọc theo loại từ thì bỏ lọc để lưới hiện đủ cả cấp (nút "Tất cả"
       của web chỉ hiện khi đang lọc — clearType.hidden = !activeType). */
    var clearType = byId("otter2Hsk1ClearType");
    if (box && box.children.length && clearType && !clearType.hidden) clearType.click();
    if (!box || !box.children.length) ovPickLevel(OV.level || 1);
    OV.paintedLevel = 0;
    ovPaintChips();
    ovSyncPinyinBtn();
    syncTopBtn();
  }
  function closeOvOverlay() {
    ovClearFlash();
    ovMoveBack();
    var ov = byId("ttcOvOverlay");
    if (ov) ov.hidden = true;
    OV.open = false;
    if (!S.open && !T.open) document.body.style.overflow = "";
    syncTopBtn();
  }

  /* ---- màn hình LOẠI TỪ (full màn hình, độc lập từng loại) ---- */
  var T = { open: false, type: null, level: 1, mode: "list", fcIndex: 0, fcFlip: false, shown: 120, fromHub: false };
  function buildTypeOverlay() {
    if (byId("ttcTypeOverlay")) return;
    ensureStyle();
    var ov = document.createElement("div");
    ov.id = "ttcTypeOverlay";
    ov.hidden = true;
    ov.innerHTML =
      '<div class="htv-wrap"><div class="htv-panel">' +
      '<button type="button" class="htv-close" id="tyClose">✕ Đóng</button>' +
      '<div class="htv-title" id="tyTitle">🏷 Loại từ</div>' +
      '<button type="button" class="htv-back" id="tyBack">← Quay lại</button>' +
      '<div class="htv-chips" id="tyChips"></div>' +
      '<div class="htv-modes" id="tyModes" style="grid-template-columns:1fr 1fr 1fr">' +
      '<button type="button" class="htv-mode" data-ty-mode="list">📋 Danh sách</button>' +
      '<button type="button" class="htv-mode" data-ty-mode="flash">🃏 Flashcard</button>' +
      '<button type="button" class="htv-mode" data-ty-mode="quiz">❓ Trắc nghiệm</button>' +
      "</div>" +
      '<div class="htv-count" id="tyCount"></div>' +
      '<div id="tyBody"></div>' +
      "</div></div>";
    document.body.appendChild(ov);
    ov.addEventListener("scroll", syncTopBtn, { passive: true });
    byId("tyClose").addEventListener("click", closeTypeOverlay);
    byId("tyBack").addEventListener("click", function () {
      var backToHub = T.fromHub;
      closeTypeOverlay();
      if (backToHub) openTypeHub();
    });
    byId("tyChips").addEventListener("click", function (e) {
      var b = e.target.closest("[data-ty-level]"); if (!b) return;
      var lv = Number(b.getAttribute("data-ty-level"));
      var enter = function () {
        stopSpeak();
        T.level = lv; T.fcIndex = 0; T.fcFlip = false; T.shown = 120;
        paintType(); renderTypeBody();
      };
      if (lv >= 3 && S.access !== true && typeof window.checkPremiumAccess === "function") {
        Promise.resolve(window.checkPremiumAccess(lv)).then(function (ok) {
          if (ok) { enter(); refreshAccess().then(paintType); }
          else refreshAccess().then(paintType);
        }).catch(function () {});
        return;
      }
      enter();
    });
    byId("tyModes").addEventListener("click", function (e) {
      var b = e.target.closest("[data-ty-mode]"); if (!b) return;
      var m = b.getAttribute("data-ty-mode");
      if ((m === "flash" || m === "quiz") && levelLocked(T.level)
          && typeof window.checkPremiumAccess === "function") {
        // HỌC có cấu trúc ở HSK3-9: qua cổng Premium như module chính.
        Promise.resolve(window.checkPremiumAccess(T.level)).then(function (ok) {
          if (ok) { stopSpeak(); T.mode = m; T.fcFlip = false; paintType(); renderTypeBody(); refreshAccess().then(paintType); }
          else refreshAccess().then(paintType); // ở lại Danh sách
        }).catch(function () {});
        return;
      }
      stopSpeak();
      T.mode = m;
      T.fcFlip = false;
      paintType(); renderTypeBody();
    });
  }
  function paintType() {
    var counts = typeCounts();
    var title = byId("tyTitle");
    if (title) title.innerHTML = "🏷 " + esc(T.type || "Loại từ") + " <small>· " + (T.type ? counts[T.type].total : 0) + " từ trong kho HSK 1–9</small>";
    var chips = byId("tyChips");
    if (chips) {
      var h = "";
      for (var lv = 1; lv <= 9; lv++) {
        h += '<button type="button" class="htv-chip' + (lv === T.level ? " on" : "") + '" data-ty-level="' + lv + '">HSK ' + lv + " · " + (T.type ? counts[T.type][lv] : 0) + (levelLocked(lv) ? " 🔒 học" : "") + "</button>";
      }
      chips.innerHTML = h;
    }
    document.querySelectorAll("[data-ty-mode]").forEach(function (c) {
      c.classList.toggle("on", c.getAttribute("data-ty-mode") === T.mode);
    });
  }
  function openTypeOverlay(type, fromHub) {
    buildTypeOverlay();
    closeOvOverlay();
    closeTypeHub();
    T.fromHub = !!fromHub;
    T.type = type;
    T.open = true;
    var counts = typeCounts()[type] || { total: 0 };
    if (!counts[T.level]) {
      for (var lv = 1; lv <= 9; lv++) if (counts[lv]) { T.level = lv; break; }
    }
    T.mode = "list"; T.fcIndex = 0; T.fcFlip = false; T.shown = 120;
    var ov = byId("ttcTypeOverlay");
    ov.hidden = false;
    document.body.style.overflow = "hidden";
    paintType(); renderTypeBody();
    refreshAccess().then(paintType);
    ov.scrollTop = 0;
  }
  function closeTypeOverlay() {
    stopSpeak();
    var ov = byId("ttcTypeOverlay");
    if (ov) ov.hidden = true;
    T.open = false;
    if (!S.open) document.body.style.overflow = "";
    syncTopBtn();
  }
  function renderTypeBody() {
    var body = byId("tyBody"); if (!body) return;
    var count = byId("tyCount");
    var pool = typePack(T.type, T.level);
    if (T.mode === "flash") { if (count) count.textContent = ""; renderTypeFlash(body, pool); return; }
    if (T.mode === "quiz") { if (count) count.textContent = ""; renderTypeQuizStart(body, pool); return; }
    if (count) count.textContent = pool.length + " " + String(T.type || "").toLowerCase() + " · HSK " + T.level;
    if (!pool.length) {
      body.innerHTML = '<div class="htv-empty">Cấp này không có ' + esc(String(T.type || "").toLowerCase()) + " nào trong kho 😅<br>Chọn cấp khác nhé!</div>";
      return;
    }
    paintTypeRows(body, pool);
  }
  var _tyPainted = 0;
  function bindTypeRowEvents(scope, list) {
    scope.querySelectorAll("[data-htv-speak]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        var w = list[Number(b.getAttribute("data-htv-speak"))];
        if (w) speakWord(w);
      });
    });
    scope.querySelectorAll("[data-htv-speakex]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        var w = list[Number(b.getAttribute("data-htv-speakex"))];
        if (w && w.example) speak(dispH(w.example), "zh");
      });
    });
    scope.querySelectorAll("[data-htv-row]").forEach(function (r) {
      r.addEventListener("click", function () {
        var box = r.querySelector(".htv-exbox");
        if (box) { box.hidden = !box.hidden; r.classList.toggle("open", !box.hidden); }
      });
    });
    scope.querySelectorAll("[data-htv-star]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        var w = list[Number(b.getAttribute("data-htv-star"))];
        if (!w) return;
        var on = toggleStar(w);
        b.classList.toggle("on", on);
        b.textContent = on ? "★" : "☆";
        var rc = byId("htvReviewCount"); if (rc) rc.textContent = reviewCount();
      });
    });
    scope.querySelectorAll("[data-htv-detail]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        var w = list[Number(b.getAttribute("data-htv-detail"))];
        if (w) openWordDetail(w);
      });
    });
  }
  function wireTyMore(body, list) {
    var more = byId("tyMore");
    if (more) more.addEventListener("click", function () {
      T.shown = Math.min(T.shown + 120, list.length);
      appendTypeRows(body, list);
    });
  }
  function paintTypeRows(body, list) {
    var h = "", i;
    var n = Math.min(T.shown, list.length);
    for (i = 0; i < n; i++) h += rowHtml(list[i], i);
    if (n < list.length) h += '<button type="button" class="htv-more" id="tyMore">Xem thêm · More (' + (list.length - n) + " từ nữa)</button>";
    body.innerHTML = h;
    _tyPainted = n;
    bindTypeRowEvents(body, list);
    wireTyMore(body, list);
  }
  /* Giống appendRows của danh sách chính: chỉ append phần mới, không
     dựng lại toàn bộ (chống khựng khi cuộn/nạp thêm). */
  function appendTypeRows(body, list) {
    var n = Math.min(T.shown, list.length);
    if (!body || _tyPainted >= n) return;
    var old = byId("tyMore"); if (old) old.remove();
    var h = "", i;
    for (i = _tyPainted; i < n; i++) h += rowHtml(list[i], i);
    if (n < list.length) h += '<button type="button" class="htv-more" id="tyMore">Xem thêm · More (' + (list.length - n) + " từ nữa)</button>";
    var tmp = document.createElement("div");
    tmp.innerHTML = h;
    bindTypeRowEvents(tmp, list);
    while (tmp.firstChild) body.appendChild(tmp.firstChild);
    _tyPainted = n;
    wireTyMore(body, list);
  }
  /* flashcard của màn loại từ */
  var _tyFcList = null, _tyFcKey = "";
  function renderTypeFlash(body, pool) {
    var key = T.type + "|" + T.level;
    if (_tyFcKey !== key || !_tyFcList) { _tyFcList = pool.slice(); _tyFcKey = key; T.fcIndex = 0; }
    var list = _tyFcList;
    if (!list.length) {
      body.innerHTML = '<div class="htv-empty">Chưa có từ nào để lật thẻ ở cấp này 🃏</div>';
      return;
    }
    if (T.fcIndex >= list.length) T.fcIndex = 0;
    var w = list[T.fcIndex];
    var star = isStar(w);
    var front =
      '<div class="htv-hz">' + esc(dispH(w.h)) + "</div>" +
      (S.hvOn && w.v ? '<div class="htv-hv" style="font-size:19px">[' + esc(String(w.v).toUpperCase()) + "]</div>" : "") +
      '<div class="htv-py" style="font-size:20px">' + esc(w.p) + "</div>" +
      (w.t ? '<div><span class="htv-type">' + esc(w.t) + "</span></div>" : "") +
      '<div class="htv-qz-sub">Chạm vào thẻ để xem nghĩa 👆</div>';
    var back =
      '<div class="htv-fc-mean">' + esc(w.m) + "</div>" +
      (w.example ? '<div class="htv-ex" style="text-align:left;font-size:15px">' + esc(dispH(w.example)) +
        (w.examplePinyin ? " · " + esc(w.examplePinyin) : "") +
        (w.exampleMeaning ? "<br>" + esc(w.exampleMeaning) : "") + "</div>" : "") +
      '<div class="htv-qz-sub">Chạm để lật lại 👆</div>';
    body.innerHTML =
      '<div class="htv-fc" id="tyFcCard">' + (T.fcFlip ? back : front) + "</div>" +
      '<div class="htv-fc-nav">' +
      '<button type="button" id="tyFcPrev">⬅ Trước</button>' +
      '<span class="htv-qz-sub">' + (T.fcIndex + 1) + " / " + list.length + "</span>" +
      '<button type="button" id="tyFcSpeak">🔊 Nghe</button>' +
      '<button type="button" id="tyFcStar">' + (star ? "★ Đã lưu" : "☆ Lưu ôn") + "</button>" +
      '<button type="button" id="tyFcShuffle">🔀 Trộn</button>' +
      '<button type="button" id="tyFcNext">Tiếp ➡</button>' +
      "</div>" +
      '<button type="button" class="htv-detailbtn htv-detailbtn-fc" id="tyFcDetail">💬 Chi tiết &amp; góp ý</button>';
    byId("tyFcCard").addEventListener("click", function () { T.fcFlip = !T.fcFlip; renderTypeFlash(body, pool); });
    byId("tyFcDetail").addEventListener("click", function () { openWordDetail(w); });
    byId("tyFcPrev").addEventListener("click", function () { T.fcIndex = (T.fcIndex - 1 + list.length) % list.length; T.fcFlip = false; renderTypeFlash(body, pool); });
    byId("tyFcNext").addEventListener("click", function () { T.fcIndex = (T.fcIndex + 1) % list.length; T.fcFlip = false; renderTypeFlash(body, pool); });
    byId("tyFcSpeak").addEventListener("click", function () { speakWord(w); });
    byId("tyFcStar").addEventListener("click", function () { toggleStar(w); var rc = byId("htvReviewCount"); if (rc) rc.textContent = reviewCount(); renderTypeFlash(body, pool); });
    byId("tyFcShuffle").addEventListener("click", function () {
      _tyFcList = shuffle(_tyFcList || list);
      T.fcIndex = 0; T.fcFlip = false;
      renderTypeFlash(body, pool);
    });
  }
  /* trắc nghiệm của màn loại từ (dùng lại bộ sinh câu hỏi của Học từ vựng) */
  var TQZ = null;
  function renderTypeQuizStart(body, pool) {
    body.innerHTML =
      '<div class="htv-empty" style="text-align:left;padding:10px 4px">' +
      "<b style='font-size:17px;color:" + NAVY + "'>❓ Trắc nghiệm " + esc(T.type || "") + " · HSK " + T.level + "</b><br>" +
      "10 câu từ các " + esc(String(T.type || "").toLowerCase()) + " của cấp này · 3 dạng: chọn nghĩa · chọn chữ · điền khuyết.<br>" +
      "Không bấm giờ, chọn là biết đúng/sai ngay. Từ sai tự vào ⭐ Từ cần ôn.</div>" +
      '<button type="button" class="htv-qz-next" id="tyQzStart" style="width:100%">▶ Bắt đầu</button>';
    byId("tyQzStart").addEventListener("click", function () {
      var qs = buildRound(pool, packFor(T.level));
      if (qs.length < 4) { toast("Chưa đủ dữ kiện để tạo vòng trắc nghiệm 😅"); return; }
      TQZ = { qs: qs, idx: 0, score: 0, missed: [] };
      renderTypeQuizQ();
    });
  }
  function renderTypeQuizQ() {
    var body = byId("tyBody"); if (!body || !TQZ) return;
    var q = TQZ.qs[TQZ.idx], w = q.w;
    var prompt = "";
    if (q.type === "meaning") {
      prompt = '<div class="htv-qz-sub">Từ này nghĩa là gì?</div><div class="htv-qz-big">' + esc(dispH(w.h)) +
        '</div><div class="htv-qz-sub">' + esc(w.p) + (w.t ? " · " + esc(w.t) : "") + "</div>";
    } else if (q.type === "word") {
      prompt = '<div class="htv-qz-sub">Nghĩa này là của từ nào?</div><div class="htv-qz-prompt">' + esc(w.m) + "</div>";
    } else {
      prompt = '<div class="htv-qz-sub">Điền từ đúng vào chỗ trống:</div><div class="htv-qz-prompt">' + esc(q.blanked) + "</div>" +
        (w.exampleMeaning ? '<div class="htv-qz-sub">' + esc(w.exampleMeaning) + "</div>" : "");
    }
    var opts = q.opts.map(function (o, i) {
      return '<button type="button" class="htv-qz-opt" data-ty-opt="' + i + '">' + esc(o.txt) + "</button>";
    }).join("");
    body.innerHTML =
      '<div class="htv-qz-sub">Câu ' + (TQZ.idx + 1) + " / " + TQZ.qs.length + " · Đúng: " + TQZ.score + "</div>" +
      prompt + '<div class="htv-qz-opts">' + opts + "</div>" +
      '<div class="htv-qz-fb" id="tyQzFb"></div>' +
      '<div class="htv-qz-bar"><span></span><button type="button" class="htv-qz-next" id="tyQzNext" hidden>' +
      (TQZ.idx + 1 >= TQZ.qs.length ? "Xem kết quả 🏁" : "Câu tiếp ➡") + "</button></div>";
    body.querySelectorAll("[data-ty-opt]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (q.picked >= 0) return;
        var i = Number(b.getAttribute("data-ty-opt"));
        q.picked = i;
        var ok = q.opts[i].ok;
        if (ok) TQZ.score++;
        else { TQZ.missed.push(w); addMissed(w); }
        body.querySelectorAll("[data-ty-opt]").forEach(function (x, xi) {
          x.disabled = true;
          if (q.opts[xi].ok) x.classList.add("ok");
          else if (xi === i) x.classList.add("bad");
        });
        var fb = byId("tyQzFb");
        fb.className = "htv-qz-fb show " + (ok ? "ok" : "bad");
        fb.innerHTML = (ok ? "✅ Đúng rồi! " : "❌ Chưa đúng. ") + quizExplain(w);
        var rc = byId("htvReviewCount"); if (rc) rc.textContent = reviewCount();
        var nx = byId("tyQzNext"); if (nx) nx.hidden = false;
        speak(w.h, "zh");
      });
    });
    var nx = byId("tyQzNext");
    if (nx) nx.addEventListener("click", function () {
      TQZ.idx++;
      if (TQZ.idx >= TQZ.qs.length) renderTypeQuizEnd(); else renderTypeQuizQ();
    });
  }
  function renderTypeQuizEnd() {
    var body = byId("tyBody"); if (!body || !TQZ) return;
    var total = TQZ.qs.length;
    var missedHtml = "";
    if (TQZ.missed.length) {
      missedHtml = '<div style="margin-top:12px"><b>Từ cần ôn lại:</b>' +
        TQZ.missed.map(function (w) {
          return '<div class="htv-ex" style="font-size:15px">• <b>' + esc(dispH(w.h)) + "</b> " + esc(w.p) + " — " + esc(w.m) + "</div>";
        }).join("") + "</div>";
    }
    body.innerHTML =
      '<div class="htv-qz-score">🏁 ' + TQZ.score + " / " + total + "</div>" +
      '<div class="htv-empty" style="padding:4px">' +
      (TQZ.score === total ? "Xuất sắc! Đúng hết luôn 🎉" :
        TQZ.score >= total * 0.7 ? "Khá lắm! Ôn lại mấy từ sai là chắc bài 💪" :
          "Không sao, từ sai đã vào ⭐ Từ cần ôn — luyện lại là nhớ ngay 🌱") + "</div>" +
      missedHtml +
      '<div class="htv-qz-bar">' +
      (TQZ.missed.length ? '<button type="button" class="htv-playbtn" id="tyQzRetry">🔁 Luyện lại từ sai</button>' : "<span></span>") +
      '<button type="button" class="htv-qz-next" id="tyQzAgain">↻ Vòng mới</button></div>' +
      '<button type="button" class="htv-more" id="tyQzToList">📋 Về danh sách</button>';
    var rt = byId("tyQzRetry");
    if (rt) rt.addEventListener("click", function () {
      var qs = buildRound(TQZ.missed.slice(), packFor(T.level));
      if (qs.length < 1) { toast("Chưa đủ dữ kiện để luyện lại 😅"); return; }
      TQZ = { qs: qs, idx: 0, score: 0, missed: [] };
      renderTypeQuizQ();
    });
    byId("tyQzAgain").addEventListener("click", function () {
      var pool = typePack(T.type, T.level);
      var qs = buildRound(pool, packFor(T.level));
      if (qs.length < 4) { toast("Chưa đủ dữ kiện để tạo vòng mới 😅"); return; }
      TQZ = { qs: qs, idx: 0, score: 0, missed: [] };
      renderTypeQuizQ();
    });
    byId("tyQzToList").addEventListener("click", function () {
      T.mode = "list";
      paintType(); renderTypeBody();
    });
  }
  /* ================= CHI TIẾT TỪ + GÓP Ý (Đợt 0 — kho từ giàu) =================
     Panel phủ trong trang (không dùng Fullscreen API của hệ điều hành),
     gom mọi mục của một từ theo đúng thứ tự: đầu mục · Nghĩa · Giải
     thích · Ví dụ · Bộ thành phần/Bộ thủ · Phồn thể · Từ ghép · các
     mục rich nạp lười theo cấp (ghi chú cách dùng · mẹo ghi nhớ · từ
     cận nghĩa) · GÓP Ý ở cuối.
     LUẬT (anh Huy chốt 2026-11-30): TRA CỨU LÀ MỞ CHO MỌI NGƯỜI ở mọi
     cấp HSK1–9 — panel này KHÔNG gắn bất kỳ cổng điều kiện nào. Chỉ
     hành động ghi (đăng bình luận / thích / báo cáo) mới cần ĐĂNG NHẬP
     để chống spam; khách chưa đăng nhập được đọc hết, khi bấm ghi thì
     mời đăng nhập bằng module tài khoản sẵn có của web. */

  /* ---- chuẩn hoá từ loại CHỈ ĐỂ HIỂN THỊ trong panel (không sửa kho) ----
     Trường t thô của kho có 174 biến thể thật (Việt/Trung/Anh lẫn lộn,
     hoa/thường khác nhau, nhiều loại ghép bằng "/" ";" "|"). Ánh xạ
     từng mẩu về ~14 nhãn gọn; nhãn chung chung "Từ vựng" -> không hiện. */
  var WD_POS_TOKEN = {
    "động từ": "Động từ", "动词": "Động từ", "v": "Động từ",
    "động từ năng nguyện": "Động từ",
    "danh từ": "Danh từ", "名词": "Danh từ", "n": "Danh từ",
    "danh từ thời gian": "Danh từ", "danh từ riêng": "Danh từ",
    "tính từ": "Tính từ", "形容词": "Tính từ", "adj": "Tính từ",
    "phó từ": "Phó từ", "副词": "Phó từ", "adv": "Phó từ", "trạng từ": "Phó từ",
    "đại từ": "Đại từ", "đại từ nghi vấn": "Đại từ", "đại từ chỉ định": "Đại từ",
    "đại từ chỉ nơi chốn": "Đại từ", "định từ": "Đại từ",
    "số từ": "Số từ", "số lượng từ": "Số từ",
    "lượng từ": "Lượng từ", "mw": "Lượng từ",
    "giới từ": "Giới từ", "介词": "Giới từ",
    "liên từ": "Liên từ", "conj": "Liên từ",
    "trợ từ": "Trợ từ", "助词": "Trợ từ", "part": "Trợ từ", "trợ tố": "Trợ từ",
    "thán từ": "Thán từ", "叹词": "Thán từ",
    "thành ngữ": "Cụm cố định/Thành ngữ", "cụm từ": "Cụm cố định/Thành ngữ",
    "cụm động từ": "Cụm cố định/Thành ngữ", "cụm phó từ": "Cụm cố định/Thành ngữ",
    "cụm giới từ": "Cụm cố định/Thành ngữ", "phrase": "Cụm cố định/Thành ngữ",
    "phương vị từ": "Phương vị từ", "danh từ phương vị": "Phương vị từ", "phương vị": "Phương vị từ"
  };
  function wdPosLabel(w) {
    var raw = String((w && w.t) || "").trim();
    if (!raw) return "";
    var out = [], seen = {};
    raw.split(/[\/,;|]+/).forEach(function (tok) {
      var key = normTypeTok(tok);
      if (!key || key === "từ vựng") return;
      var label = WD_POS_TOKEN[key] || "Từ loại khác";
      if (!seen[label]) { seen[label] = 1; out.push(label); }
    });
    return out.join(" · ");
  }

  /* ---- dữ liệu rich: nạp lười assets/index2/otter2-rich-hsk<N>.js ----
     Định dạng: window.OTTER2_RICH[N][entry_id] = {examples:[{zh,py,vi}],
     usage, mnemonic, synonyms:[entry_id]}. File chưa có -> panel vẫn
     hiện đủ phần dữ liệu kho, chỉ ẩn các mục rich. Cache theo cấp. */
  var _wdRichState = {}, _wdRichWaiters = {};
  function wdRichFor(w) {
    var all = window.OTTER2_RICH;
    if (!all || !all[Number(w.hsk)]) return null;
    return all[Number(w.hsk)][wordKey(w)] || null;
  }
  function wdLoadRich(level, done) {
    level = Number(level);
    if (!level || (window.OTTER2_RICH && window.OTTER2_RICH[level])) { done(); return; }
    if (_wdRichState[level] === "done") { done(); return; }
    if (_wdRichState[level] === "loading") {
      (_wdRichWaiters[level] = _wdRichWaiters[level] || []).push(done);
      return;
    }
    _wdRichState[level] = "loading";
    var finish = function () {
      _wdRichState[level] = "done";
      var q = _wdRichWaiters[level] || [];
      delete _wdRichWaiters[level];
      done();
      q.forEach(function (fn) { fn(); });
    };
    var sc = document.createElement("script");
    sc.src = "assets/index2/otter2-rich-hsk" + level + ".js";
    sc.onload = finish;
    sc.onerror = finish;
    document.head.appendChild(sc);
  }

  /* ---- từ ghép: suy từ chính kho — các từ khác chứa chữ Hán của từ này ---- */
  var _wdCompoundCache = {};
  function wdCompounds(w) {
    var key = wordKey(w);
    if (_wdCompoundCache[key]) return _wdCompoundCache[key];
    var hz = String(w.h || ""), out = [];
    if (hz) {
      bankWords().forEach(function (x) {
        if (!x || !x.h || x === w || wordKey(x) === key) return;
        if (x.h.indexOf(hz) >= 0) out.push(x);
      });
      out.sort(function (a, b) {
        return (a.h.length - b.h.length) || (Number(a.hsk) - Number(b.hsk));
      });
      out = out.slice(0, 8);
    }
    _wdCompoundCache[key] = out;
    return out;
  }

  /* ---- đọc chữ Hán: ưu tiên window.say sẵn có của web, rớt về giọng của module ---- */
  function wdSay(text) {
    text = String(text || "").trim();
    if (!text) return;
    if (typeof window.say === "function") {
      try { window.say(text); return; } catch (e) {}
    }
    speak(text, "zh");
  }

  function wdRelTime(iso) {
    var t = Date.parse(iso || "");
    if (isNaN(t)) return "";
    var s = Math.max(0, Math.floor((Date.now() - t) / 1000));
    if (s < 60) return "vừa xong";
    var m = Math.floor(s / 60);
    if (m < 60) return m + " phút trước";
    var h = Math.floor(m / 60);
    if (h < 24) return h + " giờ trước";
    var d = Math.floor(h / 24);
    if (d < 30) return d + " ngày trước";
    var mo = Math.floor(d / 30);
    if (mo < 12) return mo + " tháng trước";
    return Math.floor(mo / 12) + " năm trước";
  }

  /* ---- mời đăng nhập bằng module tài khoản sẵn có (chỉ cho hành động ghi) ---- */
  function wdRequireLogin() {
    if (window.ttcApi && typeof window.ttcApi.getToken === "function" && window.ttcApi.getToken()) return true;
    toast("Đăng nhập để tham gia góp ý nhé 🦦");
    if (typeof window.otter2AccountOpenLogin === "function") { window.otter2AccountOpenLogin(); return false; }
    var b = byId("otter2OpenLoginBtn");
    if (b) b.click();
    return false;
  }

  /* ---- khung panel ---- */
  var WD = { open: false, word: null, compounds: [], examples: [], comments: [], offset: 0, hasMore: false, loading: false, loaded: false, error: false, history: [] };
  var _wdStyleDone = false;
  function ensureDetailStyle() {
    if (_wdStyleDone) return; _wdStyleDone = true;
    var css = [
      "#ttcWordDetailOverlay{position:fixed;inset:0;background:#eef1f6;z-index:12085;overflow-y:auto;-webkit-overflow-scrolling:touch}",
      "#ttcWordDetailOverlay .htv-panel{padding-bottom:150px}",
      ".htv-detailbtn{border:1px solid #cfe0f4;background:#eef5fd;color:#0b5ed7;border-radius:999px;padding:6px 12px;font-size:13.5px;font-weight:700;cursor:pointer;white-space:nowrap}",
      ".htv-detailbtn-fc{display:block;width:100%;margin-top:10px;padding:12px;font-size:15px}",
      ".wd-head{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin-top:2px}",
      ".wd-hz{font-size:44px;font-weight:900;color:#101c2c;line-height:1.1}",
      ".wd-sub{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:6px}",
      ".wd-py{color:#1565c0;font-size:19px;font-weight:700}",
      ".wd-sec{margin-top:18px;border-top:1px solid #edf0f5;padding-top:12px}",
      ".wd-sec-t{font-size:16px;font-weight:900;color:" + NAVY + ";margin-bottom:8px}",
      ".wd-mean{font-size:16.5px;color:#22314a;line-height:1.45;margin:2px 0}",
      ".wd-text{font-size:15.5px;color:#31445a;line-height:1.5}",
      ".wd-ex{background:#f7f9fc;border:1px solid #d8e0ec;border-radius:10px;padding:10px 12px;margin-top:8px}",
      ".wd-ex-h{font-size:19px;font-weight:700;color:#1d2a39;line-height:1.35}",
      ".wd-ex-p{color:#0a4d8c;font-weight:700;font-size:15.5px;margin-top:3px}",
      ".wd-ex-m{color:#31445a;font-size:15px;margin-top:3px;line-height:1.4}",
      ".wd-trad{font-size:26px;font-weight:800;color:#101c2c}",
      ".wd-chips{display:flex;flex-wrap:wrap;gap:8px}",
      ".wd-chip{border:1px solid #d8e0ec;background:#f8fafd;color:" + NAVY + ";border-radius:999px;padding:8px 13px;font-size:15px;font-weight:700;cursor:pointer}",
      ".wd-chip-p{color:#1565c0;font-weight:600;font-size:13.5px}",
      ".wd-textarea{width:100%;box-sizing:border-box;border:1px solid #d8e0ec;border-radius:12px;padding:11px 12px;font-size:15.5px;min-height:74px;background:#fbfcfe;color:" + NAVY + ";margin-top:10px}",
      ".wd-compose-row{display:flex;gap:9px;margin-top:9px}",
      ".wd-cmt{border:1px solid #e3e8f0;border-radius:14px;padding:11px 12px;margin-top:9px;background:#fff}",
      ".wd-cmt-head{display:flex;justify-content:space-between;gap:8px}",
      ".wd-cmt-name{font-weight:800;color:" + NAVY + ";font-size:14.5px}",
      ".wd-cmt-time{color:#8b98a9;font-size:12.5px;white-space:nowrap}",
      ".wd-cmt-body{font-size:15.5px;color:#22314a;line-height:1.45;margin-top:4px;white-space:pre-wrap;word-break:break-word}",
      ".wd-cmt-actions{display:flex;gap:8px;margin-top:8px;align-items:center}",
      ".wd-react{border:1px solid #d8e0ec;background:#f4f6fa;border-radius:999px;padding:5px 11px;font-size:13.5px;font-weight:700;cursor:pointer;color:#3d4f66}",
      ".wd-react.on{background:" + BLUE + ";border-color:" + BLUE + ";color:#fff}",
      ".wd-report{margin-left:auto;border:0;background:none;color:#8b98a9;font-size:12.5px;cursor:pointer;text-decoration:underline}",
      ".wd-empty{padding:16px 8px;text-align:center;color:#63738a;font-size:14.5px;line-height:1.5;background:#f7f9fc;border:1px dashed #d8e0ec;border-radius:12px;margin-top:6px}",
      ".wd-note{padding:12px 8px;text-align:center;color:#63738a;font-size:14px}"
    ].join("\n");
    var st = document.createElement("style");
    st.id = "ttcWordDetailStyle";
    st.textContent = css;
    document.head.appendChild(st);
  }
  function buildWordDetail() {
    if (byId("ttcWordDetailOverlay")) return;
    ensureDetailStyle();
    var ov = document.createElement("div");
    ov.id = "ttcWordDetailOverlay";
    ov.hidden = true;
    ov.innerHTML =
      '<div class="htv-wrap"><div class="htv-panel">' +
      '<button type="button" class="htv-close" id="wdClose">✕ Đóng</button>' +
      '<div class="htv-title">📖 Chi tiết từ <small>· Word detail</small></div>' +
      '<button type="button" class="htv-back" id="wdBack">← Quay lại</button>' +
      '<div id="wdBody"></div>' +
      "</div></div>";
    document.body.appendChild(ov);
    byId("wdClose").addEventListener("click", closeWordDetail);
    byId("wdBack").addEventListener("click", wdGoBack);
    byId("wdBody").addEventListener("click", wdOnBodyClick);
  }
  function openWordDetail(w, keepHistory) {
    if (!w) return;
    buildWordDetail();
    if (!keepHistory) WD.history = [];
    WD.word = w;
    WD.open = true;
    WD.comments = []; WD.offset = 0; WD.hasMore = false;
    WD.loading = false; WD.loaded = false; WD.error = false;
    var ov = byId("ttcWordDetailOverlay");
    ov.hidden = false;
    document.body.style.overflow = "hidden";
    renderWordDetail();
    wdRenderComposer();
    wdLoadComments(true);
    wdLoadRich(w.hsk, function () { if (WD.open && WD.word === w) wdFillRich(); });
    ov.scrollTop = 0;
  }
  function closeWordDetail() {
    var ov = byId("ttcWordDetailOverlay");
    if (ov) ov.hidden = true;
    WD.open = false;
    WD.history = [];
    if (!S.open && !T.open && !OV.open) document.body.style.overflow = "";
  }
  /* Điều hướng trong panel: bấm chip từ ghép / từ cận nghĩa thì xếp từ hiện tại
     vào chồng lịch sử để nút "← Quay lại" quay về đúng từ trước (trước đây nút
     này đóng luôn panel như nút Đóng). Hết lịch sử thì Quay lại = đóng panel. */
  function wdOpenLinked(w) {
    if (WD.word && w && WD.word !== w) WD.history.push(WD.word);
    openWordDetail(w, true);
  }
  function wdGoBack() {
    var prev = WD.history.pop();
    if (prev) openWordDetail(prev, true);
    else closeWordDetail();
  }
  /* Mở panel Chi tiết từ từ ngoài module (màn Tra từ vựng trong index2.html gọi theo entry_id) */
  window.ttcOpenWordDetailById = function (entryId) {
    var w = wordByKey(entryId);
    if (w) openWordDetail(w);
  };

  /* ---- dựng nội dung panel ---- */
  function wdSection(title, inner) {
    if (!inner) return "";
    return '<div class="wd-sec"><div class="wd-sec-t">' + title + "</div>" + inner + "</div>";
  }
  function wdExampleHtml(ex, i) {
    return '<div class="wd-ex">' +
      '<div class="wd-ex-h">' + esc(dispH(ex.zh)) +
      ' <button type="button" class="htv-spk" data-wd-say="' + i + '" aria-label="Nghe ví dụ">🔊</button></div>' +
      (ex.py ? '<div class="wd-ex-p">' + esc(ex.py) + "</div>" : "") +
      (ex.vi ? '<div class="wd-ex-m">' + esc(ex.vi) + "</div>" : "") +
      "</div>";
  }
  function renderWordDetail() {
    var w = WD.word; if (!w) return;
    var body = byId("wdBody"); if (!body) return;
    var pos = wdPosLabel(w);
    var hv = w.v ? '<span class="ttc-han-viet">[' + esc(String(w.v).toUpperCase()) + "]</span>" : "";
    var h = '<div class="wd-head">' +
      '<span class="wd-hz">' + esc(dispH(w.h)) + "</span>" + hv +
      '<button type="button" class="htv-spk" id="wdSpeakWord" aria-label="Nghe phát âm">🔊</button></div>' +
      '<div class="wd-sub"><span class="wd-py">' + esc(w.p) + "</span>" +
      (pos ? '<span class="htv-type">' + esc(pos) + "</span>" : "") +
      '<span class="htv-type">HSK ' + esc(w.hsk) + "</span></div>";
    /* Nghĩa: tách chuỗi m theo ";" thành từng dòng */
    var means = String(w.m || "").split(";").map(function (x) { return x.trim(); }).filter(Boolean);
    h += wdSection("📖 Nghĩa", means.map(function (x) {
      return '<div class="wd-mean">• ' + esc(x) + "</div>";
    }).join(""));
    if (w.explanation) {
      h += wdSection("💡 Giải thích", '<div class="wd-text">' + esc(w.explanation) + "</div>");
    }
    /* Ví dụ: câu sẵn có của kho trước; câu rich chắp thêm khi nạp xong */
    WD.examples = [];
    if (w.example) WD.examples.push({ zh: w.example, py: w.examplePinyin || "", vi: w.exampleMeaning || "" });
    h += wdSection("✍️ Ví dụ", '<div id="wdExamples">' +
      (WD.examples.length ? WD.examples.map(wdExampleHtml).join("") :
        '<div class="wd-text">Chưa có ví dụ cho từ này.</div>') + "</div>");
    /* Bộ thành phần + bộ thủ — chỉ hiện khi kho có dữ liệu */
    var comp = "";
    if (w.components) {
      comp += String(w.components).split("；").map(function (x) {
        return '<div class="wd-text">🧩 ' + esc(x.trim()) + "</div>";
      }).join("");
    }
    if (w.radical) comp += '<div class="wd-text">Bộ thủ: <b>' + esc(w.radical) + "</b></div>";
    if (comp) h += wdSection("🧩 Bộ thành phần · Bộ thủ", comp);
    /* Phồn thể: dùng hàm chuyển Giản->Phồn sẵn có của web, chỉ hiện khi khác bản giản thể */
    try {
      if (typeof window.__ttcTraditionalHanzi === "function") {
        var trad = window.__ttcTraditionalHanzi(String(w.h || ""));
        if (trad && trad !== String(w.h || "")) {
          h += wdSection("🀄 Phồn thể", '<div class="wd-trad">' + esc(trad) + "</div>");
        }
      }
    } catch (e) {}
    /* Từ ghép suy từ chính kho */
    var comps = wdCompounds(w);
    WD.compounds = comps;
    if (comps.length) {
      h += wdSection("🔗 Từ ghép", '<div class="wd-chips">' + comps.map(function (x, i) {
        return '<button type="button" class="wd-chip" data-wd-compound="' + i + '">' + esc(dispH(x.h)) +
          ' <span class="wd-chip-p">' + esc(x.p) + "</span></button>";
      }).join("") + "</div>");
    }
    /* Chỗ chờ các mục rich (ghi chú cách dùng · mẹo ghi nhớ · từ cận nghĩa) */
    h += '<div id="wdRich"></div>';
    /* GÓP Ý — cuối panel */
    h += '<div class="wd-sec"><div class="wd-sec-t">💬 Góp ý</div>' +
      '<div id="wdComposer"></div><div id="wdComments"></div></div>';
    body.innerHTML = h;
    var spk = byId("wdSpeakWord");
    if (spk) spk.addEventListener("click", function () { wdSay(w.h); });
  }
  function wdFillRich() {
    var w = WD.word; if (!w) return;
    var rich = wdRichFor(w);
    var box = byId("wdRich");
    if (box) {
      var h = "";
      if (rich) {
        if (rich.usage) h += wdSection("📌 Ghi chú cách dùng", '<div class="wd-text">' + esc(rich.usage) + "</div>");
        if (rich.mnemonic) h += wdSection("🧠 Mẹo ghi nhớ", '<div class="wd-text">' + esc(rich.mnemonic) + "</div>");
        if (Array.isArray(rich.synonyms) && rich.synonyms.length) {
          var chips = "";
          rich.synonyms.forEach(function (id) {
            var sw = wordByKey(String(id));
            if (!sw) return;
            chips += '<button type="button" class="wd-chip" data-wd-syn="' + esc(String(id)) + '">' + esc(dispH(sw.h)) +
              ' <span class="wd-chip-p">' + esc(sw.p) + "</span></button>";
          });
          if (chips) h += wdSection("🔁 Từ cận nghĩa", '<div class="wd-chips">' + chips + "</div>");
        }
      }
      box.innerHTML = h;
    }
    /* ví dụ rich: chắp thêm sau ví dụ sẵn có của kho */
    if (rich && Array.isArray(rich.examples) && rich.examples.length) {
      var exBox = byId("wdExamples");
      if (exBox) {
        var had = WD.examples.length > 0;
        rich.examples.forEach(function (ex) {
          if (ex && ex.zh) WD.examples.push({ zh: ex.zh, py: ex.py || "", vi: ex.vi || "" });
        });
        if (WD.examples.length) exBox.innerHTML = WD.examples.map(wdExampleHtml).join("");
        else if (!had) exBox.innerHTML = '<div class="wd-text">Chưa có ví dụ cho từ này.</div>';
      }
    }
  }

  /* ---- khối Góp ý ---- */
  function wdRenderComposer() {
    var box = byId("wdComposer"); if (!box) return;
    box.innerHTML =
      '<button type="button" class="htv-playbtn" id="wdAddBtn">✏️ Thêm bình luận</button>' +
      '<div id="wdComposeBox" hidden>' +
      '<textarea id="wdComposeText" class="wd-textarea" maxlength="500" placeholder="Nhập vào nghĩa, ví dụ, giải thích cho từ"></textarea>' +
      '<div class="wd-compose-row">' +
      '<button type="button" class="htv-qz-next" id="wdSendBtn">Đăng</button>' +
      '<button type="button" class="htv-playbtn" id="wdCancelBtn">Huỷ</button>' +
      "</div></div>";
  }
  function wdCommentHtml(c) {
    return '<div class="wd-cmt">' +
      '<div class="wd-cmt-head"><span class="wd-cmt-name">' + esc(c.name || "Học viên") + "</span>" +
      '<span class="wd-cmt-time">' + esc(wdRelTime(c.created_at)) + "</span></div>" +
      '<div class="wd-cmt-body">' + esc(c.body) + "</div>" +
      '<div class="wd-cmt-actions">' +
      '<button type="button" class="wd-react' + (c.my_reaction === "like" ? " on" : "") + '" data-wd-react="like" data-wd-cid="' + esc(c.id) + '">👍 ' + (c.like_count || 0) + "</button>" +
      '<button type="button" class="wd-react' + (c.my_reaction === "dislike" ? " on" : "") + '" data-wd-react="dislike" data-wd-cid="' + esc(c.id) + '">👎 ' + (c.dislike_count || 0) + "</button>" +
      '<button type="button" class="wd-report" data-wd-report="' + esc(c.id) + '">Báo cáo</button>' +
      "</div></div>";
  }
  function wdRenderComments() {
    var box = byId("wdComments"); if (!box) return;
    if (WD.loading && !WD.loaded) {
      box.innerHTML = '<div class="wd-note">Đang tải góp ý…</div>';
      return;
    }
    if (WD.error) {
      box.innerHTML = '<div class="wd-note">Không tải được góp ý lúc này, bạn thử mở lại sau nhé 🙏</div>';
      return;
    }
    var h = WD.comments.length
      ? WD.comments.map(wdCommentHtml).join("")
      : '<div class="wd-empty">Chưa có bình luận! Thêm ghi chú, bình luận cho từ và chia sẻ với mọi người!</div>';
    if (WD.hasMore) h += '<button type="button" class="htv-more" id="wdMoreBtn">Xem thêm</button>';
    box.innerHTML = h;
  }
  function wdLoadComments(reset) {
    var w = WD.word; if (!w) return;
    if (!window.ttcApi || typeof window.ttcApi.wordCommentsList !== "function") {
      WD.error = true; WD.loaded = true; wdRenderComments();
      return;
    }
    if (reset) {
      WD.comments = []; WD.offset = 0; WD.hasMore = false;
      WD.loaded = false; WD.error = false;
    }
    WD.loading = true;
    if (reset) wdRenderComments();
    window.ttcApi.wordCommentsList(wordKey(w), 20, WD.offset).then(function (data) {
      WD.loading = false; WD.loaded = true;
      var rows = (data && data.rows) || [];
      WD.comments = WD.comments.concat(rows);
      WD.offset = WD.comments.length;
      WD.hasMore = !!(data && data.has_more);
      wdRenderComments();
    }).catch(function () {
      /* lỗi mạng: báo nhẹ trong khối, không làm sập panel */
      WD.loading = false; WD.loaded = true; WD.error = true;
      wdRenderComments();
    });
  }
  function wdFindComment(id) {
    for (var i = 0; i < WD.comments.length; i++) {
      if (String(WD.comments[i].id) === String(id)) return WD.comments[i];
    }
    return null;
  }
  function wdDoReact(cid, kind) {
    if (!window.ttcApi || typeof window.ttcApi.wordCommentReact !== "function") return;
    if (!wdRequireLogin()) return;
    var c = wdFindComment(cid); if (!c) return;
    var next = c.my_reaction === kind ? null : kind; /* bấm lại = rút, bấm phía kia = đổi */
    window.ttcApi.wordCommentReact(cid, next).then(function (data) {
      if (data) {
        c.like_count = data.like_count;
        c.dislike_count = data.dislike_count;
        c.my_reaction = data.my_reaction || null;
      } else {
        c.my_reaction = next;
      }
      wdRenderComments();
    }).catch(function (e) {
      if (e && e.status === 401) { wdRequireLogin(); return; }
      toast("Chưa bấm được, thử lại sau nhé 🙏");
    });
  }
  function wdDoReport(cid) {
    if (!window.ttcApi || typeof window.ttcApi.wordCommentReport !== "function") return;
    if (!wdRequireLogin()) return;
    if (!window.confirm("Báo cáo bình luận này để quản trị viên kiểm tra?")) return;
    window.ttcApi.wordCommentReport(cid).then(function (data) {
      if (data && data.status === "hidden") {
        WD.comments = WD.comments.filter(function (x) { return String(x.id) !== String(cid); });
        WD.offset = WD.comments.length;
        wdRenderComments();
        toast("Đã ẩn bình luận chờ kiểm duyệt");
      } else {
        toast("Đã gửi báo cáo, cảm ơn bạn!");
      }
    }).catch(function (e) {
      if (e && e.status === 401) { wdRequireLogin(); return; }
      toast("Chưa gửi được báo cáo, thử lại sau nhé 🙏");
    });
  }
  function wdDoSend() {
    if (!window.ttcApi || typeof window.ttcApi.wordCommentCreate !== "function") return;
    if (!wdRequireLogin()) return;
    var ta = byId("wdComposeText"); if (!ta) return;
    var text = String(ta.value || "").trim();
    if (!text) { toast("Bạn viết vài dòng góp ý đã nhé ✏️"); return; }
    var w = WD.word; if (!w) return;
    var btn = byId("wdSendBtn");
    if (btn) btn.disabled = true;
    window.ttcApi.wordCommentCreate({
      vocab_key: wordKey(w),
      hsk_level: Number(w.hsk),
      hanzi: String(w.h || ""),
      body: text
    }).then(function (row) {
      if (row && row.id) {
        WD.comments.unshift({
          id: row.id,
          name: row.name || "Học viên",
          body: row.body || text,
          like_count: row.like_count || 0,
          dislike_count: row.dislike_count || 0,
          created_at: row.created_at || new Date().toISOString(),
          my_reaction: row.my_reaction || null
        });
        WD.offset = WD.comments.length;
        wdRenderComposer();
        wdRenderComments();
      } else {
        wdRenderComposer();
        wdLoadComments(true);
      }
      toast("Đã đăng góp ý 🎉");
    }).catch(function (e) {
      if (btn) btn.disabled = false;
      if (e && e.status === 401) { wdRequireLogin(); return; }
      toast((e && e.serverMessage) || "Chưa đăng được, thử lại sau nhé 🙏");
    });
  }
  function wdOnBodyClick(e) {
    var t = e.target;
    if (!t || typeof t.closest !== "function") return;
    var say = t.closest("[data-wd-say]");
    if (say) {
      var ex = WD.examples[Number(say.getAttribute("data-wd-say"))];
      if (ex) wdSay(ex.zh);
      return;
    }
    var cp = t.closest("[data-wd-compound]");
    if (cp) {
      var cw = WD.compounds[Number(cp.getAttribute("data-wd-compound"))];
      if (cw) wdOpenLinked(cw);
      return;
    }
    var sy = t.closest("[data-wd-syn]");
    if (sy) {
      var sw = wordByKey(sy.getAttribute("data-wd-syn"));
      if (sw) wdOpenLinked(sw);
      return;
    }
    var rc = t.closest("[data-wd-react]");
    if (rc) { wdDoReact(rc.getAttribute("data-wd-cid"), rc.getAttribute("data-wd-react")); return; }
    var rp = t.closest("[data-wd-report]");
    if (rp) { wdDoReport(rp.getAttribute("data-wd-report")); return; }
    if (t.closest("#wdAddBtn")) {
      if (!wdRequireLogin()) return;
      var cb = byId("wdComposeBox");
      if (cb) {
        cb.hidden = false;
        var ta = byId("wdComposeText");
        if (ta) ta.focus();
      }
      var ab = byId("wdAddBtn");
      if (ab) ab.hidden = true;
      return;
    }
    if (t.closest("#wdCancelBtn")) { wdRenderComposer(); return; }
    if (t.closest("#wdSendBtn")) { wdDoSend(); return; }
    if (t.closest("#wdMoreBtn")) { wdLoadComments(false); return; }
  }

  window.ttcOpenHocTuVung = openOverlay;

  function init() {
    ensureStyle();
    if (!buildEntry()) { setTimeout(init, 600); return; }
    setInterval(function () {
      if (!byId("ttcHocTuVungCard")) buildEntry();
      if (!byId("ttcOverviewBtn")) buildOverviewToggle();
      if (!byId("ttcTypeEntry")) buildTypeEntry();
      hideOldRows();
      paintRoomEntries();
      syncTopBtn();
    }, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
