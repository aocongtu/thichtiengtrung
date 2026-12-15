/* ============================================================
   OTTER2 EXAM v2 — Khu Luyện thi HSK + Bảng Điểm Thi.

   v2.1 (2026-11-17) — LỚP BẢO ĐẢM MỘT ĐÁP ÁN DUY NHẤT: sau khi
   chủ web tự thi thử và bắt lỗi câu điền khuyết "现在＿＿点。"
   (五/七/九 đều điền được), bộ sinh đề được vá ở tầng sinh:
   khoét từ chỉ tại vị trí "sạch" (không nằm giữa từ dài hơn),
   loại mọi lựa chọn nhiễu cũng đúng (câu có thật trong corpus
   khi điền vào, số đếm/đại từ cùng lớp trong khung không ghim,
   nghĩa/cách đọc khác của cùng chữ Hán, gloss chồng lấn, câu
   đồng âm khi nghe). Blueprint, thang điểm, chế độ thi, giao
   diện và khóa localStorage giữ nguyên.

   VÁ KHẨN 2026-11-24 — bug "Đang chuẩn bị…" KẸT VĨNH VIỄN (chủ web
   bắt tại trận trên web thật): module khác (Học tự động...) ghi đè
   window.words bằng gói từ MỘT cấp; allWords() cũ tin window.words
   nên hồ câu các cấp khác rỗng -> genListenMeaning đọc .exampleMeaning
   của undefined (TypeError) -> startExam/startCatalog chạy trong
   setTimeout KHÔNG try/catch nên nút kẹt mãi. Vá 4 lớp: (1) allWords
   ưu tiên ngân hàng đầy đủ OTTER2_HSK_ALL_DATA; (2) chặn null sau
   pickOne ở 4 generator nghe/từ vựng; (3) take()/safeGen/
   passageQuestionsSafe + lưới an toàn generateExam + buildCatalogUpTo
   bỏ qua bản sinh rỗng; (4) startExam/startCatalog bọc try/catch,
   lỗi là dựng lại trang chủ khu thi + báo rõ — nút không bao giờ kẹt.

   VÁ CHẤT LƯỢNG ĐÁP ÁN 2026-11-24 — chủ web bắt lỗi đề HSK9 thật:
   câu đọc hiểu "Câu nào ĐÚNG theo bài?" có 4 đáp án gần như TRÙNG
   NHAU, chỉ khác đúng một động từ, hai đáp án còn sai ngữ pháp
   ("被讨论来", "被提醒来"). Gốc rễ: đáp án nhiễu của read-verify
   sinh bằng cách đột biến CHÍNH câu đúng (đổi một chi tiết) nên cả
   bộ đáp án giống nhau 0,80–0,98; và nhánh thay từ nội dung của
   mutateSentence thay cả động từ, động từ mới không gánh nổi bổ
   ngữ theo sau. Vá 4 lớp: (1) CỔNG ĐỘ GIỐNG — Dice bigram ký tự
   sau chuẩn hoá, ngưỡng SIM_MAX = 0,70: bộ 4 đáp án có cặp nào
   giống quá ngưỡng thì sinh lại / loại câu; (2) read-verify đổi
   nguồn nhiễu: mỗi đáp án sai là MỘT CÂU KHÁC trong cùng bài bị
   làm sai một chi tiết đóng — khung câu khác hẳn, vẫn phải đọc
   bài mới phân biệt được; (3) mutateSentence chỉ còn thay DANH
   TỪ <-> DANH TỪ cùng độ dài, chặn vị trí ngay trước bổ ngữ;
   (4) cổng độ giống áp thêm cho read-sentmean, read-sentence,
   listen-sentence + lưới quét cuối trong generateExam.

   ÁP CHUẨN LÀM ĐỀ 2026-11-24 (chủ web dặn qua Mèo, Đội XuCup
   #151–152) cho đề blueprint (Thi thật mô phỏng / Thi rút gọn /
   thư viện): Nghe trộn 40/30/30 (nghe từ chọn nghĩa · nghe câu
   chọn nghĩa · nghe từ chọn pinyin), Đọc trộn 40/30/30 (từ->nghĩa
   · nghĩa->từ · điền từ vào câu), mỗi từ tối đa MỘT lần trong cả
   đề (sổ usedWords chung, nới trùng nguồn cũng không nới trùng
   từ), vị trí đáp án đúng rải đều A/B/C/D (chênh tối đa 1), câu
   điền khuyết qua kiểm chứng điền-cả-4-lựa-chọn ở lưới quét cuối,
   đề thiếu câu/validate lỗi thì bỏ và sinh lại tối đa 6 lượt.
   Viết HSK3–6 xen kẽ sắp xếp từ + điền khuyết; HSK6 vẫn là dạng
   thay thế bài luận có ghi chú UI, HSK3–5 thêm ghi chú thay thế
   chấm tự động. HSK7–9 giữ bản mô phỏng thang 300 như cũ.

   v2 (2026-11-17) nâng cấp từ v1:
   - ĐỀ SÁT ĐỀ THẬT: blueprint theo cấu trúc đề HSK thật từng cấp
     (HSK1: Nghe 20 + Đọc 20, thang 200, đạt 120; HSK2: 35+25/200/120;
     HSK3: 40+30+Viết 10, thang 300, đạt 180; HSK4: 45+40+15/300/180;
     HSK5: 45+45+10/300/180; HSK6: 50+50+Viết thay thế 10/300/180 —
     bài luận HSK6 được thay bằng sắp xếp từ + điền khuyết nâng cao,
     ghi chú rõ trong UI; HSK7–9: bản mô phỏng thang 300).
     Hai chế độ blueprint: "Thi thật mô phỏng" (đúng số câu, bấm giờ
     TỪNG PHẦN, hết giờ phần tự chuyển, không quay lại) và "Thi rút
     gọn" (thu nhỏ theo đúng tỉ lệ, giữ nguyên thang điểm). Chế độ
     Mini/Chuẩn của v1 giữ nguyên làm "luyện nhanh".
   - Dạng câu mới: Nghe hội thoại 2 lượt (hai câu ví dụ thật, TTS đọc
     nối tiếp), Viết = sắp xếp từ thành câu (cấp >= 3), Đọc = sắp
     xếp thứ tự câu trong đoạn. Mọi đáp án đều kiểm chứng bằng dữ liệu.
   - CHẤM KIỂU STUDY4: điểm từng phần quy thang 100, tổng thang
     200/300 theo cấp, đối chiếu mốc đạt -> Đạt/Chưa đạt + nhận định
     sẵn sàng sinh từ điểm từng phần thật.
   - NGÂN HÀNG ĐỀ: mỗi cấp 40 đề rút gọn đánh số (Đề 1..40), sinh
     XÁC ĐỊNH theo hạt giống (mulberry32) + sổ xoay vòng nguồn câu
     hỏi để hạn chế trùng lặp giữa các đề trong cùng cấp; thư viện
     đề ở trang chủ khu thi hiện điểm cao nhất của từng đề.
   - BẢNG ĐIỂM THI: nút điều hướng "Bảng thành tích" cũ (hàng nav)
     được đổi thành "Bảng Điểm Thi" mở bảng điểm cá nhân đầy đủ
     (điểm từng phần, tổng, Đạt/Chưa, xem lại bài, thống kê). Bảng
     thành tích theo SỐ TỪ ĐÃ HỌC (#ttcAchHost, mở bằng nút 🏆 ở
     trang chủ) giữ nguyên không đổi. Chưa có backend điểm thi trên
     Supabase — bảng này đọc từ lịch sử thi trên thiết bị; nháp
     backend ở ~/workspace/supabase_fix/exam_scores.md.

   Cộng thêm hoàn toàn (additive): không sửa script inline nào
   trong index2.html (v2 không cần thêm thẻ script nào mới).
   CHÍNH SÁCH FREE (chủ web chốt 2026-11-17): khu thi miễn phí
   toàn bộ — KHÔNG cổng Premium, không cần đăng nhập ở mọi cấp
   HSK1–9 (gỡ hẳn checkPremiumAccess/otter2AssertHskAvailable
   khỏi luồng thi so với v1). Các module khác giữ cổng của chúng.
   Rái cá: zone "exam" trong otter2-guide.js (câm giọng) — overlay
   Bảng Điểm Thi dùng chung zone "exam".
   ============================================================ */
(function () {
  "use strict";
  if (window.__OTTER2_EXAM_V2__) return;
  window.__OTTER2_EXAM_V2__ = true;

  /* ---------------- Tiện ích ---------------- */
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashStr(s) {
    var h = 2166136261;
    s = String(s);
    for (var i = 0; i < s.length; i++) {
      h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    }
    return h >>> 0;
  }
  function shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pickOne(arr, rng) { return arr[Math.floor(rng() * arr.length)]; }
  function normOpt(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().toLowerCase(); }
  function normPy(s) { return normOpt(s).replace(/\s+/g, ""); }
  function hanOnly(s) { return String(s || "").replace(/[^㐀-鿿豈-﫿]/g, ""); }

  /* ---------------- Truy cập dữ liệu ---------------- */
  function allWords() {
    /* VÁ 2026-11-24 (bug "Đang chuẩn bị…" kẹt vĩnh viễn): ưu tiên ngân
       hàng ĐẦY ĐỦ chính chủ OTTER2_HSK_ALL_DATA. Nhiều module khác
       (Học tự động otter2-auto.js, flashcard...) GHI ĐÈ window.words
       bằng gói từ của MỘT cấp rồi không khôi phục; bản cũ tin bất kỳ
       window.words nào còn khác rỗng nên khu thi mất sạch từ của các
       cấp còn lại -> hồ câu trống -> bộ sinh đề ném TypeError ->
       nút đề kẹt "Đang chuẩn bị…" mãi (xem vá ở startExam/startCatalog). */
    if (window.OTTER2_HSK_ALL_DATA && Array.isArray(window.OTTER2_HSK_ALL_DATA.words) && window.OTTER2_HSK_ALL_DATA.words.length) {
      return window.OTTER2_HSK_ALL_DATA.words;
    }
    if (Array.isArray(window.words) && window.words.length) return window.words;
    return [];
  }
  function wordsOfLevel(level) {
    return allWords().filter(function (w) { return w && Number(w.hsk) === Number(level); });
  }
  function hasFullExample(w) {
    return !!(w && String(w.example || "").trim() && String(w.examplePinyin || "").trim() && String(w.exampleMeaning || "").trim());
  }
  function exampleWordsOfLevel(level) {
    return wordsOfLevel(level).filter(function (w) { return hasFullExample(w) && String(w.example).indexOf(String(w.h)) >= 0; });
  }
  function readingBank() {
    return (window.__ttcReadingBank && typeof window.__ttcReadingBank === "object") ? window.__ttcReadingBank : null;
  }
  function passagesOfLevel(level) {
    var bank = readingBank();
    var arr = bank && Array.isArray(bank[String(level)]) ? bank[String(level)] : [];
    return arr.filter(function (a) { return a && String(a.zh || "").trim().length >= 30; });
  }
  function splitSentences(zh) {
    var parts = String(zh || "").replace(/\s+/g, "").match(/[^。！？；]+[。！？；]?/g) || [];
    var out = [];
    parts.forEach(function (p) {
      var s = p.trim();
      if (!s) return;
      /* Vá 2026-11-20: dấu đóng trích dẫn ”/」/』 bị tách sang đầu mảnh
         sau khi câu hội thoại kết thúc bằng ！/？ — mảnh "”..." không
         tồn tại nguyên văn trong bài (dấu ” nằm cuối dòng trước) làm
         câu sắp xếp/nhận diện sai lệch. Gắn dấu đóng về câu trước. */
      var qm = s.match(/^[”」』]+/);
      if (qm && out.length) {
        out[out.length - 1] += qm[0];
        s = s.slice(qm[0].length);
        if (!s) return;
      }
      out.push(s);
    });
    var merged = [];
    out.forEach(function (s) {
      if (merged.length) {
        var prev = merged[merged.length - 1];
        var qo = (prev.match(/[“「『]/g) || []).length, qc = (prev.match(/[”」』]/g) || []).length;
        if (qo > qc) { merged[merged.length - 1] = prev + s; return; } /* trích dẫn nhiều ！/？: mảnh đầu cụt ngoặc đóng (地图！缺”) phải gộp tới khi cân bằng */
      }
      merged.push(s);
    });
    return merged.filter(function (s) { return s.length >= 6; });
  }
  /* Từ điển tách câu cho dạng sắp xếp từ: mọi từ vựng ở cấp <= level. */
  var segDictCache = {};
  function segDict(level) {
    var key = String(level);
    if (segDictCache[key]) return segDictCache[key];
    var map = {};
    allWords().forEach(function (w) {
      if (w && Number(w.hsk) <= Number(level) && String(w.h || "").length >= 2) map[String(w.h)] = 1;
    });
    segDictCache[key] = map;
    return map;
  }
  function isInterrogative(text) {
    var t = String(text || "");
    if (/[？?]/.test(t)) return true;
    if (/(无论|不管|不论|任凭)/.test(t) && !/吗/.test(t)) return false; /* nhượng bộ (无论遇到什么困难,他的决心从不动摇): 什么 ở đây không hỏi — lọt cổng trần-thuật-a ở v92#13 */
    var t2 = t.replace(/几乎|哪怕|没什么|没有什么|不怎么/g, ""); /* 几乎/哪怕/没什么 chứa chữ hỏi giả (我几乎每天都学习中文 bị coi là câu hỏi ở v92#79) */
    if (/(什么|谁|哪)[^。？]{0,12}(都|也)/.test(t2)) return false; /* câu trần thuật tu từ (什么要求都答应他): không phải câu hỏi thật */
    return /吗|什么|怎么|谁|哪|多少|为什么/.test(t2) ||
      /(^|[^几])几[^天月日年乎]/.test(t2);
  }

  /* ---------------- Bộ sinh đề — phần tử cơ bản ----------------
     Câu hỏi MCQ: { section, type, stem, sub, passage, passageTitle,
       speakText, options[4], answer, correctText,
       explainHead, explainBody, srcKey }
     Câu hỏi SẮP XẾP: { ..., type: 'write-order'|'read-order',
       options[mảnh xáo trộn], answerSeq[vị trí đúng], chunks[mảng đúng],
       correctText } — KHÔNG có answer số.                            */
  /* ============================================================
     ĐỘNG CƠ NHIỄU v2 (2026-12-13 — đợt 1 sửa khu đề thi theo
     kiểm định 12/12: nhiễu cũ chọn ngẫu nhiên cùng loại từ nên
     84–94% câu có cả 3 nhiễu không liên quan nghĩa). Bản v2 xếp
     hạng ứng viên theo độ khó, kế thừa cơ chế đã chứng minh ở
     game bản đồ từ vựng (v39):
       · đồng nghĩa thật sự từ bản đồ ngữ nghĩa OTTER2_SYNONYMS
         (+80 − hạng×3; mượn ứng viên cấp ±1 cho từ gần nghĩa);
       · độ giống nghĩa IDF trên gloss + explanation (×90),
         trùng đoạn nghĩa ngắn cộng điểm;
       · cùng số chữ Hán với đáp án (ưu tiên cứng);
       · bẫy mặt chữ (chữ chung, cùng chữ đầu, nhóm chữ giống
         nhau, Hán-Việt cùng âm đầu) cho câu chọn chữ Hán;
       · bẫy âm cho câu pinyin/nghe: cùng âm khác thanh, vận
         mẫu gần (-n/-ng), âm đầu dễ nhầm (zh/z, ch/c, sh/s,
         n/l); cấm tuyệt đối đồng âm trọn vẹn với từ đích và
         mọi cách đọc phụ của chữ đích ở câu nghe;
       · điền khuyết: điểm "hợp khung" theo bigram chữ Hán
         trong corpus (câu ví dụ + bài đọc) — nhiễu điền vào
         nghe xuôi tai nhưng sai nghĩa/logic, không loại được
         bằng tai; ưu tiên chọn nhiễu hợp khung trước;
       · nghe câu chọn nghĩa: độ giống bản dịch tiếng Việt.
     Cổng một-đáp-án-duy-nhất giữ nguyên + bổ sung: ứng viên
     "cũng đúng được" (độ giống nghĩa >0,70, đoạn nghĩa chồng
     lấn phần lớn, gloss chứa nhau) bị loại khỏi danh sách sạch
     và không dùng làm nhiễu. ctx: {target, field:'m'|'h'|'p'|
     'exM'|'exZh', listen, blanked, level, poolKind, rejectKey,
     cacheSalt}.                                                    */
  var EXAM_LOOK_GROUPS = "未末|日目曰|人入八|大太犬天夫|王玉主|买卖|听斤|午牛|千干于|己已巳|刀力|白百自|问间|喝渴|晴睛请清情|远运|进近|钱浅线|像象|候侯|冷泠|快块|坐座|作昨|哪那|吗妈|吧爸|他她它|的得地|在再|做作|戴带|订定|停庭|待代|望忘|想相|爱受|觉学|读续|话活|语五|说悦|认让|识织|谢射|课棵|试诚|诚城|词司|调周|谈炎|论伦|记纪|讲井|许午|评平|该孩|详样|误吴|谁难准|备条各|辨辩辫|燥躁澡|陪赔培|即既|拔拨|幕墓募暮|壁璧|赢嬴|微徽".split("|").map(function (g) { return g.split(""); });
  function meaningTokensE(s) {
    return String(s || "").toLowerCase().split(/[^a-zà-ỹ]+/).filter(function (t) { return t.length >= 2; });
  }
  function glossSegmentsE(s) {
    return String(s || "").toLowerCase().split(/[;,\/]/).map(function (x) { return x.trim(); }).filter(Boolean);
  }
  var TONE_BASE_E = { "ā": "a", "á": "a", "ǎ": "a", "à": "a", "ē": "e", "é": "e", "ě": "e", "è": "e", "ī": "i", "í": "i", "ǐ": "i", "ì": "i", "ō": "o", "ó": "o", "ǒ": "o", "ò": "o", "ū": "u", "ú": "u", "ǔ": "u", "ù": "u", "ǖ": "ü", "ǘ": "ü", "ǚ": "ü", "ǜ": "ü" };
  function tonelessPyE(s) {
    return String(s || "").toLowerCase().replace(/u:/g, "ü").replace(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/g, function (c) { return TONE_BASE_E[c] || c; }).replace(/[^a-zü]/g, "");
  }
  function pyInitialE(s) {
    var t = tonelessPyE(s);
    if (/^(zh|ch|sh)/.test(t)) return t.slice(0, 2);
    return t.charAt(0);
  }
  var PY_CONFUSE_E = { "zh": "z", "z": "zh", "ch": "c", "c": "ch", "sh": "s", "s": "sh", "n": "l", "l": "n", "r": "l", "f": "h", "h": "f" };
  var _idfE = {};
  function idfForLevelE(level) {
    var key = String(level || 0);
    if (_idfE[key]) return _idfE[key];
    var words = level ? wordsOfLevel(level) : allWords();
    var df = {};
    words.forEach(function (w) {
      var seen = {};
      meaningTokensE(String(w.m || "") + " " + String(w.explanation || "")).forEach(function (t) {
        if (!seen[t]) { seen[t] = 1; df[t] = (df[t] || 0) + 1; }
      });
    });
    var N = Math.max(1, words.length), idf = {};
    Object.keys(df).forEach(function (t) { idf[t] = Math.log(1 + N / df[t]); });
    _idfE[key] = idf;
    return idf;
  }
  var _synByIdE = null;
  function synByIdE() {
    if (_synByIdE) return _synByIdE;
    _synByIdE = {};
    allWords().forEach(function (w) { if (w && w.entry_id) _synByIdE[String(w.entry_id)] = w; });
    return _synByIdE;
  }
  var _synRankCacheE = {};
  var _revSynIdxE = null;
  function revSynIdxE() {
    if (_revSynIdxE) return _revSynIdxE;
    _revSynIdxE = {};
    var SYN = window.OTTER2_SYNONYMS || {};
    Object.keys(SYN).forEach(function (tid) {
      (SYN[tid] || []).forEach(function (sid) {
        var k = String(sid);
        (_revSynIdxE[k] = _revSynIdxE[k] || []).push(tid);
      });
    });
    return _revSynIdxE;
  }
  function synRankE(target) {
    if (!target || !target.entry_id) return null;
    var key = String(target.entry_id);
    if (_synRankCacheE[key] !== undefined) return _synRankCacheE[key];
    var ids = (window.OTTER2_SYNONYMS || {})[key];
    var rank = null;
    if (ids && ids.length) {
      rank = {};
      ids.forEach(function (id, i) { rank[String(id)] = i; });
    }
    /* đồng nghĩa ngược: từ khác coi đích là đồng nghĩa của nó —
       xếp hạng thấp hơn (8) nhưng vẫn là nhiễu nghĩa gần thật */
    var rev = revSynIdxE()[key];
    if (rev && rev.length) {
      rank = rank || {};
      rev.forEach(function (id) {
        if (rank[String(id)] === undefined) rank[String(id)] = 8;
      });
    }
    _synRankCacheE[key] = rank;
    return rank;
  }
  function synWordsE(target) {
    if (!target || !target.entry_id) return [];
    var key = String(target.entry_id);
    var ids = ((window.OTTER2_SYNONYMS || {})[key] || []).slice();
    var seen = {};
    ids.forEach(function (id) { seen[String(id)] = 1; });
    (revSynIdxE()[key] || []).forEach(function (id) {
      if (!seen[String(id)]) { seen[String(id)] = 1; ids.push(id); }
    });
    var byId = synByIdE();
    return ids.map(function (id) { return byId[String(id)]; }).filter(Boolean);
  }
  var _altSoundsE = null;
  function altSoundsE(target) {
    if (!_altSoundsE) {
      _altSoundsE = {};
      allWords().forEach(function (w) {
        if (w && w.h && w.p) {
          var k = String(w.h);
          if (!_altSoundsE[k]) _altSoundsE[k] = {};
          _altSoundsE[k][normSpeakPy(w.p)] = 1;
        }
      });
    }
    return (target && _altSoundsE[String(target.h)]) || {};
  }
  var _bigramE = null;
  function hanziBigramsE() {
    if (_bigramE) return _bigramE;
    var set = {};
    function addText(t) {
      var h = hanOnly(t);
      for (var i = 0; i + 1 < h.length; i++) set[h.substr(i, 2)] = 1;
    }
    allWords().forEach(function (w) { if (w && w.example) addText(w.example); });
    var bank = readingBank();
    if (bank) Object.keys(bank).forEach(function (k) { (bank[k] || []).forEach(function (p) { addText(p.zh); }); });
    _bigramE = set;
    return set;
  }
  var _trigramE = null;
  function hanziTrigramsE() {
    if (_trigramE) return _trigramE;
    var set = {};
    function addText(t) {
      var h = hanOnly(t);
      for (var i = 0; i + 2 < h.length; i++) set[h.substr(i, 3)] = 1;
    }
    allWords().forEach(function (w) { if (w && w.example) addText(w.example); });
    var bank = readingBank();
    if (bank) Object.keys(bank).forEach(function (k) { (bank[k] || []).forEach(function (p) { addText(p.zh); }); });
    _trigramE = set;
    return set;
  }
  function frameFitE(h, blanked) {
    h = String(h || "");
    if (!h || !blanked) return 0;
    var idx = String(blanked).indexOf("＿＿");
    if (idx < 0) return 0;
    var before = hanOnly(String(blanked).slice(0, idx));
    var after = hanOnly(String(blanked).slice(idx + 2));
    var prevCh = before ? before.charAt(before.length - 1) : "";
    var nextCh = after ? after.charAt(0) : "";
    var bg = hanziBigramsE();
    var fit = 0;
    if (prevCh && bg[prevCh + h.charAt(0)]) fit++;
    if (nextCh && bg[h.charAt(h.length - 1) + nextCh]) fit++;
    if (fit === 2) fit = 3;
    return fit;
  }
  var _tokCacheE = {};
  function entryTokensE(w) {
    var key = String(w && w.entry_id || "");
    if (key && _tokCacheE[key]) return _tokCacheE[key];
    var toks = meaningTokensE(String(w && w.m || "") + " " + String(w && w.explanation || ""));
    if (key) _tokCacheE[key] = toks;
    return toks;
  }
  function entrySemE(w, IDF, levelKey) {
    var data = w && w._semE;
    if (!data) {
      var toks = entryTokensE(w);
      var set = {};
      toks.forEach(function (t) { set[t] = 1; });
      var glossSet = {};
      meaningTokensE(w && w.m).forEach(function (t) { glossSet[t] = 1; });
      var segs = glossSegmentsE(w && w.m);
      var segSet = {}, minSegTok = 99;
      segs.forEach(function (sg) {
        segSet[sg] = 1;
        var nTok = sg.split(" ").length;
        if (nTok < minSegTok) minSegTok = nTok;
      });
      data = { toks: toks, set: set, setN: Object.keys(set).length, glossSet: glossSet, glossSetN: Object.keys(glossSet).length, segs: segs, segSet: segSet, minSegTok: minSegTok, low: String(w && w.m || "").toLowerCase(), idfSums: {} };
      if (w) w._semE = data;
    }
    var lk = String(levelKey || 0);
    if (data.idfSums[lk] === undefined) {
      var s = 0;
      for (var t in data.set) s += IDF[t] || 0;
      data.idfSums[lk] = s;
    }
    data.idfSum = data.idfSums[lk];
    return data;
  }
  var _tokIndexE = {};
  function tokenIndexE(level) {
    var key = String(level || 0);
    if (_tokIndexE[key]) return _tokIndexE[key];
    var index = {};
    var words = level ? wordsOfLevel(level) : allWords();
    words.forEach(function (w) {
      var seen = {};
      entryTokensE(w).forEach(function (t) {
        if (!seen[t]) {
          seen[t] = 1;
          if (!index[t]) index[t] = [];
          index[t].push(w);
        }
      });
    });
    _tokIndexE[key] = index;
    return index;
  }
  function semContextE(target, IDF, levelKey) {
    var data = entrySemE(target, IDF, levelKey);
    return { tSet: data.set, tSetN: data.setN, tGlossSet: data.glossSet, tGlossSetN: data.glossSetN, tIdf: data.idfSum, tSegs: data.segs, tSegSet: data.segSet, tMinSegTok: data.minSegTok, tLow: data.low, tToks: data.toks };
  }
  function semOverlapE(target, cand, IDF, ctxSem) {
    var cData = entrySemE(cand, IDF, "ctx");
    var shared = 0, sharedCount = 0;
    if (cData.toks.length <= ctxSem.tToks.length) {
      var seenC = {};
      for (var i = 0; i < cData.toks.length; i++) {
        var t = cData.toks[i];
        if (!seenC[t]) {
          seenC[t] = 1;
          if (ctxSem.tSet[t]) { shared += IDF[t] || 0; sharedCount++; }
        }
      }
    } else {
      var seenT = {};
      for (var j = 0; j < ctxSem.tToks.length; j++) {
        var t2 = ctxSem.tToks[j];
        if (!seenT[t2]) {
          seenT[t2] = 1;
          if (cData.set[t2]) { shared += IDF[t2] || 0; sharedCount++; }
        }
      }
    }
    var overlap = (ctxSem.tIdf && cData.idfSum) ? shared / Math.sqrt(ctxSem.tIdf * cData.idfSum) : 0;
    var cSegs = cData.segs, cLow = cData.low;
    var segClash = false, segBoost = 0, segSub = false;
    /* vòng đoạn nghĩa chỉ cần khi có khả năng trùng đoạn: chia sẻ
       >=2 token, hoặc một bên có đoạn 1 token */
    if (sharedCount >= 2 || ctxSem.tMinSegTok <= 1 || cData.minSegTok <= 1) {
      for (var si = 0; si < cSegs.length; si++) {
        if (ctxSem.tSegSet[cSegs[si]]) {
          if (cSegs[si].length >= Math.max(4, ctxSem.tLow.length * 0.5)) segClash = true;
          else segBoost += 14;
        }
      }
      for (var a = 0; a < ctxSem.tSegs.length && !segSub; a++) {
        for (var b = 0; b < cSegs.length; b++) {
          var ts = ctxSem.tSegs[a], cs = cSegs[b];
          if (cs.length >= 3 && ts.length >= 3 && (ts.indexOf(cs) >= 0 || cs.indexOf(ts) >= 0)) { segSub = true; break; }
        }
      }
    }
    var ambiguous = overlap > 0.7 || segClash || segSub || (!!cLow && !!ctxSem.tLow && (cLow.indexOf(ctxSem.tLow) >= 0 || ctxSem.tLow.indexOf(cLow) >= 0));
    return { overlap: overlap, segBoost: segBoost, ambiguous: ambiguous };
  }
  function textDiceE(a, b) {
    var ta = meaningTokensE(a), tb = meaningTokensE(b);
    if (!ta.length || !tb.length) return 0;
    var setB = {}, inter = 0, seen = {};
    tb.forEach(function (t) { setB[t] = 1; });
    ta.forEach(function (t) { if (!seen[t]) { seen[t] = 1; if (setB[t]) inter++; } });
    var uniqA = Object.keys(seen).length, uniqB = Object.keys(setB).length;
    return (2 * inter) / Math.max(1, uniqA + uniqB);
  }
  function hanziBigramDiceE(a, b) {
    function grams(s) {
      var h = hanOnly(s), g = {};
      for (var i = 0; i + 1 < h.length; i++) g[h.substr(i, 2)] = 1;
      return g;
    }
    var ga = grams(a), gb = grams(b);
    var ka = Object.keys(ga), kb = Object.keys(gb);
    if (!ka.length || !kb.length) return 0;
    var inter = 0;
    ka.forEach(function (g) { if (gb[g]) inter++; });
    return (2 * inter) / (ka.length + kb.length);
  }
  var _exGramCacheE = {};
  function exGramsE(entry) {
    var key = String(entry && entry.entry_id || "");
    if (key && _exGramCacheE[key]) return _exGramCacheE[key];
    var g = {}, h = hanOnly(entry && entry.example);
    for (var i = 0; i + 1 < h.length; i++) g[h.substr(i, 2)] = 1;
    var data = { g: g, n: Object.keys(g).length };
    if (key) _exGramCacheE[key] = data;
    return data;
  }
  var _pyCacheE = {};
  function pyInfoE(entry) {
    var key = String(entry && entry.entry_id || "");
    if (key && _pyCacheE[key]) return _pyCacheE[key];
    var info = {
      sound: entry && entry.p ? normSpeakPy(entry.p) : "",
      toneless: entry && entry.p ? tonelessPyE(entry.p) : "",
      initial: entry && entry.p ? pyInitialE(entry.p) : ""
    };
    if (key) _pyCacheE[key] = info;
    return info;
  }
  var _normCacheE = {};
  function cachedNormE(normOf, v) {
    var kind = normOf === normPy ? "p:" : "o:";
    var key = kind + String(v);
    if (_normCacheE[key] !== undefined) return _normCacheE[key];
    var nv = normOf(v);
    _normCacheE[key] = nv;
    return nv;
  }
  var _frameCtxCacheE = {};
  function frameContextE(blanked) {
    var key = String(blanked || "");
    if (_frameCtxCacheE[key]) return _frameCtxCacheE[key];
    var idx = key.indexOf("＿＿");
    var ctxF = { prevCh: "", nextCh: "", bg: hanziBigramsE() };
    if (idx >= 0) {
      var before = hanOnly(key.slice(0, idx));
      var after = hanOnly(key.slice(idx + 2));
      ctxF.prevCh = before ? before.charAt(before.length - 1) : "";
      ctxF.nextCh = after ? after.charAt(0) : "";
    }
    _frameCtxCacheE[key] = ctxF;
    return ctxF;
  }
  var _wordAdjE = null;
  function wordAdjE() {
    if (_wordAdjE) return _wordAdjE;
    _wordAdjE = {};
    var map = byHanziE();
    function scanSentence(s) {
      var str = hanOnly(s);
      for (var i = 0; i < str.length; i++) {
        for (var L = 2; L <= 4 && i + L <= str.length; L++) {
          var sub = str.substr(i, L);
          if (!map[sub]) continue;
          var adj = _wordAdjE[sub] || (_wordAdjE[sub] = { L: {}, R: {} });
          if (i > 0) adj.L[str.charAt(i - 1)] = 1;
          if (i + L < str.length) adj.R[str.charAt(i + L)] = 1;
        }
      }
    }
    allWords().forEach(function (w) { if (w && w.example) scanSentence(w.example); });
    var rb = window.__ttcReadingBank || [];
    rb.forEach(function (p) {
      String(p.zh || "").split(/[。！？；\n]/).forEach(scanSentence);
    });
    return _wordAdjE;
  }
  /* Độ hợp khung: phía có CẢ TỪ kề đúng ký tự bên cạnh trong corpus
     (chuẩn kiểm định) nặng gấp 3 phía chỉ trùng bigram ký tự. */
  function frameFitCtxE(h, ctxF) {
    h = String(h || "");
    if (!h || !ctxF) return 0;
    var bg = ctxF.bg;
    var biL = (ctxF.prevCh && bg[ctxF.prevCh + h.charAt(0)]) ? 1 : 0;
    var biR = (ctxF.nextCh && bg[h.charAt(h.length - 1) + ctxF.nextCh]) ? 1 : 0;
    var wL = 0, wR = 0;
    if (h.length === 1) { wL = biL; wR = biR; }
    else {
      var adj = wordAdjE()[h];
      if (adj) {
        if (ctxF.prevCh && adj.L[ctxF.prevCh]) wL = 1;
        if (ctxF.nextCh && adj.R[ctxF.nextCh]) wR = 1;
      }
    }
    return (wL + wR) * 3 + biL + biR;
  }
  var _exTokCacheE = {};
  function exTokSetE(entry) {
    var key = String(entry && entry.entry_id || "");
    if (key && _exTokCacheE[key]) return _exTokCacheE[key];
    var set = {};
    meaningTokensE(entry && entry.exampleMeaning).forEach(function (t) { set[t] = 1; });
    var data = { set: set, n: Object.keys(set).length };
    if (key) _exTokCacheE[key] = data;
    return data;
  }
  var _entryStaticE = {};
  function entryStaticE(entry) {
    if (entry && entry._stE) return entry._stE;
    var st = {
      h: String(entry && entry.h || ""),
      hLen: String(entry && entry.h || "").length,
      t: entry && entry.t || "",
      mLow: String(entry && entry.m || "").toLowerCase(),
      segN: glossSegmentsE(entry && entry.m).length,
      hv0: String(entry && entry.v || "").toLowerCase().charAt(0),
      vM: entry && entry.m, vH: entry && entry.h, vP: entry && entry.p,
      vExM: entry && entry.exampleMeaning, vExZh: entry && entry.example,
      nM: normOpt(entry && entry.m), nH: normOpt(entry && entry.h), nP: normPy(entry && entry.p),
      nExM: normOpt(entry && entry.exampleMeaning), nExZh: normOpt(entry && entry.example),
      py: pyInfoE(entry)
    };
    if (entry) entry._stE = st;
    return st;
  }
  var _poolIdSetE = {};
  var _tonelessIdxE = null;
  function tonelessIndexE() {
    if (_tonelessIdxE) return _tonelessIdxE;
    _tonelessIdxE = {};
    allWords().forEach(function (w) {
      if (!w || !w.p) return;
      var tl = pyInfoE(w).toneless;
      if (!tl) return;
      (_tonelessIdxE[tl] = _tonelessIdxE[tl] || []).push(w);
    });
    return _tonelessIdxE;
  }
  function poolIdSetE(pool, poolKind, level) {
    var key = (poolKind || "") + "|" + level + "|" + (pool ? pool.length : 0);
    if (_poolIdSetE[key]) return _poolIdSetE[key];
    var set = {};
    (pool || []).forEach(function (w) { if (w && w.entry_id) set[String(w.entry_id)] = 1; });
    _poolIdSetE[key] = set;
    return set;
  }
  var CLASS_TOKEN_E = {
    "động từ": "verb", "v": "verb", "动词": "verb", "cụm động từ": "verb", "động từ năng nguyện": "verb",
    "danh từ": "noun", "n": "noun", "名词": "noun", "danh từ riêng": "noun", "danh từ thời gian": "noun", "danh từ phương vị": "noun",
    "tính từ": "adj", "adj": "adj", "形容词": "adj",
    "phó từ": "adv", "adv": "adv", "副词": "adv", "trạng từ": "adv", "cụm phó từ": "adv",
    "đại từ": "pron", "đại từ nghi vấn": "pron", "đại từ chỉ định": "pron", "đại từ chỉ nơi chốn": "pron",
    "giới từ": "prep", "介词": "prep", "cụm giới từ": "prep",
    "liên từ": "conj", "conj": "conj",
    "lượng từ": "measure", "mw": "measure", "số lượng từ": "measure",
    "số từ": "num",
    "trợ từ": "particle", "助词": "particle", "part": "particle", "trợ tố": "particle",
    "thán từ": "interj", "叹词": "interj",
    "cụm từ": "phrase", "phrase": "phrase",
    "thành ngữ": "idiom",
    "phương vị từ": "loc", "phương vị": "loc",
    "tiền tố": "affix", "hậu tố": "affix",
    "cấu trúc": "struct", "cấu trúc so sánh": "struct",
    "từ vựng": "unknown"
  };
  var _entryByIdE = null;
  function entryByIdE(id) {
    if (!_entryByIdE) {
      _entryByIdE = {};
      allWords().forEach(function (w) { if (w && w.entry_id) _entryByIdE[String(w.entry_id)] = w; });
    }
    return _entryByIdE[String(id)] || null;
  }
  function rawClassE(entry) {
    var out = {};
    String(entry && entry.t || "").toLowerCase().split(/[/;]/).forEach(function (tok) {
      var c = CLASS_TOKEN_E[tok.trim()];
      if (c) out[c] = 1;
    });
    return out;
  }
  /* 2.561 từ trong ngân hàng ghi từ loại chung chung "Từ vựng" —
     mọi cổng dựa trên từ loại đều mù với chúng. Suy từ loại từ:
     đa số từ loại của các đồng nghĩa có ghi rõ, vị trí của từ
     trong câu ví dụ của chính nó, và hậu tố chữ. */
  var NOUN_GLOSS_HEAD_E = { "người":1, "anh":1, "chị":1, "em":1, "ông":1, "bà":1, "chú":1, "bác":1, "cô":1, "cậu":1, "thầy":1, "bạn":1, "con":1, "trẻ":1, "kẻ":1, "dân":1, "khách":1, "phòng":1, "nhà":1, "vật":1, "đồ":1, "loại":1, "sự":1, "việc":1, "nơi":1, "chỗ":1, "máy":1, "xe":1, "tàu":1, "sách":1, "bánh":1, "nước":1, "cây":1, "hoa":1, "quả":1, "trái":1, "đất":1, "trời":1, "gió":1, "mưa":1, "tuyết":1, "lửa":1, "điện":1, "tiền":1, "vàng":1, "bạc":1, "đá":1, "gỗ":1, "giấy":1, "vải":1, "quần":1, "áo":1, "giày":1, "mũ":1, "kính":1, "đồng":1, "hồ":1, "bàn":1, "ghế":1, "giường":1, "cửa":1, "đèn":1, "bút":1, "thư":1, "báo":1, "phim":1, "nhạc":1, "bài":1, "câu":1, "chữ":1, "tiếng":1, "giọng":1, "màu":1, "mùi":1, "vị":1, "hình":1, "dáng":1, "lực":1, "sức":1, "bệnh":1, "thuốc":1, "cơm":1, "trà":1, "rượu":1, "thịt":1, "cá":1, "gà":1, "chó":1, "mèo":1, "ngựa":1, "chim":1, "rắn":1, "rồng":1 };
  var NOUN_GLOSS_ABSTRACT_E = { "luật":1, "an":1, "trật":1, "tự":1, "quyền":1, "lợi":1, "đạo":1, "đức":1, "tình":1, "cảm":1, "ý":1, "tưởng":1, "kế":1, "hoạch":1, "chính":1, "sách":1, "kinh":1, "tế":1, "xã":1, "hội":1, "văn":1, "hóa":1, "giáo":1, "dục":1, "khoa":1, "học":1, "kỹ":1, "thuật":1, "công":1, "nghệ":1, "nông":1, "nghiệp":1, "thương":1, "mại":1, "du":1, "lịch":1, "giao":1, "thông":1, "môi":1, "trường":1, "khí":1, "hậu":1, "thời":1, "gian":1, "địa":1, "điểm":1, "vị":1, "trí":1, "phương":1, "hướng":1, "tốc":1, "độ":1, "nhiệt":1, "áp":1, "suất":1, "hệ":1, "thống":1, "cấu":1, "trúc":1, "chức":1, "năng":1, "đặc":1, "tính":1, "loại":1, "hình":1, "phần":1, "mức":1, "trạng":1, "thái":1, "điều":1, "kiện":1, "nguyên":1, "nhân":1, "kết":1, "quả":1, "quá":1, "trình":1, "nội":1, "dung":1, "hoạt":1, "động":1, "quan":1, "hệ":1, "ảnh":1, "hưởng":1, "tác":1, "dụng":1, "ý":1, "nghĩa":1, "giá":1, "trị":1, "chất":1, "lượng":1, "số":1, "hiệu":1, "quả":1, "kế":1, "hoạch":1, "mục":1, "đích":1, "tiêu":1, "chuẩn":1, "quy":1, "định":1, "chế":1, "pháp":1, "lệnh":1, "hợp":1, "đồng":1, "thỏa":1, "thuận":1, "hiệp":1, "ước":1, "tuyên":1, "bố":1, "thông":1, "báo":1, "tin":1, "tức":1, "dữ":1, "liệu":1, "số":1, "liệu":1, "tài":1, "liệu":1, "văn":1, "kiện":1, "hồ":1, "sơ":1, "bằng":1, "chứng":1, "lý":1, "do":1, "căn":1, "cứ":1, "nền":1, "tảng":1, "cơ":1, "sở":1, "tiền":1, "đề":1, "điều":1, "kiện":1, "môi":1, "trường":1, "hoàn":1, "cảnh":1, "bối":1, "cảnh":1, "tình":1, "hình":1, "thế":1, "cục":1, "diện":1, "phong":1, "trào":1, "xu":1, "hướng":1, "dòng":1, "chảy":1 };
  var NOUN_GLOSS_OBJECT_E = { "nhãn":1, "thẻ":1, "bảng":1, "biển":1, "dấu":1, "tem":1, "phiếu":1, "vé":1, "giấy":1, "chứng":1, "minh":1, "sổ":1, "hộ":1, "chiếu":1, "bằng":1, "cấp":1, "đơn":1, "biểu":1, "mẫu":1, "hình":1, "ảnh":1, "tranh":1, "tượng":1, "đĩa":1, "băng":1, "dây":1, "chuỗi":1, "vòng":1, "hộp":1, "thùng":1, "túi":1, "chai":1, "lọ":1, "cốc":1, "chén":1, "bát":1, "muỗng":1, "đũa":1, "dao":1, "kéo":1, "kim":1, "chỉ":1, "đinh":1, "khóa":1, "chìa":1, "gương":1, "nến":1, "lò":1, "bếp":1, "nồi":1, "ấm":1, "xô":1, "chậu":1, "vại":1, "chum":1, "giỏ":1, "rổ":1, "sọt":1, "thang":1, "cầu":1, "cửa":1, "sổ":1, "màn":1, "rèm":1, "thảm":1, "chiếu":1, "gối":1, "chăn":1, "mền":1, "nệm":1, "võng":1, "ô":1, "dù":1, "quạt":1, "điều":1, "hòa":1, "tủ":1, "lạnh":1, "tivi":1, "máy":1, "tính":1, "điện":1, "thoại":1, "xe":1, "đạp":1, "máy":1, "bay":1, "thuyền":1, "tàu":1, "hỏa":1 };
  function inferClassE(entry) {
    var score = {};
    function add(k, v) { score[k] = (score[k] || 0) + v; }
    var h = String(entry.h || "");
    try {
      var syn = synRankE(entry);
      if (syn) {
        var counts = {}, total = 0;
        Object.keys(syn).forEach(function (id) {
          if (syn[id] > 8) return;
          var se = entryByIdE(id);
          if (!se) return;
          var sc = rawClassE(se);
          Object.keys(sc).forEach(function (k) { counts[k] = (counts[k] || 0) + 1; });
          if (Object.keys(sc).length) total++;
        });
        Object.keys(counts).forEach(function (k) { if (counts[k] >= 2 && counts[k] * 5 >= total * 2) add(k, 2); });
      }
    } catch (e) {}
    var ex = String(entry.example || "");
    var pos = h ? ex.indexOf(h) : -1;
    if (pos >= 0) {
      var prevCh = pos > 0 ? ex.charAt(pos - 1) : "";
      var nextCh = ex.charAt(pos + h.length);
      var before = ex.slice(Math.max(0, pos - 3), pos);
      var after = ex.slice(pos + h.length, pos + h.length + 3);
      if (prevCh === "的") add("noun", 2);
      if (prevCh === "有") add("noun", 2); /* 很有魄力/有气派: sau 有 là danh từ trừu tượng */
      if (nextW && rawClassE(nextW).verb) { add("adv", 1); if (/[他她我你]$/.test(before)) add("adv", 1); } /* đứng trước động từ: phó từ cách thức (牢牢抓住) */
      if (/(很多|许多|不少|一些|每个|各种|所有|全部)$/.test(before)) add("noun", 2); /* sau lượng từ số nhiều là danh từ (很多海藻) */
      if (/^[了过着]$/.test(nextCh)) add("verb", 2);
      if (/[很太更最真挺]$/.test(before) || /(非常|特别|比较|十分|格外)$/.test(before)) add("adj", 2);
      if (nextCh === "地") { add("adj", 2); add("adv", 1); }
      if (/(想|要|会|能|可以|应该|必须|愿意|喜欢|决定|打算|准备|希望|开始|继续)$/.test(before)) add("verb", 2);
      if (/[把被给让叫]$/.test(before)) add("noun", 1);
      if (/[一二两三四五六七八九十几每这那]$/.test(before) || /(个|位|名|份|本|张|件|条|只|双|把|杯|瓶|碗|块|种|样|篇|台|辆|间|家|口|套|组|批|些)$/.test(before)) add("noun", 2);
      if (nextCh === "的") { add("noun", 1); add("adj", 1); }
      var nextW = (byHanziE()[after.substr(0, 2)] || [])[0] || (byHanziE()[after.substr(0, 1)] || [])[0];
      if (nextW) {
        var nc = rawClassE(nextW);
        if (nc.noun) add("verb", 1);
        if (nc.verb && (pos === 0 || /[，。；：]/.test(prevCh))) add("noun", 1);
      }
      if (/^(很|真|太|非常|特别|十分|格外)/.test(after)) add("noun", 2); /* chủ ngữ của vị ngữ tính từ (治安很好) */
      var prevW = (byHanziE()[before.substr(-2)] || [])[0] || (byHanziE()[before.substr(-1)] || [])[0];
      if (prevW && rawClassE(prevW).noun) add("noun", 1); /* ghép danh-danh (小区治安) */
      if (prevW && rawClassE(prevW).verb) add("noun", 1); /* vị trí tân ngữ sau động từ (使用名言) */
      if (/(已经|正在|刚刚|马上|立刻|常常|经常|总是|就|才|又|再|也|都|还)$/.test(before)) { add("verb", 1); add("adj", 1); }
    }
    if (/[者人员家师生长官警医]$/.test(h)) add("noun", 1);
    if (/[所院馆店场站校厂局部厅室房楼园市镇村区县省国岛山河湖海林田桥路街]$/.test(h)) add("noun", 2);
    if (/[签贴牌票证册单表图画照相影像片盘带线绳索链环圈套盒箱袋包瓶罐杯碗碟勺筷刀叉剪针钉锁镜灯烛炉灶锅壶桶盆缸坛]$/.test(h)) add("noun", 2);
    if (/化$/.test(h)) { add("verb", 1); add("noun", 1); }
    if (/性$/.test(h)) { add("noun", 1); add("adj", 1); }
    if (isTimeWord(h)) { add("noun", 2); add("adv", 1); }
    var glossHead = String(entry.m || "").toLowerCase().split(/[^a-zà-ỹ]+/).filter(Boolean)[0] || "";
    if (NOUN_GLOSS_HEAD_E[glossHead] || NOUN_GLOSS_ABSTRACT_E[glossHead] || NOUN_GLOSS_OBJECT_E[glossHead]) add("noun", 2);
    var out = {};
    Object.keys(score).forEach(function (k) { if (score[k] >= 2) out[k] = 1; });
    return out;
  }
  function coarseClassE(entry) {
    if (entry && entry._clsE) return entry._clsE;
    var out = rawClassE(entry);
    var hasReal = Object.keys(out).some(function (k) { return k !== "unknown"; });
    if (!hasReal && entry) {
      var inferred = inferClassE(entry);
      if (Object.keys(inferred).length) out = inferred;
    }
    if (entry) entry._clsE = out;
    return out;
  }
  /* 2 = trùng nguyên văn từ loại, 1 = giao nhau ở lớp thô, 0 = khác */
  function classMatchE(target, entry) {
    var tt = String(target && target.t || ""), et = String(entry && entry.t || "");
    if (tt && et && tt === et) return 2;
    var tc = coarseClassE(target), ec = coarseClassE(entry);
    for (var k in ec) { if (k !== "unknown" && tc[k]) return 1; }
    return 0;
  }
  var _distCacheE = {};
  function distractors(pool, valueOf, normOf, correctVal, n, rng, prefer, reject, ctx) {
    ctx = ctx || {};
    var target = ctx.target || null;
    var field = ctx.field || null;
    var level = ctx.level || (target ? Number(target.hsk) : 0);
    var correctN = normOf(correctVal);
    var cacheKey = null;
    if (target && target.entry_id && field) {
      cacheKey = [target.entry_id, field, ctx.poolKind || "", ctx.rejectKey || "", ctx.cacheSalt || "", ctx.listen ? 1 : 0].join("|");
    }
    var scored = cacheKey ? _distCacheE[cacheKey] : null;
    if (!scored) {
      var IDF = idfForLevelE(level);
      var ctxSem = target ? semContextE(target, IDF, level) : null;
      var frameCtx = ctx.blanked ? frameContextE(ctx.blanked) : null;
      var correctToneless = field === "p" ? tonelessPyE(correctVal) : "";
      var correctInitial = field === "p" ? pyInitialE(correctVal) : "";
      var sharedAcc = null;
      if (target && (field === "m" || field === "h")) {
        sharedAcc = {};
        var tokIdx = tokenIndexE(level);
        var seenTokA = {};
        ctxSem.tToks.forEach(function (t) {
          if (seenTokA[t]) return;
          seenTokA[t] = 1;
          var idfT = IDF[t] || 0;
          (tokIdx[t] || []).forEach(function (w) {
            if (!w.entry_id) return;
            var k = String(w.entry_id);
            var acc = sharedAcc[k] || (sharedAcc[k] = { shared: 0, count: 0 });
            acc.shared += idfT;
            acc.count++;
          });
        });
      }
      var correctToks = (field === "exM" || !target) ? meaningTokensE(correctVal) : null;
      var targetExGrams = {}, targetExGramN = 0;
      if (target && target.example) {
        var th = hanOnly(target.example);
        for (var tgi = 0; tgi + 1 < th.length; tgi++) targetExGrams[th.substr(tgi, 2)] = 1;
        targetExGramN = Object.keys(targetExGrams).length;
      }
      var correctGrams = null;
      if (field === "exZh" || field === "exM" || !target) {
        correctGrams = {};
        var ch = hanOnly(correctVal);
        for (var gi = 0; gi + 1 < ch.length; gi++) correctGrams[ch.substr(gi, 2)] = 1;
      }
      var synRank = target ? synRankE(target) : null;
      var altSounds = target ? altSoundsE(target) : {};
      var lookGroups = target ? EXAM_LOOK_GROUPS.filter(function (g) {
        return g.some(function (c) { return String(target.h).indexOf(c) >= 0; });
      }) : [];
      var candidates = (pool || []).slice();
      if (target && field === "p" && correctToneless) {
        var tIdx = tonelessIndexE();
        var inPoolP = poolIdSetE(pool, ctx.poolKind, level);
        (tIdx[correctToneless] || []).forEach(function (w) {
          if (w && w.entry_id && !inPoolP[String(w.entry_id)]) candidates.push(w);
        });
      }
      if (target && (field === "m" || field === "h")) {
        var inPool = poolIdSetE(pool, ctx.poolKind, level);
        synWordsE(target).forEach(function (w) {
          if (Math.abs(Number(w.hsk) - Number(target.hsk)) <= 1 && !inPool[String(w.entry_id)]) candidates.push(w);
        });
      }
      var twoPhase = !!(target && (field === "m" || field === "h"));
      var byNorm = {};
      var phaseA = [];
      var fieldValKey = field === "m" ? "vM" : field === "h" ? "vH" : field === "p" ? "vP" : field === "exM" ? "vExM" : field === "exZh" ? "vExZh" : null;
      var fieldNormKey = field === "m" ? "nM" : field === "h" ? "nH" : field === "p" ? "nP" : field === "exM" ? "nExM" : field === "exZh" ? "nExZh" : null;
      candidates.forEach(function (entry) {
        if (!entry) return;
        var st = entryStaticE(entry);
        var v = fieldValKey ? st[fieldValKey] : valueOf(entry);
        if (v == null || String(v).trim() === "") return;
        if (!twoPhase && reject && reject(entry, v)) return;
        var nv = fieldNormKey ? st[fieldNormKey] : cachedNormE(normOf, v);
        if (nv === correctN) return;
        if (target && st.h && st.h === String(target.h)) return;
        var sound = st.py.sound;
        if (target && (field === "p" || ctx.listen) && sound && altSounds[sound]) return;
        var score = 0, ambiguous = false, fit = 0, pending = false, clsM = 0, toneEq = false;
        var sameLen = !!(target && st.h && st.hLen === String(target.h).length);
        if (target && st.h) {
          clsM = classMatchE(target, entry);
          score += clsM === 2 ? 35 : clsM === 1 ? 25 : 0;
          if (Number(entry.hsk) !== Number(level)) score -= 6;
          if (sameLen) score += 2;
          if (twoPhase) {
            var acc = (sharedAcc && entry.entry_id) ? sharedAcc[String(entry.entry_id)] : null;
            var isShared = !!acc;
            var isSyn = !!(synRank && synRank[String(entry.entry_id || "")] !== undefined);
            var cLow0 = st.mLow;
            ambiguous = (!!cLow0 && !!ctxSem.tLow && (cLow0.indexOf(ctxSem.tLow) >= 0 || ctxSem.tLow.indexOf(cLow0) >= 0));
            pending = (isShared || isSyn) && !ambiguous;
            if (acc && !ambiguous) {
              var cData = entrySemE(entry, IDF, level);
              var ov = (ctxSem.tIdf && cData.idfSum) ? acc.shared / Math.sqrt(ctxSem.tIdf * cData.idfSum) : 0;
              var segBoost = 0, segClash = false, segSub = false;
              if (acc.count >= 2 || ctxSem.tMinSegTok <= 1 || cData.minSegTok <= 1) {
                for (var sgi = 0; sgi < cData.segs.length; sgi++) {
                  if (ctxSem.tSegSet[cData.segs[sgi]]) {
                    if (cData.segs[sgi].length >= Math.max(4, ctxSem.tLow.length * 0.5)) segClash = true;
                    else segBoost += 14;
                  }
                }
                for (var sga = 0; sga < ctxSem.tSegs.length && !segSub; sga++) {
                  for (var sgb = 0; sgb < cData.segs.length; sgb++) {
                    var tsx = ctxSem.tSegs[sga], csx = cData.segs[sgb];
                    if (csx.length >= 3 && tsx.length >= 3 && (tsx.indexOf(csx) >= 0 || csx.indexOf(tsx) >= 0)) { segSub = true; break; }
                  }
                }
              }
              var gInter = 0;
              for (var gtk in cData.glossSet) { if (ctxSem.tGlossSet[gtk]) gInter++; }
              var diceG = (2 * gInter) / Math.max(1, ctxSem.tGlossSetN + cData.glossSetN);
              if (ov > 0.6 || diceG >= 0.4 || segClash || segSub) ambiguous = true;
              /* câu nghĩa: đồng nghĩa hạng 1-2 có gloss bảo vệ được như
                 bản dịch đúng (筹划: bố trí/sắp xếp/chuẩn bị tổ chức
                 đều là nghĩa từ điển) — coi là mơ hồ */
              if (field === "m" && synRank && entry.entry_id && synRank[String(entry.entry_id)] != null && synRank[String(entry.entry_id)] <= 2) ambiguous = true;
              if (field === "m" && synRank && entry.entry_id && synRank[String(entry.entry_id)] === 8 && String(entry.h || "").split("").some(function (ch) { return String(target.h || "").indexOf(ch) >= 0; })) ambiguous = true; /* đồng nghĩa ngược chung chữ Hán (幸免/幸存): gloss bảo vệ được */
              /* đoạn nghĩa trùng nhau một nửa (đối thủ / đối phương):
                 bản dịch bảo vệ được dù Dice toàn gloss bị loãng bởi
                 gloss nhiều nghĩa */
              if (field === "m" && !ambiguous) {
                for (var sdi = 0; sdi < cData.segs.length && !ambiguous; sdi++) {
                  var cSegToks = {};
                  meaningTokensE(cData.segs[sdi]).forEach(function (t) { cSegToks[t] = 1; });
                  var cSegN = Object.keys(cSegToks).length;
                  if (!cSegN) continue;
                  for (var sdj = 0; sdj < ctxSem.tSegs.length; sdj++) {
                    var tSegToks = {};
                    meaningTokensE(ctxSem.tSegs[sdj]).forEach(function (t) { tSegToks[t] = 1; });
                    var tSegN = Object.keys(tSegToks).length;
                    if (!tSegN) continue;
                    var segInter = 0;
                    for (var stk in cSegToks) { if (tSegToks[stk]) segInter++; }
                    if ((2 * segInter) / (cSegN + tSegN) >= 0.5) { ambiguous = true; break; }
                  }
                }
              }
              else {
                score += ov * 90 + segBoost;
                if (isSyn) score += 15;
                if (field === "h" && !ctx.blanked) score += ov * 10;
                if (!isSyn) {
                  var revRank = synRankE(entry);
                  if (revRank && revRank[String(target.entry_id)] !== undefined) score += 25;
                }
              }
              pending = pending && !ambiguous;
            }
            if (isSyn && !ambiguous) score += (ctx.blanked ? 30 : 80) - synRank[String(entry.entry_id)] * 3;
            if (field === "m") {
              var lenRatio = Math.min(cLow0.length, ctxSem.tLow.length) / Math.max(1, Math.max(cLow0.length, ctxSem.tLow.length));
              score += lenRatio * 5;
              if (st.segN === ctxSem.tSegs.length) score += 3;
              if (lenRatio < 0.45) score -= 8;
            } else if (ctx.blanked) {
              fit = frameFitCtxE(entry.h, frameCtx);
              if (fit >= 1 && ctx.passageZh && ctx.passageZh.indexOf(st.h) >= 0) fit += 3;
              score += fit * 7;
              var sharedC = 0;
              String(entry.h).split("").forEach(function (c) { if (String(target.h).indexOf(c) >= 0) sharedC++; });
              score += sharedC * 2;
            } else {
              var sharedCh = 0;
              String(entry.h).split("").forEach(function (c) { if (String(target.h).indexOf(c) >= 0) sharedCh++; });
              score += sharedCh * 12;
              if (String(entry.h).charAt(0) === String(target.h).charAt(0)) score += 8;
              lookGroups.forEach(function (g) {
                if (g.some(function (c) { return String(entry.h).indexOf(c) >= 0; })) score += 7;
              });
              var tv = String(target.v || "").toLowerCase();
              if (st.hv0 && tv && st.hv0 === tv.charAt(0)) score += 1.5;
            }
          }
        }
        if (field === "p") {
          var pyInfo = st.py;
          var vt = pyInfo.toneless, ct = correctToneless;
          if (vt && ct) {
            if (vt === ct) { score += 40; toneEq = true; }
            var vi = pyInfo.initial, ci = correctInitial;
            if (vi === ci) score += 3;
            else if (PY_CONFUSE_E[ci] === vi) score += 5;
            var pre = 0; while (pre < Math.min(vt.length, ct.length) && vt.charAt(pre) === ct.charAt(pre)) pre++;
            score += pre * 1.6;
            var suf = 0; while (suf < Math.min(vt.length, ct.length) && vt.charAt(vt.length - 1 - suf) === ct.charAt(ct.length - 1 - suf)) suf++;
            score += suf * 1.2;
            if (vt.replace(/ng$/, "n") === ct.replace(/ng$/, "n") && vt !== ct) score += 6;
            score -= Math.abs(vt.length - ct.length) * 0.7;
          }
        } else if (field === "exM") {
          var vSet = exTokSetE(entry), inter = 0;
          correctToks.forEach(function (t) { if (vSet.set[t]) inter++; });
          score += (2 * inter / Math.max(1, vSet.n + correctToks.length)) * 40;
          var lr = Math.min(String(v).length, String(correctVal).length) / Math.max(1, Math.max(String(v).length, String(correctVal).length));
          score += lr * 5;
          if (target && entry.example) {
            var eData = exGramsE(entry), eInter = 0;
            for (var eg in eData.g) { if (targetExGrams[eg]) eInter++; }
            score += (2 * eInter / Math.max(1, eData.n + targetExGramN)) * 15;
          }
        } else if (field === "exZh") {
          var vh = hanOnly(v), vGrams = {}, vInter = 0;
          for (var vi2 = 0; vi2 + 1 < vh.length; vi2++) vGrams[vh.substr(vi2, 2)] = 1;
          Object.keys(vGrams).forEach(function (g) { if (correctGrams[g]) vInter++; });
          score += (2 * vInter / Math.max(1, Object.keys(vGrams).length + Object.keys(correctGrams).length)) * 30;
          score -= Math.abs(String(v).length - String(correctVal).length) * 0.3;
        } else if (!target) {
          score += (hanOnly(v).length > String(v).length * 0.4 ? hanziBigramDiceE(v, correctVal) : textDiceE(v, correctVal)) * 40;
        }
        var item = { entry: entry, value: String(v), norm: nv, score: score, ambiguous: ambiguous, fit: fit, sameLen: sameLen, sound: sound, pending: pending, cls: clsM, toneEq: toneEq };
        if (twoPhase) {
          if (!byNorm[nv] || byNorm[nv].score < score) byNorm[nv] = item;
        } else if (!byNorm[nv] || byNorm[nv].score < score) {
          byNorm[nv] = item;
        }
      });
      if (twoPhase) {
        /* Pha B: chỉ ứng viên tiềm năng (chung token nghĩa / đồng
           nghĩa / điểm rẻ cao nhất) mới qua cổng reject + tính độ
           giống đầy đủ — phần còn lại không bao giờ lọt top chọn. */
        var itemsA = Object.keys(byNorm).map(function (k) { return byNorm[k]; });
        itemsA.sort(function (a, b) { return b.score - a.score; });
        /* cổng reject (gloss chồng lấn / điền-cả-4 / lớp đóng) chỉ
           cần chạy cho nhóm đầu bảng — ứng viên bị loại luôn nằm ở
           nhóm điểm cao; thiếu ứng viên sạch thì mở rộng dần */
        var phaseB = itemsA.slice(0, 80), restA = itemsA.slice(80);
        function applyReject(it) {
          return !(reject && reject(it.entry, it.value));
        }
        scored = phaseB.filter(applyReject);
        var cleanCount = scored.filter(function (s) { return !s.ambiguous; }).length;
        var restIdx = 0;
        while (cleanCount < Math.max(n * 2, 6) && restIdx < restA.length) {
          var chunk = restA.slice(restIdx, restIdx + 80);
          restIdx += 80;
          var kept = chunk.filter(applyReject);
          scored = scored.concat(kept);
          cleanCount += kept.filter(function (s) { return !s.ambiguous; }).length;
        }
        scored.sort(function (a, b) { return b.score - a.score; });
      } else {
        scored = Object.keys(byNorm).map(function (k) { return byNorm[k]; })
          .sort(function (a, b) { return b.score - a.score; });
      }
      if (cacheKey) _distCacheE[cacheKey] = scored;
    }
    var clean = scored.filter(function (s) { return !s.ambiguous; });
    /* scored đã sắp giảm dần theo điểm khi dựng cache: phân tầng ổn
       định O(N) (hợp khung + cùng số chữ trước) thay vì sắp lại */
    var ordered = [];
    if (field === "p" && target) {
      /* bẫy thanh điệu lên đầu: cùng âm khác thanh trước, rồi cùng
         số chữ — từ loại không quan trọng với câu chọn pinyin */
      var pGroups = [[], [], [], []];
      clean.forEach(function (s) {
        if (s.toneEq && s.sameLen) pGroups[0].push(s);
        else if (s.toneEq) pGroups[1].push(s);
        else if (s.sameLen) pGroups[2].push(s);
        else pGroups[3].push(s);
      });
      ordered = pGroups[0].concat(pGroups[1], pGroups[2], pGroups[3]);
    } else if (ctx.blanked) {
      /* điền khuyết: hợp khung + đúng từ loại là tầng cao nhất —
         nhiễu phải nghe xuôi tai VÀ đúng ngữ pháp chỗ trống */
      var bGroups = [[], [], [], [], [], [], [], [], [], [], [], []];
      clean.forEach(function (s) {
        var fitT = s.fit >= 3 ? 0 : s.fit >= 1 ? 1 : 2;
        var clsT = s.cls >= 1 ? 0 : 1;
        var lenT = s.sameLen ? 0 : 1;
        var rank = fitT === 0 && clsT === 0 ? lenT
          : fitT === 0 ? 2 + lenT
          : clsT === 0 && fitT === 1 ? 4 + lenT
          : clsT === 0 ? 6 + lenT
          : fitT === 1 ? 8 + lenT
          : 10 + lenT;
        bGroups[rank].push(s);
      });
      ordered = [];
      bGroups.forEach(function (g) {
        var ex = g.filter(function (s) { return s.cls === 2; });
        var rest = g.filter(function (s) { return s.cls !== 2; });
        ordered = ordered.concat(ex, rest);
      });
      var sameClass = ordered.filter(function (s) { return s.cls >= 1; });
      if (sameClass.length >= n) ordered = sameClass; /* điền khuyết: nhiễu khác từ loại (一张趁早/斤/辆) lộ đáp án — chỉ dùng khi kho cùng loại cạn */
    } else if (target) {
      var mGroups = [[], [], [], [], [], []];
      clean.forEach(function (s) {
        var rank = s.cls === 2 ? (s.sameLen ? 0 : 1)
          : s.cls === 1 ? (s.sameLen ? 2 : 3)
          : (s.sameLen ? 4 : 5);
        mGroups[rank].push(s);
      });
      ordered = mGroups[0].concat(mGroups[1], mGroups[2], mGroups[3], mGroups[4], mGroups[5]);
    } else {
      ordered = clean.slice();
    }
    /* xáo trong nhóm ứng viên gần điểm cao nhất để các đề không trùng nhiễu */
    if (ordered.length > n) {
      var top = ordered[0].score, win = 0;
      while (win < ordered.length && win < n + 2 && ordered[win].score >= top * 0.8) win++;
      if (win >= n) ordered = shuffle(ordered.slice(0, win), rng).concat(ordered.slice(win));
    }
    var out = [], seen = {};
    seen[correctN] = 1;
    var usedSound = {};
    if (target && (ctx.listen || field === "p")) {
      var alt = altSoundsE(target);
      Object.keys(alt).forEach(function (k) { usedSound[k] = 1; });
    }
    var targetInitial = target ? pyInfoE(target).initial : "";
    var capInitial = !!(target && (field === "p" || ctx.listen));
    var sameInitialUsed = 0;
    function tryPick(item, enforceCap) {
      if (seen[item.norm]) return false;
      if (usedSound[item.sound] && item.sound) return false;
      if (enforceCap && capInitial && !item.toneEq && targetInitial && pyInfoE(item.entry).initial === targetInitial && sameInitialUsed >= 1) return false;
      seen[item.norm] = 1;
      if (item.sound) usedSound[item.sound] = 1;
      if (capInitial && targetInitial && pyInfoE(item.entry).initial === targetInitial) sameInitialUsed++;
      out.push(item.value);
      return true;
    }
    for (var i = 0; i < ordered.length && out.length < n; i++) tryPick(ordered[i], true);
    for (var j = 0; j < ordered.length && out.length < n; j++) tryPick(ordered[j], false);
    return out;
  }
  /* Đột biến nghĩa tiếng Việt một chi tiết (số / thời gian / đại từ /
     phủ định / địa điểm) — bẫy chi tiết kiểu đề thật cho câu nghe
     chọn nghĩa: phương án nghe rất giống đáp án đúng nhưng sai đúng
     một điểm kiểm chứng được bằng tai. Trả null nếu không đổi được. */
  function brokenViE(text) {
    var t = String(text || "");
    if (/\blà\s+(học(?! sinh| viên)|đi|làm|ăn|uống|chơi|ngủ|đọc|viết|nói|nghe|xem|mua|bán|về|đến|ở|chạy|ngồi|đứng|bơi|hát|nhảy|tắm|giặt|nấu|dọn|quét|lau|rửa|cắt|may|đan|thêu|vẽ|chụp|quay|ghi|chép|dịch|dạy|thi|kiểm tra)(?=$|[^a-zà-ỹ])/i.test(t)) return true; /* "là + động từ" dịch máy (Chỉ có mấy người họ là học tiếng Trung); (?=$|[^a-zà-ỹ]) thay \b vì \b ASCII không khớp sau chữ có dấu (ở/về/ngủ/vẽ) */
    if (/chúng\s+(anh ấy|cô ấy|anh ta|cô ta|ông ấy|bà ấy|họ|nó)(?=$|[^a-zà-ỹ])/i.test(t)) return true; /* chồng chủ ngữ: "Chúng anh ấy dừng lại..." hỏng */
    if (/(nhiều|ít)\s+(hai|ba|bốn|sáu|bảy|tám|chín|mười)(?=$|[^a-zà-ỹ])/i.test(t)) return true; /* "Nhiều hai đã trôi qua" hỏng: nhiều/ít + số đếm thiếu danh từ ("năm" ở đây là danh từ năm) */
    if (/không(?=$|[^a-zà-ỹ])\s+rất(?=$|[^a-zà-ỹ])/i.test(t)) return true; /* "không rất xinh" hỏng: phủ định mức độ phải dùng "không ... lắm" */
    if (/không(?=$|[^a-zà-ỹ])\s+hơi(?=$|[^a-zà-ỹ])/i.test(t)) return true; /* "không hơi ngượng ngùng" hỏng: phủ định + hơi + tính từ vỡ, cùng họ không rất */
    if (/không(?=$|[^a-zà-ỹ])\s+là(?=$|[^a-zà-ỹ])/i.test(t)) return true; /* "Anh ấy không là nhân vật chính" hỏng: phủ định của "là" phải dùng "không phải là" */
    if (/không(?=$|[^a-zà-ỹ])\s+vẫn(?=$|[^a-zà-ỹ])/i.test(t)) return true; /* "Bạn không vẫn là học sinh à?" hỏng trật tự: phủ định không đứng trước "vẫn" */
    if (/không có thể(?=$|[^a-zà-ỹ])/i.test(t)) return true; /* "Tôi không có thể dùng...không?" hỏng: phủ định của "có thể" là "không thể" */
    if (/chỉ(?=$|[^a-zà-ỹ])[^.]*mà còn(?=$|[^a-zà-ỹ])/i.test(t) && !/không chỉ/i.test(t)) return true; /* "chỉ có học sinh mà còn có nhiều phụ huynh" thiếu phủ định: khung phải là "không chỉ ... mà còn" */
    if (/bất kỳ[^.?!]*\bnào\b/i.test(t) && !/không|chẳng|chưa|\?/i.test(t)) return true; /* mảnh cực tính: "để lại bất kỳ dấu vết nào" khẳng định trần vỡ, bất kỳ...nào cần phủ định/câu hỏi */
    if (/không(?=$|[^a-zà-ỹ])[^.]*quá(?=$|[^a-zà-ỹ])[^.]*rồi(?=$|[^a-zà-ỹ])/i.test(t)) return true; /* khung quá mức 太…了 phủ định phải dùng "đâu": "không đi chậm quá rồi" hỏng */
    if (/(năm ngoái|năm nay|sang năm|hôm nay|hôm qua|ngày mai|tuần này|tuần sau|tuần trước|tháng này|tháng sau|tháng trước|sáng nay|chiều nay|tối nay)(?=$|[^a-zà-ỹ])[^.?!]*(khác|hơn|kém)(?=$|[^a-zà-ỹ])[^.?!]*\1(?=$|[^a-zà-ỹ])/i.test(t)) return true; /* so sánh thời gian tự quy chiếu: "năm ngoái hoàn toàn khác năm ngoái" tự mâu thuẫn */
    if (/[。！？；]/.test(t)) return true; /* dấu câu CJK trong câu tiếng Việt (cao。) hỏng trình bày */
    return false;
  }
  function mutateViMeaningE(text, rng) {
    var s = String(text || "");
    if (s.length < 10) return null;
    function capLike(orig, rep) {
      if (orig && orig.charAt(0) === orig.charAt(0).toUpperCase() && orig.charAt(0) !== orig.charAt(0).toLowerCase()) {
        return rep.charAt(0).toUpperCase() + rep.slice(1);
      }
      return rep;
    }
    function swapWord(str, a, b) {
      var re = new RegExp("(^|[^a-zà-ỹ])(" + a + ")(?=$|[^a-zà-ỹ])", "i");
      var m = str.match(re);
      if (!m) return null;
      return str.replace(re, function (whole, pre, hit) { return pre + capLike(hit, b); });
    }
    var strategies = [
      function () { /* số Ả Rập */
        var m = s.match(/\d+/);
        if (!m) return null;
        var num = parseInt(m[0], 10);
        var alts = [num + 1, num - 1, num + 2, num * 2, num + 5].filter(function (v) { return v > 0 && v !== num; });
        return s.replace(m[0], String(pickOne(alts, rng)));
      },
      function () { /* từ chỉ thời gian */
        var pairs = [["buổi sáng", "buổi chiều"], ["buổi sáng", "buổi tối"], ["buổi chiều", "buổi tối"], ["sáng nay", "chiều nay"], ["hôm nay", "ngày mai"], ["hôm nay", "hôm qua"], ["ngày mai", "hôm qua"], ["tuần này", "tuần sau"], ["tuần này", "tuần trước"], ["năm nay", "năm ngoái"], ["năm nay", "sang năm"], ["tháng này", "tháng sau"], ["thứ hai", "thứ ba"], ["thứ hai", "thứ tư"], ["thứ ba", "thứ năm"], ["thứ sáu", "thứ bảy"], ["chủ nhật", "thứ bảy"], ["cuối tuần", "đầu tuần"]];
        var ps = shuffle(pairs, rng);
        for (var i = 0; i < ps.length; i++) {
          var r = swapWord(s, ps[i][0], ps[i][1]) || swapWord(s, ps[i][1], ps[i][0]);
          if (r) return r;
        }
        return null;
      },
      function () { /* số đếm tiếng Việt (trừ "một" dễ thành cụm cố định) */
        var nums = ["hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín", "mười"];
        var ns = shuffle(nums, rng);
        function numSwapOk(numWord) {
          var re = new RegExp("(^|[^a-zà-ỹ])(" + numWord + ")(?=$|[^a-zà-ỹ])", "i");
          var m = s.match(re);
          if (!m) return false;
          var idx = s.indexOf(m[2], m.index);
          var after = (s.slice(idx + m[2].length).trim().split(/\s+/)[0] || "").toLowerCase().replace(/[^a-zà-ỹ]+$/, "");
          var before = (s.slice(0, idx).trim().split(/\s+/).pop() || "").toLowerCase().replace(/^[^a-zà-ỹ]+/, "");
          if (numWord === "năm") {
            if (/^(sau|trước|nay|kia|đó|ấy|qua|tới|ngoái|học|đã|trôi|tháng)$/.test(after)) return false; /* năm sau/trước/nay/đã trôi: danh từ thời gian, không phải số 5 (Năm sau -> Hai sau hỏng) */
            if (/^(sang|mỗi|đầu|cuối|vào|từ|đến|trong|cả|những|các|nhiều|ít|vài|mấy|bao|hơn|gần|khoảng|suốt|hằng|mọi|từng|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười)$/.test(before)) return false; /* Nhiều năm / mười năm / mấy năm: năm là danh từ năm (Nhiều hai đã trôi qua hỏng) */
          }
          if (numWord === "ba" && idx === 0 && m[2].charAt(0) === "B") return false; /* Ba đầu câu = bố */
          return true;
        }
        for (var i = 0; i < ns.length; i++) {
          if (!numSwapOk(ns[i])) continue;
          var others = nums.filter(function (x) { return x !== ns[i]; });
          var r = swapWord(s, ns[i], pickOne(others, rng));
          if (r) return r;
        }
        return null;
      },
      function () { /* đại từ chủ thể */
        /* không đổi anh ấy<->cô ấy: cả hai đều là tā, tai không
           phân biệt được — câu hỏi sẽ có hai đáp án bảo vệ được */
        var pairs = [["tôi", "anh ấy"], ["tôi", "cô ấy"], ["chúng tôi", "họ"], ["bạn", "anh ấy"], ["chúng ta", "họ"]]; /* không đổi "mình" (phản thân 自己) thành đại từ đồng chỉ: "phủ nhận anh ấy đã mắc lỗi" vẫn đúng */
        var hasStandaloneToi = /(^|[^a-zà-ỹ])tôi(?=$|[^a-zà-ỹ])/i.test(s.replace(/chúng tôi/gi, " ")); /* đổi "tôi" trong "Chúng tôi" -> "Chúng anh ấy" chồng chủ ngữ hỏng */
        var hasStandaloneBan = /(^|[^a-zà-ỹ])bạn(?=$|[^a-zà-ỹ])/i.test(s.replace(/chúng bạn/gi, " "));
        var ps = shuffle(pairs, rng);
        for (var i = 0; i < ps.length; i++) {
          if ((ps[i][0] === "tôi" || ps[i][1] === "tôi") && !hasStandaloneToi) continue;
          if ((ps[i][0] === "bạn" || ps[i][1] === "bạn") && !hasStandaloneBan) continue;
          var r = swapWord(s, ps[i][0], ps[i][1]) || swapWord(s, ps[i][1], ps[i][0]);
          if (r) return r;
        }
        return null;
      },
      function () { /* bỏ phủ định */
        if (!/(^|\s)không(\s|$)/i.test(s)) return null;
        if (/không\s+(ai|thể|sao|những|bao giờ|hề|gì|nào|đâu|mấy)(?=$|[^a-zà-ỹ])/i.test(s)) return null; /* "Không ai có thể..." -> "ai có thể..." mảnh vỡ; "không thể" -> "thể..." hỏng */
        if (/\bkhông\s+\S+\s+(gì|nào|đâu|sao|ai|mấy|bao nhiêu)(?=$|[^a-zà-ỹ])/i.test(s)) return null; /* "không biết gì" -> "biết gì" mảnh hỏi vỡ (Anh ấy hoàn toàn biết gì) */
        if (/bất kỳ[^.]*\bnào\b/i.test(s)) return null; /* "không để lại bất kỳ dấu vết nào" -> bỏ không để lại mảnh cực tính vỡ */
        var r = s.replace(/\s*không\s+/i, " ").replace(/\s+/g, " ").trim();
        if (/^(ai|gì|nào|đâu|sao|thế nào|bao nhiêu|mấy|khi nào|ở đâu)(?=$|[^a-zà-ỹ])/i.test(r)) return null;
        return r.charAt(0).toUpperCase() + r.slice(1);
      },
      function () { /* thêm phủ định sau đại từ đầu câu */
        if (/(^|\s)không(\s|$)/i.test(s)) return null;
        var m = s.match(/^(Chúng tôi|Chúng ta|Anh ấy|Cô ấy|Anh ta|Cô ta|Ông ấy|Bà ấy|Tôi|Họ|Bạn|Mình|Em|Chị|Anh|Cô|Ông|Bà)\s+(đã\s+)?/);
        if (!m) return null;
        if (/^đang\s/i.test(s.slice(m[0].length))) return null; /* "không đang họp" hỏng tiếng Việt */
        if (/quá(?=$|[^a-zà-ỹ])[^.]*rồi(?=$|[^a-zà-ỹ])/i.test(s)) return null; /* khung quá mức 太…了: "Bạn đi chậm quá rồi" chèn không thành "không đi chậm quá rồi" hỏng (phải dùng "đâu") */
        if (/^rất\s/i.test(s.slice(m[0].length))) return null; /* "Cô ấy không rất xinh" hỏng: phủ định + rất + tính từ phải dùng "không ... lắm" */
        if (/^hơi\s/i.test(s.slice(m[0].length))) return null; /* "Cô ấy không hơi ngượng ngùng" hỏng: phủ định + hơi + tính từ vỡ */
        return m[1] + (m[2] ? " đã không " : " không ") + s.slice(m[0].length);
      },
      function () { /* địa điểm / hoạt động */
        var pairs = [["ở nhà", "ở trường"], ["ở nhà", "ở công ty"], ["ở trường", "ở nhà"], ["ở công ty", "ở nhà"], ["về nhà", "đến trường"], ["đi học", "đi làm"], ["đi làm", "đi học"], ["ở thư viện", "ở nhà"], ["ở bệnh viện", "ở nhà"]];
        var ps = shuffle(pairs, rng);
        for (var i = 0; i < ps.length; i++) {
          var r = swapWord(s, ps[i][0], ps[i][1]) || swapWord(s, ps[i][1], ps[i][0]);
          if (r) return r;
        }
        return null;
      }
    ];
    var order = shuffle(strategies.map(function (_, i) { return i; }), rng);
    for (var oi = 0; oi < order.length; oi++) {
      var r = strategies[order[oi]]();
      if (r && r !== s && r.length >= 8 && !brokenViE(r)) return r;
    }
    return null;
  }
  /* Diễn đạt lại một câu tiếng Trung bằng thay từ đồng nghĩa cùng loại
     (bản đồ ngữ nghĩa) — đáp án đúng không còn chép nguyên văn bài đọc
     nên dò chữ khớp không còn hiệu quả (đợt 2). Chỉ thay từ nội dung
     có vị trí "sạch"; kết quả phải khác câu gốc nhưng vẫn giữ ý. */
  var _byHanziE = null;
  function byHanziE() {
    if (_byHanziE) return _byHanziE;
    _byHanziE = {};
    allWords().forEach(function (w) {
      if (w && w.h) {
        var k = String(w.h);
        if (!_byHanziE[k]) _byHanziE[k] = [];
        _byHanziE[k].push(w);
      }
    });
    return _byHanziE;
  }
  function wordsInSentenceE(s, poolLevel) {
    var map = byHanziE(), out = [], seen = {};
    var str = String(s || "");
    for (var i = 0; i < str.length; i++) {
      for (var L = 2; L <= 4 && i + L <= str.length; L++) {
        var sub = str.substr(i, L);
        var entries = map[sub];
        if (!entries) continue;
        entries.forEach(function (w) {
          if (poolLevel && Number(w.hsk) !== Number(poolLevel)) return;
          var key = String(w.entry_id || w.h + "|" + w.p);
          if (!seen[key]) { seen[key] = 1; out.push(w); }
        });
      }
    }
    return out;
  }
  /* Cặp hoán đổi an toàn đã kiểm chứng kết hợp từ — ưu tiên dùng
     trước thay đồng nghĩa tự do (ít hỏng câu hơn hẳn). */
  var PARA_SWAPS_E = [
    ["觉得", "感到"], ["感到", "觉得"], ["认为", "觉得"], ["可以", "能"], ["能", "可以"],
    ["马上", "立刻"], ["立刻", "马上"], ["经常", "常常"], ["常常", "经常"],
    ["刚才", "刚刚"], ["刚刚", "刚才"], ["非常", "十分"], ["十分", "非常"],
    ["一起", "一块儿"], ["一块儿", "一起"], ["大概", "大约"], ["大约", "大概"],
    ["重要", "要紧"], ["高兴", "开心"], ["开心", "高兴"], ["喜欢", "喜爱"],
    ["老师", "教师"], ["教师", "老师"], ["朋友", "伙伴"], ["现在", "如今"],
    ["希望", "盼望"], ["应该", "应当"],
    ["参加", "参与"], ["参与", "参加"], ["完成", "做完"], ["选择", "挑选"],
    ["发现", "发觉"], ["忘记", "忘掉"], ["告诉", "告知"], ["回答", "答复"],
    ["努力", "用功"], ["认真", "仔细"], ["仔细", "认真"], /* 清楚->明白 bỏ: 声音清楚了 -> 声音明白了 sai kết hợp */
    ["漂亮", "美丽"], ["美丽", "漂亮"], ["好看", "漂亮"], ["许多", "很多"],
    ["特别", "格外"], ["普通", "平常"], ["有名", "出名"], ["出名", "有名"],
    ["方便", "便利"], ["舒服", "舒适"], ["舒适", "舒服"], ["干净", "清洁"],
    ["安静", "宁静"], ["宁静", "安静"], ["贵", "昂贵"], ["忙", "忙碌"],
    ["累", "疲倦"], ["饿", "饥饿"], ["冷", "寒冷"], ["热", "炎热"],
    ["远", "遥远"], ["对", "正确"], ["美", "美丽"],
    ["快", "迅速"], ["慢", "缓慢"], ["问", "询问"], ["学", "学习"]
  ];
  var _paraCacheE = {};
  function paraphraseSentenceE(s, poolAll, rng, sentSet) {
    var fp = sentSet ? (Object.keys(sentSet).length + ":" + (Object.keys(sentSet)[0] || "")) : "";
    var key = String(s || "") + "##" + fp;
    if (key in _paraCacheE) return _paraCacheE[key];
    var r = paraphraseSentenceRawE(s, poolAll, rng, sentSet);
    _paraCacheE[key] = r;
    return r;
  }
  function paraphraseSentenceRawE(s, poolAll, rng, sentSet) {
    s = String(s || "");
    if (s.length < 6) return null;
    var COMPLEMENT_SET = { "起来": 1, "下去": 1, "出来": 1, "进去": 1, "过来": 1, "过去": 1, "上来": 1, "下来": 1, "回来": 1, "回去": 1, "出去": 1, "进来": 1, "上来": 1, "起来": 1, "开来": 1, "起来": 1 };
    var cands = wordsInSentenceE(s, 0).filter(function (w) {
      var h = String(w.h || "");
      if (isNumeralWord(h) || PRONOUN_SET[h] || isTimeWord(h) || POSITION_SET[h]) return false;
      if (COMPLEMENT_SET[h]) return false; /* bổ ngữ xu hướng (看起来): thay sẽ phá cấu trúc */
      if (/^(可以|能|可能|应该|要|会|想|愿意|敢|必须|需要)$/.test(h)) return false; /* động từ năng nguyện: đổi là lệch thể thức */
      if (/^(星期|周|月|年|天|小时|分钟|秒|时候|时间)$/.test(h)) return false; /* đơn vị thời gian: kết hợp cố định */
      if (coarseClassE(w).prep) return false; /* giới từ (对/把/给...): thay sẽ phá cấu trúc (对着事实) */
      var t = String(w.t || "");
      if (!/Danh từ|Động từ|Tính từ|Phó từ/.test(t)) return false;
      return cleanIndexOf(s, h) >= 0;
    });
    /* ưu tiên thay từ ở GIỮA câu: bẻ gãy chuỗi nguyên văn dài nhất
       mà người quét bài dựa vào */
    var center = s.length / 2;
    cands.sort(function (a, b) {
      return Math.abs(cleanIndexOf(s, String(a.h)) - center) - Math.abs(cleanIndexOf(s, String(b.h)) - center);
    });
    var shuffled = shuffle(cands.slice(0, 4), rng).concat(cands.slice(4));
    var result = s, replaced = 0;
    /* hoán đổi an toàn trước: một cặp đã kiểm chứng kết hợp từ */
    var swapOrder = shuffle(PARA_SWAPS_E.map(function (_, i) { return i; }), rng);
    var adjMap0 = wordAdjE();
    for (var swi = 0; swi < swapOrder.length && replaced < 1; swi++) {
      var swPair = PARA_SWAPS_E[swapOrder[swi]];
      var swIdx0 = cleanIndexOf(result, swPair[0]);
      if (swIdx0 < 0) continue;
      var _hzSet113 = allWordHanziSet();
      var _cov113 = false;
      for (var _wl = swPair[0].length + 1; _wl <= 3 && !_cov113; _wl++) {
        for (var _ws = Math.max(0, swIdx0 - _wl + 1); _ws <= swIdx0 && _ws + _wl <= result.length; _ws++) {
          if (_hzSet113[result.substr(_ws, _wl)]) { _cov113 = true; break; }
        }
      }
      if (_cov113) continue; /* chữ nằm trong từ dài hơn (美国 chứa 美): thay một chữ tạo 美丽国 — khóa sai hẳn */
      if (swPair[0].length === 1 && (result.charAt(swIdx0 + 1) === swPair[0] || (swIdx0 > 0 && result.charAt(swIdx0 - 1) === swPair[0]))) continue; /* chữ nằm trong điệp từ AA (慢慢/缓缓): thay một chữ tạo 缓慢慢 vỡ */
      if (swPair[0] === "好看" && swPair[1] === "漂亮" && /(电影|电视|电视剧|动画|视频|录像|节目|书|小说|故事|文章|报纸|杂志|新闻|漫画|绘本|影片|短片|纪录片|话剧|歌剧|相声|小品|评书|广播剧|音乐|歌曲|歌词|台词|字幕|标题|题目|短文|诗歌|散文|论文|作文|日记|笔记|信|邮件|短信|留言|评论|广告|游戏|比赛|表演|演出)/.test(result)) continue; /* 好看 của phim/sách = hay, dễ xem; 漂亮 = đẹp hình thức: 电影很好看 -> 很漂亮 lệch nghĩa */
      /* từ hoán đổi đứng trước tiểu từ thể （着/了/过) là giới từ/động
         từ gắn thể: thay sẽ hỏng câu (对着 -> 正确着) */
      if ("着了过".indexOf(result.charAt(swIdx0 + swPair[0].length)) >= 0) continue;
      if (/^(对|把|被|让|给|跟|向|从|到|在|用|为|替|靠|按|照|通过|经过|沿着|顺着|对于|关于|按照|根据|除了|为了|因为|由于)$/.test(swPair[0])) continue;
      if (swIdx0 > 0 && "一二两三四五六七八九十这那每".indexOf(result.charAt(swIdx0 - 1)) >= 0) continue;
      if (swIdx0 > 0 && /[点分秒]$/.test(result.substr(0, swIdx0))) continue; /* từ nằm trong biểu thức giờ giấc (九点十分=9:10): hoán đổi phá giờ (九点非常) */
      var pvVoc = swIdx0 > 0 ? result.charAt(swIdx0 - 1) : "";
      var nxVoc = result.charAt(swIdx0 + swPair[0].length);
      if ((pvVoc === "" || "“「：，、；".indexOf(pvVoc) >= 0) && ("，、！：".indexOf(nxVoc) >= 0 || (nxVoc === "好" && "“「：".indexOf(pvVoc) >= 0))) continue; /* vị trí xưng hô trực tiếp (老师，…/老师好): từ đồng nghĩa nghề nghiệp (教师) không dùng để xưng hô */
      if (/^(十分|非常|特别|格外|相当)$/.test(swPair[0]) && swIdx0 > 0 && /[点分]$/.test(result.substr(0, swIdx0))) continue;
      /* hoán đổi cũng phải qua cổng kết hợp từ hai phía (说错话->说错误话 chết ở đây) */
      if (swPair[1].length >= 2) {
        var adj0 = adjMap0[swPair[1]];
        if (!adj0) continue;
        var pv0 = swIdx0 > 0 ? result.charAt(swIdx0 - 1) : "";
        var nx0 = swIdx0 + swPair[0].length < result.length ? result.charAt(swIdx0 + swPair[0].length) : "";
        /* cặp hoán đổi đã thẩm định: chỉ cần MỘT phía chữ Hán có
           chứng cứ kết hợp (cổng lưu loát + độ giống phía sau vẫn
           giữ); cả hai phía đều không có chứng cứ mới loại */
        var pvHan = pv0 && /[\u4e00-\u9fff]/.test(pv0), nxHan = nx0 && /[\u4e00-\u9fff]/.test(nx0);
        if ((pvHan || nxHan) && !(pvHan && adj0.L[pv0]) && !(nxHan && adj0.R[nx0])) continue;
      }
      result = result.slice(0, swIdx0) + swPair[1] + result.slice(swIdx0 + swPair[0].length);
      replaced++;
    }
    for (var i = 0; i < shuffled.length && replaced < 2; i++) {
      var w = shuffled[i];
      var idx = cleanIndexOf(result, String(w.h));
      if (idx < 0) continue;
      if ("着了过".indexOf(result.charAt(idx + String(w.h).length)) >= 0) continue; /* từ gắn thể: thay sẽ phá cấu trúc */
      /* cụm lượng từ + danh từ (一家人, 这本书) là kết hợp cố định:
         thay danh từ sẽ phá cụm — bỏ qua vị trí này */
      if (idx > 0 && "一二两三四五六七八九十这那每".indexOf(result.charAt(idx - 1)) >= 0) continue;
      if (idx > 0 && /[点分秒刻时]$/.test(result.substr(0, idx))) continue; /* từ nằm trong biểu thức giờ giấc (九点十分=9:10, 三十分钟): thay đồng nghĩa phá giờ (九点非常) — vòng thay thứ hai cũng phải qua cổng này */
      if (/[钟秒分刻]$/.test(result.charAt(idx + String(w.h).length))) continue; /* từ đứng trước đơn vị giờ (十分钟): kết hợp cố định */
      var pvVoc2 = idx > 0 ? result.charAt(idx - 1) : "";
      var nxVoc2 = result.charAt(idx + String(w.h).length);
      if ((pvVoc2 === "" || "“「：，、；".indexOf(pvVoc2) >= 0) && ("，、！：".indexOf(nxVoc2) >= 0 || (nxVoc2 === "好" && "“「：".indexOf(pvVoc2) >= 0))) continue; /* xưng hô trực tiếp (老师，…): thay đồng nghĩa phá cách xưng hô (教师，…) */
      /* thuật ngữ ghép 4 chữ (新闻传播 = tên ngành): từ đứng cạnh
         một từ ngân hàng khác tạo thành cụm thuật ngữ — thay một
         nửa sẽ phá tên gọi, bỏ qua */
      var hanziSetP = allWordHanziSet();
      if (hanziSetP[result.substr(idx + String(w.h).length, 2)] || (idx >= 2 && hanziSetP[result.substr(idx - 2, 2)])) continue;
      var wGlossSet = {};
      meaningTokensE(w.m).forEach(function (t) { wGlossSet[t] = 1; });
      var wGlossN = Object.keys(wGlossSet).length;
      var adjMap = wordAdjE();
      var syns = synWordsE(w).filter(function (sw) {
        var sh = String(sw.h || "");
        if (!sh || sh.length < 2 || sh === String(w.h) || result.indexOf(sh) >= 0) return false; /* từ 1 chữ thay vào gần như luôn phá kết hợp (感到->感) */
        if (Math.abs(sh.length - String(w.h).length) > 1) return false;
        if (sh.indexOf(String(w.h)) >= 0 || String(w.h).indexOf(sh) >= 0) return false; /* 电视->电视台, 车厢->舱: lệch nghĩa */
        if (classMatchE(w, sw) < 1) return false;
        /* kết hợp từ phải có thật ở cả hai phía trong corpus
           (这段时候, 体育完, 不重大 đều chết ở cổng này) */
        var adj = adjMap[sh];
        if (sh.length >= 2) {
          if (!adj) return false;
          var prevCh = idx > 0 ? result.charAt(idx - 1) : "";
          var nextCh = idx + String(w.h).length < result.length ? result.charAt(idx + String(w.h).length) : "";
          if (prevCh && /[\u4e00-\u9fff]/.test(prevCh) && !adj.L[prevCh]) return false;
          if (nextCh && /[\u4e00-\u9fff]/.test(nextCh) && !adj.R[nextCh]) return false;
          var pcIdx = idx - 1;
          while (pcIdx >= 0 && "的了是在地得".indexOf(result.charAt(pcIdx)) >= 0) pcIdx--;
          var prevContentCh = pcIdx >= 0 ? result.charAt(pcIdx) : "";
          if (prevContentCh && prevContentCh !== prevCh && /[\u4e00-\u9fff]/.test(prevContentCh) && !adj.L[prevContentCh]) return false;
          var ncIdx = idx + String(w.h).length;
          while (ncIdx < result.length && "的了着过吗呢吧啊呀".indexOf(result.charAt(ncIdx)) >= 0) ncIdx++;
          var nextContentCh = ncIdx < result.length ? result.charAt(ncIdx) : "";
          if (nextContentCh && nextContentCh !== nextCh && /[\u4e00-\u9fff]/.test(nextContentCh) && !adj.R[nextContentCh]) return false;
        }
        /* nghĩa phải giao nhau thật (Dice >= 0.34): chặn thay từ
           đồng nghĩa lệch nghĩa kiểu 箱子->盒子, 汉语->汉字 */
        var sToks = meaningTokensE(sw.m), inter = 0, seenS = {};
        sToks.forEach(function (t) { if (!seenS[t]) { seenS[t] = 1; if (wGlossSet[t]) inter++; } });
        var dice = (2 * inter) / Math.max(1, wGlossN + Object.keys(seenS).length);
        if (!(dice >= 0.85 && inter >= 2)) return false; /* 正常->平凡 (dice .67) lệch sắc thái; chỉ giữ cặp gloss gần như trùng hẳn */
        var wFirst95 = meaningTokensE(String(w.m || "").split(/[;；]/)[0]), sFirst95 = meaningTokensE(String(sw.m || "").split(/[;；]/)[0]);
        var headInter95 = sFirst95.filter(function (t95) { return wFirst95.indexOf(t95) >= 0; }).length;
        if ((2 * headInter95) / Math.max(1, wFirst95.length + sFirst95.length) < 0.6) return false; /* nghĩa đầu gloss phải gần như trùng (计划 {kế,hoạch} -> 设计 {thiết,kế} chỉ giao token "kế": thay là phá nghĩa câu) */
        /* cặp chung một chữ Hán (学校/大学) dễ là quan hệ bao hàm
           (trường học -> đại học): đòi bằng chứng nghĩa mạnh hơn */
        var sharesChar = false;
        for (var sci = 0; sci < sh.length; sci++) if (String(w.h).indexOf(sh.charAt(sci)) >= 0) { sharesChar = true; break; }
        if (sharesChar && inter < 3 && dice < 0.85) return false;
        /* chặn đổi nghĩa lật ngược (睡觉->失眠: nghĩa nhiễu chứa
           "mất/không" mà nghĩa gốc không có) */
        var NEG_TOK = { "mất": 1, "không": 1, "chẳng": 1, "thiếu": 1, "hết": 1 };
        for (var nt in seenS) { if (NEG_TOK[nt] && !wGlossSet[nt]) return false; }
        return true;
      });
      if (!syns.length) continue;
      syns.sort(function (a, b) {
        return Math.abs(String(a.h).length - String(w.h).length) - Math.abs(String(b.h).length - String(w.h).length);
      });
      var pick = syns[Math.floor(rng() * Math.min(2, syns.length))];
      result = result.slice(0, idx) + String(pick.h) + result.slice(idx + String(w.h).length);
      replaced++;
    }
    if (!replaced) return null; /* hoán đổi an toàn đã chạy ở đầu hàm, có cổng kết hợp từ */
    if (result === s) return null;
    /* chặn artefacts lặp chữ do thay từ (vd "十次次"): cặp chữ
       trùng nhau xuất hiện trong kết quả mà câu gốc không có */
    var dupNew = false;
    for (var di2 = 0; di2 + 1 < result.length; di2++) {
      if (result.charAt(di2) === result.charAt(di2 + 1) && s.indexOf(result.substr(di2, 2)) < 0) { dupNew = true; break; }
    }
    if (dupNew) return null;
    /* câu diễn đạt lại phải trôi chảy như câu gốc: tỉ lệ bigram
       có thật trong corpus không tụt quá 0.15 và không dưới 0.8 */
    function fluencyOf(str) {
      var h = hanOnly(str), bg = hanziBigramsE(), hit = 0, tot = 0;
      for (var fi = 0; fi + 1 < h.length; fi++) { tot++; if (bg[h.substr(fi, 2)]) hit++; }
      return tot ? hit / tot : 1;
    }
    var flR = fluencyOf(result), flS = fluencyOf(s);
    if (flR < 0.8 || flR < flS - 0.15) return null;
    var key = result.replace(/\s+/g, "");
    if (sentSet && sentSet[key]) return null;
    if (corpusSentenceSet()[key]) return null;
    if (/[点分秒刻](非常|特别|格外|相当)/.test(result) && !/[点分秒刻](非常|特别|格外|相当)/.test(s)) return null; /* chốt chặn cuối: biểu thức giờ bị phá (九点非常) không bao giờ làm đáp án đúng */
    var sim = optSimilarity(result, s);
    if (sim < 0.45 || sim > 0.98) return null;
    if (result.length < s.length * 0.7 || result.length > s.length * 1.4) return null;
    return result;
  }
  function splitDisplaySentencesE(s) {
    var parts = String(s || "").match(/[^。！？；]+[。！？；]?/g) || [];
    var out = [];
    parts.forEach(function (p) {
      var t = p.trim();
      if (!t) return;
      var qm = t.match(/^[”」』]+/);
      if (qm && out.length) { out[out.length - 1] += qm[0]; t = t.slice(qm[0].length); if (!t) return; }
      out.push(t);
    });
    return out;
  }
  function formatPassageForExam(text) {
    var s = String(text == null ? "" : text).replace(/\r/g, "");
    if (!s.trim()) return s;
    var paras = s.split(/\n\s*\n/).map(function (p) { return p.replace(/\n/g, "").trim(); }).filter(Boolean);
    if (paras.length > 1) return paras.join("\n\n");
    var one = s.replace(/\n/g, "");
    var sents = splitDisplaySentencesE(one);
    if (sents.length <= 5) return one;
    var out = [];
    for (var i = 0; i < sents.length; i += 5) out.push(sents.slice(i, i + 5).join(""));
    return out.join("\n\n");
  }
  function finalize(q, correctText, wrongs, rng) {
    var opts = shuffle([correctText].concat(wrongs), rng);
    q.options = opts;
    q.correctText = correctText;
    q.answer = opts.indexOf(correctText);
    return q;
  }

  /* ============================================================
     CỔNG ĐỘ GIỐNG ĐÁP ÁN (vá chất lượng 2026-11-24).
     Độ giống hai đáp án = hệ số Dice trên bigram ký tự sau chuẩn
     hoá (bỏ khoảng trắng + dấu câu, hạ chữ thường):
       sim = 2 * |bigram chung| / (|bigram A| + |bigram B|)
     Hai câu chỉ khác nhau MỘT chi tiết (đổi số, đổi buổi, thêm/bớt
     phủ định, thay một động từ...) đạt ~0,80–0,98. Hai câu khác
     nhau thật trong cùng một bài đọc thường < 0,55.
     NGƯỠNG: SIM_MAX = 0,70 — bộ 4 đáp án có bất kỳ cặp nào giống
     nhau quá 0,70 thì bị coi là "đáp án lỗi giống nhau", phải
     sinh lại đáp án nhiễu theo nguồn khác hoặc loại câu hỏi đó;
     không để lọt ra đề (các generator tự kiểm + lưới quét cuối
     trong generateExam). Chỉ áp cho các dạng đáp án là CÂU đầy đủ
     (read-verify, read-sentmean, read-sentence, listen-sentence);
     đáp án dạng từ/thẻ thông tin (cloze, read-fact, pinyin...)
     khác cơ chế nên không qua cổng này.                    */
  var SIM_MAX = 0.70;
  function normSimText(s) {
    return String(s == null ? "" : s).toLowerCase().replace(/[\s。，、；：？！·…—「」『』“”‘’（）()《》〈〉.,;:?!'"_~\-]/g, "");
  }
  function optSimilarity(a, b) {
    a = normSimText(a); b = normSimText(b);
    if (!a || !b) return 0;
    if (a === b) return 1;
    if (a.length < 2 || b.length < 2) {
      var setB = {}, common = 0, i0;
      for (i0 = 0; i0 < b.length; i0++) setB[b.charAt(i0)] = 1;
      for (i0 = 0; i0 < a.length; i0++) if (setB[a.charAt(i0)]) common++;
      return common / Math.max(a.length, b.length);
    }
    var grams = {}, i, g;
    for (i = 0; i + 1 < a.length; i++) { g = a.substr(i, 2); grams[g] = (grams[g] || 0) + 1; }
    var inter = 0;
    for (i = 0; i + 1 < b.length; i++) {
      g = b.substr(i, 2);
      if (grams[g] > 0) { grams[g]--; inter++; }
    }
    return (2 * inter) / ((a.length - 1) + (b.length - 1));
  }
  function optionsTooSimilar(options) {
    if (!Array.isArray(options)) return false;
    for (var i = 0; i < options.length; i++) {
      for (var j = i + 1; j < options.length; j++) {
        if (optSimilarity(options[i], options[j]) > SIM_MAX) return true;
      }
    }
    return false;
  }
  function sameTypeFirst(word) {
    return function (a, b) {
      var sa = (a && a.t && word.t && a.t === word.t) ? 0 : 1;
      var sb = (b && b.t && word.t && b.t === word.t) ? 0 : 1;
      return sa - sb;
    };
  }

  /* ============================================================
     LỚP BẢO ĐẢM "MỘT ĐÁP ÁN DUY NHẤT" (vá chất lượng 2026-11-17,
     sau phản hồi của chủ web: câu 现在＿＿点。 nhận cả 五/七/九).
     Nguyên tắc: một lựa chọn nhiễu bị loại nếu nó CŨNG đúng —
       (1) điền vào chỗ trống cho ra câu có thật trong corpus
           (mọi câu ví dụ + mọi câu bài đọc của chính trang);
       (2) cùng lớp đóng với từ đích trong khung tự do thay thế
           (số đếm trước đơn vị 点/岁/个/本..., đại từ chủ ngữ)
           khi ngữ cảnh không ghim giá trị;
       (3) là nghĩa/cách đọc khác của cùng chữ Hán (đa âm tiết)
           trong khi đề chỉ hiện chữ Hán;
       (4) gloss chồng lấn cụm từ với đáp án đúng (cũng là một
           nghĩa đúng của từ đích);
       (5) đồng âm hoàn toàn với câu đúng (dạng nghe chọn câu).
     Và từ đích không bao giờ bị khoét ở vị trí nằm giữa một từ
     dài hơn (vd 爱 trong 可爱, 电话 trong 打电话).            */
  var NUM_CHARS = "一二三四五六七八九十百千万亿两半几";
  function isNumeralWord(s) {
    s = String(s || "");
    if (!s || s.length > 3) return false;
    for (var i = 0; i < s.length; i++) if (NUM_CHARS.indexOf(s.charAt(i)) < 0) return false;
    return true;
  }
  var PRONOUN_SET = { "我": 1, "你": 1, "他": 1, "她": 1, "它": 1, "我们": 1, "你们": 1, "他们": 1, "她们": 1, "它们": 1, "您": 1, "谁": 1, "这": 1, "那": 1, "哪": 1, "自己": 1, "大家": 1, "别人": 1, "这儿": 1, "那儿": 1, "哪儿": 1 };
  var TIME_WORD_SET = { "今天": 1, "明天": 1, "昨天": 1, "前天": 1, "后天": 1, "现在": 1, "上午": 1, "中午": 1, "下午": 1, "晚上": 1, "早上": 1, "早晨": 1, "夜里": 1, "半夜": 1, "周末": 1, "平时": 1, "每天": 1, "每年": 1, "今年": 1, "明年": 1, "去年": 1, "这会儿": 1, "那会儿": 1, "刚才": 1, "以后": 1, "以前": 1, "后来": 1, "最近": 1, "当时": 1, "当天": 1, "当场": 1, "当年": 1, "当晚": 1, "当日": 1, "当月": 1, "当周": 1, "当季": 1, "当夜": 1 };
  var WEEKDAY_GROUP_E = { "周一": 1, "星期一": 1, "周二": 2, "星期二": 2, "周三": 3, "星期三": 3, "周四": 4, "星期四": 4, "周五": 5, "星期五": 5, "周六": 6, "星期六": 6, "周日": 7, "周天": 7, "星期日": 7, "星期天": 7, "礼拜一": 1, "礼拜二": 2, "礼拜三": 3, "礼拜四": 4, "礼拜五": 5, "礼拜六": 6, "礼拜日": 7, "礼拜天": 7 };
  var TIME_WORD_EXTRA_E = { "除夕":1, "年初":1, "年底":1, "年末":1, "年中":1, "月初":1, "月末":1, "月底":1, "春节":1, "中秋":1, "国庆":1, "元旦":1, "假期":1, "暑假":1, "寒假":1, "春天":1, "夏天":1, "秋天":1, "冬天":1, "春季":1, "夏季":1, "秋季":1, "冬季":1, "平日":1, "往日":1, "昔日":1, "近日":1, "日前":1, "清晨":1, "傍晚":1, "黄昏":1, "深夜":1, "凌晨":1, "午夜":1, "黎明":1, "今晚":1, "明晚":1, "昨晚":1, "今早":1, "明早":1, "昨早":1, "日常":1, "节日":1, "生日":1, "季节":1, "礼拜天":1, "礼拜日":1, "岁末":1, "年关":1, "拂晓":1, "大清早":1, "一清早":1, "整天":1, "整年":1, "天天":1, "年年":1 };
  function isTimeWord(s) {
    s = String(s || "");
    if (TIME_WORD_SET[s] || TIME_WORD_EXTRA_E[s]) return true;
    if (/^星期[一二三四五六日天]$/.test(s) || /^周[一二三四五六日天末]$/.test(s) || /^礼拜[一二三四五六日天]$/.test(s)) return true;
    if (s.length >= 2 && s.length <= 3 && /(日|夕|晨|昏|夜)$/.test(s)) return true;
    return false;
  }
  var EVENT_NOUN_E = { "骚乱":1, "罢工":1, "事故":1, "火灾":1, "地震":1, "战争":1, "冲突":1, "暴乱":1, "示威":1, "游行":1, "洪水":1, "台风":1, "爆炸":1, "坍塌":1, "动乱":1, "灾难":1 };
  var KINSHIP_E = { "弟弟":1, "妹妹":1, "哥哥":1, "姐姐":1, "妈妈":1, "爸爸":1, "儿子":1, "女儿":1, "朋友":1, "老师":1, "同学":1, "孩子":1, "丈夫":1, "妻子":1, "爷爷":1, "奶奶":1, "外公":1, "外婆":1, "叔叔":1, "阿姨":1, "邻居":1, "同事":1 };
  var FREQ_ADV_E = { "常常":1, "总是":1, "经常":1, "往往":1, "有时":1, "偶尔":1, "从来":1, "一直":1, "一向":1, "通常":1, "平时":1, "每次":1, "时常":1, "频频":1, "屡次":1 };
  var POSITION_SET = { "上": 1, "下": 1, "里": 1, "外": 1, "前": 1, "后": 1, "左": 1, "右": 1, "边": 1, "面": 1, "上边": 1, "下边": 1, "里边": 1, "外边": 1, "前边": 1, "后边": 1, "左边": 1, "右边": 1, "上面": 1, "下面": 1, "里面": 1, "外面": 1, "前面": 1, "后面": 1, "东边": 1, "西边": 1, "南边": 1, "北边": 1 };
  var QUANT_AFTER = "点岁个本张件条只双把杯瓶碗块元角分秒天周月年号楼层路次遍课种样口家间辆班人";
  var _hanziSet = null;
  function allWordHanziSet() {
    if (_hanziSet) return _hanziSet;
    var set = {};
    allWords().forEach(function (w) { if (w && w.h) set[String(w.h)] = 1; });
    _hanziSet = set;
    return set;
  }
  var _corpusSet = null;
  function corpusSentenceSet() {
    if (_corpusSet) return _corpusSet;
    var set = {};
    allWords().forEach(function (w) {
      if (w && w.example) set[String(w.example).replace(/\s+/g, "")] = 1;
    });
    var bank = readingBank();
    if (bank) Object.keys(bank).forEach(function (k) {
      (bank[k] || []).forEach(function (p) {
        splitSentences(p.zh).forEach(function (s) { set[s.replace(/\s+/g, "")] = 1; });
      });
    });
    _corpusSet = set;
    return set;
  }
  var _attestedCacheE = {};
  function filledIsAttested(blanked, filler) {
    var key = String(blanked) + "|" + String(filler);
    if (_attestedCacheE[key] !== undefined) return _attestedCacheE[key];
    var filled = String(blanked).replace("＿＿", String(filler)).replace(/\s+/g, "");
    var ok = !!corpusSentenceSet()[filled];
    _attestedCacheE[key] = ok;
    return ok;
  }
  function countOcc(haystack, needle) {
    if (!needle) return 0;
    return String(haystack || "").split(String(needle)).length - 1;
  }
  /* Ngữ cảnh "ghim" đáp án khi từ đích còn xuất hiện thêm ít nhất
     một lần nữa trong câu nguồn hoặc trong đoạn văn đi kèm. */
  function clozePinned(sentence, passage, target) {
    if (!target) return false;
    if (countOcc(sentence, target) >= 2) return true;
    if (passage && countOcc(passage, target) >= 2) return true;
    return false;
  }
  function clozeQuantFrame(blanked) {
    var s = String(blanked || "");
    var i = s.indexOf("＿＿");
    if (i < 0) return false;
    var after = s.charAt(i + 2), before = i > 0 ? s.charAt(i - 1) : "";
    return QUANT_AFTER.indexOf(after) >= 0 || before === "第";
  }
  function filledFluencyE(blanked, filler) {
    var filled = hanOnly(String(blanked || "").replace("＿＿", String(filler || "")));
    if (filled.length < 2) return 0;
    var bg = hanziBigramsE(), hit = 0, tot = 0;
    for (var i = 0; i + 1 < filled.length; i++) {
      tot++;
      if (bg[filled.substr(i, 2)]) hit++;
    }
    return tot ? hit / tot : 0;
  }
  var CONTENT_AUX_E = { "有":1, "是":1, "在":1, "会":1, "能":1, "可以":1, "要":1, "想":1, "让":1, "给":1, "得":1, "到":1, "来":1, "去":1, "看":1, "说":1, "做":1, "成为":1, "变成":1 };
  function contentConstraintCountE(sentence, targetH) {
    /* Đếm theo tách từ tham lam dài-nhất-trước: đếm mọi chuỗi con
       khớp từ điển sẽ thổi phồng (工作人员 đếm thêm 工作 + 人员)
       và khung yếu lọt qua cổng điều kiện */
    var map = byHanziE();
    var str = String(sentence || "");
    var n = 0, seen = {}, i = 0;
    while (i < str.length) {
      var matched = null;
      for (var L = Math.min(4, str.length - i); L >= 1; L--) {
        var sub = str.substr(i, L);
        if (map[sub]) { matched = sub; break; }
      }
      if (!matched) { i++; continue; }
      if (matched !== String(targetH) && !seen[matched]) {
        seen[matched] = 1;
        if (CONTENT_AUX_E[matched]) { i += matched.length; continue; } /* động từ phụ/trợ (有/是/会...) không ràng buộc nghĩa */
        var cc = coarseClassE(map[matched][0]);
        if (cc.noun || cc.verb || cc.adj) n++;
      }
      i += matched.length;
    }
    return n;
  }
  /* Hằng số cổng điền khuyết: khai báo một lần (trước đây tạo lại
     cho từng ứng viên — tốn thời gian sinh đề) */
  var COLLECTIVE_E = { "一起": 1, "一块儿": 1, "自己": 1, "大家": 1, "亲自": 1, "互相": 1, "彼此": 1, "共同": 1, "一同": 1, "一块": 1 };
  var ABSTRACT_HEAD_E = { "看法":1, "想法":1, "意见":1, "观点":1, "态度":1, "标准":1, "认识":1, "理解":1, "要求":1, "印象":1, "感觉":1, "心情":1, "思想":1, "观念":1, "意识":1, "感情":1, "情绪":1, "性格":1, "脾气":1, "习惯":1, "经验":1, "知识":1, "理想":1, "梦想":1, "希望":1, "愿望":1, "目标":1, "目的":1, "计划":1, "打算":1, "决定":1, "选择":1, "判断":1, "评价":1, "机会":1, "命运":1, "幸福":1, "快乐":1, "痛苦":1, "悲伤":1, "愤怒":1, "恐惧":1, "勇气":1, "信心":1, "耐心":1, "责任":1, "义务":1, "权利":1, "自由":1, "平等":1, "公平":1, "正义":1, "真相":1, "事实":1, "道理":1, "理论":1, "概念":1, "定义":1, "范围":1, "比例":1, "数量":1, "质量":1, "速度":1, "力量":1, "效果":1, "效率":1, "成绩":1, "成果":1, "成就":1, "荣誉":1, "名声":1, "地位":1, "身份":1, "角色":1, "任务":1, "事业":1, "前途":1, "意义":1, "价值":1, "影响":1, "作用":1, "功能":1, "关系":1, "内容":1, "形式":1, "过程":1, "结果":1, "后果":1, "原因":1, "理由":1, "方法":1, "方式":1, "办法":1, "手段":1, "措施":1, "方案":1, "问题":1, "情况":1, "情形":1, "状况":1, "现象":1, "本质":1, "规律":1, "原则":1, "规则":1, "规定":1, "制度":1, "政策":1, "方针":1, "方向":1, "趋势":1, "形势":1, "局势":1, "局面":1, "气氛":1, "氛围":1, "环境":1, "条件":1, "基础":1, "前提":1, "背景":1, "方面":1, "特点":1, "特征":1, "性质":1, "属性":1, "结构":1, "系统":1, "类型":1, "种类":1, "时候":1, "时间":1, "工作":1, "生活":1, "社会":1, "活动":1, "错误":1, "精神":1, "道德":1, "品质":1, "文化":1, "历史":1, "传统":1, "风俗":1, "艺术":1, "文学":1, "科学":1, "技术":1, "教育":1, "健康":1, "安全":1, "危险":1, "困难":1, "麻烦":1, "好处":1, "坏处":1, "优点":1, "缺点":1, "本事":1, "能力":1, "水平":1, "程度":1, "记忆":1, "想象":1, "注意":1, "兴趣":1, "爱好":1, "立场":1, "证据":1, "例子":1, "区别":1, "差别":1, "差异":1, "限制":1, "界限":1, "贡献":1, "职业":1, "经济":1, "政治":1, "法律":1, "安排":1, "准备":1, "借口":1, "证明":1, "信息":1, "消息":1, "新闻":1, "通知":1, "报告":1, "文章":1, "诗歌":1, "散文":1, "论文":1, "作文":1, "信件":1, "邮件":1, "短信":1, "政府":1, "公司":1, "组织":1, "单位":1, "部门":1, "企业":1, "机构":1, "团体":1, "集体":1, "厂家":1, "兵家":1, "法家":1, "儒家":1, "道家":1, "墨家":1, "阴阳家":1, "纵横家":1, "杂家":1, "数字":1, "数据":1, "数目":1, "数值":1, "数额":1, "数码":1, "文字":1, "符号":1, "字母":1, "汉字":1, "拼音":1, "单词":1, "词语":1, "句子":1, "段落":1, "章节":1, "篇章":1, "目录":1, "索引":1, "附录":1, "序言":1, "前言":1, "后记":1, "规模":1, "面积":1, "体积":1, "重量":1, "长度":1, "宽度":1, "高度":1, "深度":1, "厚度":1, "尺寸":1, "幅度":1, "频率":1, "密度":1, "温度":1, "湿度":1, "强度":1, "硬度":1, "利润":1, "收入":1, "支出":1, "费用":1, "成本":1, "价格":1, "工资":1, "薪水":1, "奖金":1, "津贴":1, "补贴":1, "福利":1, "待遇":1, "报酬":1, "利息":1, "利率":1, "汇率":1, "税率":1, "资产":1, "资本":1, "资金":1, "经费":1, "预算":1, "股份":1, "股权":1, "债权":1, "债务":1, "名额":1, "指标":1, "定额":1, "限额":1, "份额":1, "编制":1, "岗位":1, "职位":1, "职权":1, "职责":1, "期限":1, "时期":1, "阶段":1, "环节":1, "步骤":1, "程序":1, "流程":1, "手续":1, "进程":1, "进度":1, "日程":1, "角度":1, "见解":1, "见识":1, "学识":1, "学问":1, "学业":1, "学分":1, "学时":1, "学期":1, "学年":1, "学科":1, "学术":1, "学历":1, "学位":1, "本领":1, "本能":1, "本性":1, "本心":1, "本意":1, "本愿":1, "本职":1, "本分":1, "事件":1, "事情":1, "事故":1, "事变":1, "事态":1, "长期":1, "短期":1, "中期":1, "近期":1, "远期":1, "定期":1, "灵魂":1, "青春":1, "梦境":1, "幻想":1, "幻觉":1, "错觉":1, "直觉":1, "灵感":1, "天赋":1, "才华":1, "气质":1, "魅力":1, "气势":1, "胆量":1, "志气":1, "骨气":1, "朝气":1, "红色":1, "白色":1, "黑色":1, "黄色":1, "蓝色":1, "绿色":1, "紫色":1, "粉色":1, "灰色":1, "棕色":1, "金色":1, "银色":1, "颜色":1, "色彩":1, "色调":1, "色泽":1, "本地":1, "外地":1, "当地":1, "异地":1, "各地":1, "全国":1, "全省":1, "全市":1, "全县":1, "全镇":1, "全村":1, "全世界":1, "全中国":1, "全地球":1, "全宇宙":1, "全天下":1, "对方":1, "彼此":1, "双方":1, "单方":1, "多方":1, "各方":1, "我方":1, "敌方":1, "友方":1, "甲方":1, "乙方":1, "官方":1, "军方":1, "警方":1, "校方":1, "院方":1, "理念":1, "信念":1, "信仰":1, "主义":1, "学说":1, "流派":1, "派别":1, "阵营":1, "大事":1, "小事":1, "好事":1, "坏事":1, "喜事":1, "丧事":1, "公事":1, "私事":1, "家事":1, "国事":1, "天下事":1, "人间事":1, "世间事":1, "尘世事":1, "凡间事":1, "仙界事":1, "神界事":1, "魔界事":1, "妖界事":1, "鬼界事":1, "冥界事":1, "天界事":1, "地界事":1, "人界事":1, "兽界事":1, "鸟界事":1, "鱼界事":1, "虫界事":1, "花界事":1, "草界事":1, "木界事":1, "石界事":1, "金界事":1, "水界事":1, "火界事":1, "土界事":1, "风界事":1, "雷界事":1, "电界事":1, "光界事":1, "暗界事":1, "影界事":1, "梦界事":1, "幻界事":1, "虚界事":1, "实界事":1, "真界事":1, "假界事":1, "正界事":1, "邪界事":1, "善界事":1, "恶界事":1, "美界事":1, "丑界事":1, "好界事":1, "坏界事":1, "对界事":1, "错界事":1, "是界事":1, "非界事":1, "有界事":1, "无界事":1, "生界事":1, "死界事":1, "存界事":1, "亡界事":1, "兴界事":1, "衰界事":1, "盛界事":1, "败界事":1, "胜界事":1, "负界事":1, "赢界事":1, "输界事":1, "得界事":1, "失界事":1, "来界事":1, "去界事":1, "往界事":1, "返界事":1, "进界事":1, "退界事":1, "上界事":1, "下界事":1, "左界事":1, "右界事":1, "前界事":1, "后界事":1, "里界事":1, "外界事":1, "内界事":1, "中界事":1, "间界事":1, "旁界事":1, "边界事":1, "角界事":1, "顶界事":1, "底界事":1, "头界事":1, "尾界事":1, "首界事":1, "末界事":1, "始界事":1, "终界事":1, "初界事":1 }; /* +sự kiện/trừu tượng + danh từ màu/địa phương/bên liên quan + họ 事: 白色的事件/长期/对方/红色/本地/大事 vỡ */
  var PSYCH_E = { "喜欢": 1, "爱": 1, "想": 1, "愿意": 1, "希望": 1, "害怕": 1, "担心": 1, "满意": 1, "高兴": 1, "快乐": 1, "开心": 1, "难过": 1, "生气": 1, "着急": 1, "放心": 1, "感兴趣": 1, "讨厌": 1, "恨": 1, "羡慕": 1, "佩服": 1, "尊敬": 1, "相信": 1, "怀疑": 1, "后悔": 1, "失望": 1, "感动": 1, "惊讶": 1, "吃惊": 1, "紧张": 1, "放松": 1, "舒服": 1, "难受": 1, "痛苦": 1, "幸福": 1, "幸运": 1, "倒霉": 1 };
  var ASPECT_E = { "着": 1, "了": 1, "过": 1 };
  var MODAL_E = { "可能": 1, "可以": 1, "能": 1, "会": 1, "要": 1, "应该": 1, "必须": 1, "想": 1, "愿意": 1, "敢": 1, "需要": 1, "得": 1, "一定": 1, "肯定": 1, "千万": 1, "务必": 1, "也许": 1, "或许": 1, "大概": 1, "恐怕": 1, "说不定": 1, "难以": 1, "难于": 1, "易于": 1, "容易": 1 };
  var BODY_E = { "头": 1, "嘴": 1, "嘴唇": 1, "喉咙": 1, "肚子": 1, "手": 1, "脚": 1, "腿": 1, "胳膊": 1, "眼睛": 1, "耳朵": 1, "鼻子": 1, "牙": 1, "牙齿": 1, "背": 1, "腰": 1, "脖子": 1, "肩膀": 1, "膝盖": 1, "心脏": 1, "胃": 1, "脸": 1, "手指": 1, "脚趾": 1, "胸": 1, "肝": 1, "肺": 1, "骨头": 1, "肌肉": 1, "皮肤": 1, "头发": 1, "舌头": 1, "下巴": 1, "额头": 1, "眉毛": 1, "睫毛": 1, "指甲": 1, "脚踝": 1, "手腕": 1, "手臂": 1, "大腿": 1, "小腿": 1, "脚掌": 1, "手掌": 1, "拳头": 1, "心脏病": 1 };
  var COLLECTIVE_NOUN_E = { "人民": 1, "群众": 1, "市民": 1, "居民": 1, "客户": 1, "顾客": 1, "用户": 1, "读者": 1, "观众": 1, "听众": 1, "大家": 1, "人们": 1, "公众": 1, "村民": 1, "邻居": 1, "同事": 1, "朋友": 1, "学生": 1, "老师": 1, "孩子": 1, "农民": 1, "工人": 1, "商人": 1, "警察": 1, "医生": 1, "家长": 1, "父母": 1, "青年": 1, "老人": 1, "年轻人": 1, "外国人": 1, "中国人": 1, "留学生": 1, "大学生": 1, "志愿者": 1, "消费者": 1, "游客": 1, "旅客": 1, "乘客": 1, "病人": 1, "会员": 1, "成员": 1, "团队": 1 }; /* bỏ nơi chốn/tổ chức (社区/学校/公司/政府...): chúng thuộc loại place/abstract, không phải người */
  var ANTONYM_WORD_E = { "上调": "下调", "下调": "上调", "增加": "减少", "减少": "增加", "提高": "降低", "降低": "提高", "上升": "下降", "下降": "上升", "扩大": "缩小", "缩小": "扩大", "加强": "减弱", "减弱": "加强", "加快": "放慢", "放慢": "加快", "提前": "推迟", "推迟": "提前", "延长": "缩短", "缩短": "延长", "打开": "关闭", "关闭": "打开", "开始": "结束", "结束": "开始", "喜欢": "讨厌", "讨厌": "喜欢", "买": "卖", "卖": "买", "借": "还", "还": "借", "进": "出", "出": "进", "来": "去", "去": "来", "问": "答", "答": "问", "教": "学", "学": "教", "赢": "输", "输": "赢", "成功": "失败", "失败": "成功", "容易": "困难", "困难": "容易", "简单": "复杂", "复杂": "简单", "便宜": "贵", "贵": "便宜", "快": "慢", "慢": "快", "早": "晚", "晚": "早", "新": "旧", "旧": "新", "长": "短", "短": "长", "大": "小", "小": "大", "多": "少", "少": "多", "高": "低", "低": "高", "冷": "热", "热": "冷", "远": "近", "近": "远", "忙": "闲", "闲": "忙", "涨": "跌", "跌": "涨", "升": "降", "降": "升", "加": "减", "减": "加", "强": "弱", "弱": "强", "好": "坏", "坏": "好", "对": "错", "错": "对", "真": "假", "假": "真", "有": "没有", "没有": "有", "是": "不是", "不是": "是", "能": "不能", "不能": "能", "会": "不会", "不会": "会", "想": "不想", "不想": "想", "愿意": "不愿意", "不愿意": "愿意", "应该": "不应该", "不应该": "应该", "必须": "不必", "不必": "必须", "可以": "不可以", "不可以": "可以", "需要": "不需要", "不需要": "需要", "知道": "不知道", "不知道": "知道", "认识": "不认识", "不认识": "认识", "记得": "忘记", "忘记": "记得", "喜欢吃": "不喜欢吃", "拆除": "重建", "重建": "拆除", "建设": "拆除", "拆": "建", "建": "拆" };
  var PREP_E = { "以": 1, "凭": 1, "凭借": 1, "靠": 1, "依靠": 1, "用": 1, "通过": 1, "经过": 1, "按": 1, "按照": 1, "根据": 1, "照": 1, "依": 1, "凭着": 1, "靠着": 1, "仗着": 1, "仗": 1, "拿": 1, "拿着": 1, "对": 1, "对于": 1, "关于": 1, "向": 1, "往": 1, "从": 1, "自从": 1, "为": 1, "为了": 1, "替": 1, "给": 1, "跟": 1, "和": 1, "与": 1, "同": 1, "把": 1, "被": 1, "让": 1, "叫": 1, "比": 1, "除": 1, "除了": 1, "在": 1, "到": 1, "沿": 1, "沿着": 1, "顺着": 1, "随着": 1, "针对": 1 };
  var _personLikeMemoE = {};
  function personLikeE(h) {
    if (h in _personLikeMemoE) return _personLikeMemoE[h];
    var r = personLikeRawE(h);
    _personLikeMemoE[h] = r;
    return r;
  }
  function personLikeRawE(h) {
        if (COLLECTIVE_NOUN_E[h] || PRONOUN_SET[h]) return true;
        if (/^(桌子|椅子|帽子|鞋子|袜子|裤子|裙子|杯子|瓶子|盒子|盘子|筷子|勺子|刀子|镜子|梳子|刷子|剪子|绳子|钉子|锤子|锯子|斧子|梯子|棍子|鞭子|哨子|笛子|棋子|珠子|豆子|种子|叶子|果子|桃子|李子|杏子|枣子|栗子|柿子|橘子|柚子|点子|胡子|脑子|肚子|鼻子|脖子|嗓子|腰子|肠子|爪子|蹄子|样子|面子|里子|日子|月子|性子|胆子|法子|路子|圈子|位子|牌子|章子|印子|格子|架子|箱子|柜子|篮子|筐子|袋子|包子|饺子|丸子|粽子|影子|房子|屋子|院子|园子|林子|村子|镇子|寨子|铺子|摊子|馆子|池子|狮子|鸽子|兔子|猴子|鸭子|燕子|蚊子|虱子|蝎子|豹子|虎子|狼子|狗子|猫子|猪子|羊子|牛子|鸡子|蛇子|虫子|蚕子|蜂子|蝶子|蛾子|蝇子|蚤子|蟹子|虾子|担子|牛奶|羊奶|酸奶|豆奶|五官|器官|感官|成长|特长|专长|国家|娘家|婆家|夫家|母家|父家|祖家|皇家|王家|官家|公家|私家|自家|他家|人家|营生|卫生|养生|手工|罢工|电商|工夫|功夫|预警|检察|监察|督察|巡察|侦察|考察|观察|视察|审判|判决|判处|判刑|判罚|判分|判卷|判题|审查|审理|审讯|审问|审定|审议|审阅|审读|审看|审视|审察|审核|审批|审结|审办|审处|审裁|审决|党委|团委|军委|纪委|监委|组委|执委|编委|民生|民意|民情|民风|民俗|民谣|民歌|民乐|民舞|民戏|民艺|民间|民事|民法|民诉|民政|民防|民航|民运|兽群|羊群|牛群|马群|猪群|鸡群|鸭群|鹅群|鸟群|鱼群|虫群|蜂群|蚁群|狼群|狗群|猫群|鼠群|蛇群|蛙群|象群|狮群|虎群|豹群|熊群|鹿群|兔群|猴群|猿群|狐群|机器人|雪人|泥人|纸人|草人|木人|石人|铜人|前者|后者|民主|徒刑|霸凌|木棍|铁棍|铜棍|钢棍|竹棍|藤棍|棍棒|士气|祖国|水族|鱼族|鸟族|虫族|兽族|人口|人性|人品|人格|人权|人生|人间|人世|人情|人心|人力|人流|人潮|人海|客车|客机|客船|客房|客厅|客栈|客店|客站|客流|客源|客观|客套|客气|客岁|客场|客队|客串|客居|客死|将来|社区|居民区|住宅区|小区|校区|园区|厂区|矿区|港区|市区|郊区|山区|林区|牧区|渔区|农区|工区|商区|景区|特区|开发区|保税区|自贸区|经济区|工业区|农业区|商业区|办公区|教学区|生活区|休息区|娱乐区|健身区|游泳区|老家|厂家|兵家|法家|儒家|道家|墨家|阴阳家|纵横家|杂家)$/.test(h)) return false; /* ngoại lệ không-người: 子 chỉ vật/thú (桌子/狮子), 牛奶/国家/卫生/机器人... */
        if (/^(孩子|儿子|妻子|男子|女子|童子|公子|王子|侄子|孙子|弟子|学子|君子|小子|傻子|疯子|瞎子|聋子|哑子|瘸子|胖子|瘦子|矮子|骗子|贩子|探子|游子|浪子|孝子|逆子|义子|养子|继子|独子|老子|娘子|嫂子|婶子|妹子|汉子|婆子|夫子|才子|贝子|孪生子|双生子|独生子|遗腹子|私生子|士子|青年|少年|中年|老年|幼年|壮年|晚年|暮年|童年|成年|和尚|喇嘛|活佛|菩萨|罗汉|金刚|修女|尼姑|祖宗|诸侯|公侯|王侯|列侯|国王|君王|帝王|亲王|郡王|藩王|大王|小王|阎王|龙王|海王|山王|天王|霸王|汉王|楚王|齐王|燕王|赵王|魏王|韩王|秦王|晋王|宋王|唐王|梁王|吴王|越王|蜀王|总统|总理|总裁|总督|总管|总监|总编|总师|总长|总司令|总指挥|总参谋|总干事|总书记|总代表|总代理|间谍|特务|卧底|内奸|外奸|汉奸|奸细|细作|密探|暗探|侦探|中介|将军|将领|首领|头领|统领|领袖|领队|领班|跟班|客户|邻居|同事)$/.test(h)) return true; /* 子 chỉ người + tuổi/tôn giáo/hoàng tộc (孩子/青年/和尚/国王...) */
        if (/[人者员师生家长官警兵友亲孩妈爸哥姐弟妹爷奶叔姨夫妻女男童犯贼偷盗察医工农商客主匠手委审判众民群徒侣丐痞氓寇匪霸棍士祖族客臣吏儒将帅队]$/.test(h)) return true; /* hậu tố vai người (bỏ 子/机 quá rộng: 狮子/手机 không phải người) */
        var e = (byHanziE()[h] || [])[0];
        if (!e) return false;
        var toks = String(e.m || "").toLowerCase().split(/[;,]/)[0].split(/[^a-zà-ỹ]+/); /* chỉ cụm gloss đầu: 格局 "cục diện; bố cục" không còn dính token bố */
        var PG_E = { "người": 1, "kẻ": 1, "cậu": 1, "ông": 1, "bà": 1, "thầy": 1, "cô": 1, "cha": 1, "mẹ": 1, "bố": 1, "anh": 1, "chị": 1, "em": 1, "bạn": 1, "con": 1, "cháu": 1, "dân": 1, "xế": 1, "lái": 1, "thợ": 1, "sĩ": 1, "viên": 1, "nhân": 1, "đốc": 1, "quản": 1, "giám": 1, "trưởng": 1, "phó": 1 }; /* bỏ token yếu học/sinh/tài/gia/họ/cộng/trẻ/tổng/khách: 文学/总体/客车 không còn là "người" */
        return toks.some(function (t) { return PG_E[t]; });
      }
  function semShareE(a, b) {
    if (!a || !b) return 0;
    var ta = meaningTokensE(String(a.m || "") + " " + String(a.explanation || ""));
    var tb = {};
    meaningTokensE(String(b.m || "") + " " + String(b.explanation || "")).forEach(function (t) { tb[t] = 1; });
    var n = 0, seen = {};
    ta.forEach(function (t) { if (tb[t] && !seen[t]) { seen[t] = 1; n++; } });
    return n;
  }
  function dehuaPossessiveE(h, blanked) {
    if (h !== "的话") return false;
    return /(老师|妈妈|爸爸|朋友|学生|医生|老板|孩子|同学|哥哥|姐姐|弟弟|妹妹|爷爷|奶奶|阿姨|叔叔|校长|经理|客人|邻居|父母|大家|人们|先生|小姐|女士|男孩|女孩|男人|女人|老人|年轻人|儿子|女儿|丈夫|妻子|爱人|领导|员工|工人|农民|作家|歌手|演员|司机|警察|护士|律师|教授|专家|记者|主任|院长|部长|市长|总统|国王|王子|公主|皇帝|将军|士兵|敌人|对手|伙伴|队友|室友|房东|顾客|观众|读者|作者|译者|编辑|他|她|我|你|您|它)＿＿/.test(String(blanked || ""));
  } /* 老师的话 = 的+话 sở hữu ("lời của thầy"), không phải 的话 điều kiện "nếu" — gloss giải thích sẽ dạy sai nghĩa đáp án khóa */
  function fusedClauseE(sentence, target) {
    var s = String(sentence || ""), t = String(target || "");
    var idx = s.indexOf(t);
    if (idx <= 0 || !t) return false;
    var pc = s.charAt(idx - 1);
    if (/[，。；：、！？\s]/.test(pc)) return false;
    var after = s.substr(idx + t.length);
    if (!/^(一直|总是|常常|经常|已经|正在|也|都|还|更|最|很|非常|特别|比较|十分|相当|尤其|格外|有点|有些|从来|向来|一向|始终|仍然|依然|还是|也是|都是|还有|越来越|极其|太|真|挺)/.test(after)) return false;
    function contentAt(sub) { var e = (byHanziE()[sub] || [])[0]; if (!e) return false; var c = coarseClassE(e); return !!((c.noun || c.verb) && !c.pron); }
    if (/[好错多少大小高低快慢新旧忙闲贵强弱长短远近冷热早晚累饿渴疼酸甜苦辣香美丑胖瘦难易]/.test(pc) && idx >= 3 && contentAt(s.substr(idx - 3, 2))) return true; /* 味道好口碑一直不错: tính từ khép vị ngữ mệnh đề trước, đích mở mệnh đề sau thiếu dấu phẩy (好朋友一直帮助我: chữ trước 好 là 是/个 nên không dính) */
    var p2 = s.substr(idx - 2, 2);
    if ((p2 === "不错" || p2 === "很好") && idx >= 4 && contentAt(s.substr(idx - 4, 2))) return true;
    return false;
  }
  function clozeRejectFn(targetEntry, blanked, sentence, passage) {
    var T = String(targetEntry && targetEntry.h || "");
    var pinned = clozePinned(sentence, passage, T);
    var quant = clozeQuantFrame(blanked);
    var frameCtx = frameContextE(blanked);
    var synRankC = targetEntry ? synRankE(targetEntry) : null;
    var targetFluency = filledFluencyE(blanked, T);
    var CONNECTIVE_E = { "所以": 1, "但是": 1, "因为": 1, "如果": 1, "虽然": 1, "只有": 1, "只要": 1, "既然": 1, "于是": 1, "因此": 1, "不过": 1, "而且": 1, "或者": 1, "还是": 1, "然后": 1, "那么": 1, "可是": 1, "然而": 1, "并且": 1, "同时": 1, "另外": 1, "首先": 1, "其次": 1, "最后": 1, "尽管": 1, "无论": 1, "不管": 1, "不论": 1, "假如": 1, "要是": 1, "此外": 1, "反而": 1, "否则": 1, "总之": 1, "例如": 1, "比如": 1, "由于": 1, "鉴于": 1, "因": 1 };
    var afterBlank = String(blanked || "").split("＿＿")[1] || "";
    var nextWordEntry = (byHanziE()[afterBlank.substr(0, 2)] || [])[0] || (byHanziE()[afterBlank.substr(0, 1)] || [])[0];
    var nextIsVerb = !!(nextWordEntry && coarseClassE(nextWordEntry).verb);
    var targetClsC = targetEntry ? coarseClassE(targetEntry) : {};
    var beforeBlankF = String(blanked || "").split("＿＿")[0] || "";
    var mwSlotM = /[一二三四五六七八九十几每这那]([台辆架艘匹头棵朵粒颗滴幅篇首扇座栋间所家户名位本张条只件把瓶杯碗双对种项场次套副段节门句封份群批排队班层股丝阵顿回口面根块片枝株届期轮])([新旧大小好长短高低宽窄厚薄粗细圆方扁软硬轻重贵便宜漂亮好看干净整洁舒服暖和凉快结实耐用时髦流行买刚昨天前最更很非常特别比较十分相当尤其格外有点有些儿的色式型号款白黑红黄蓝绿紫粉灰棕金银]{0,6})$/.exec(beforeBlankF);
    var mwSlotE = mwSlotM ? mwSlotM[1] : null; /* khe danh từ do lượng từ chi phối (一阵＿＿/那件白色的＿＿): ứng viên phải hợp lượng từ */
    var degreeAdvSlotF = /(也|都|还|更|最|很|非常|太|真|挺|比较|特别|有点|有些|有点儿|十分|极其|相当|格外|分外|尤其)＿＿/.test(String(blanked || "")); /* +十分/极其/相当/格外/分外/尤其: 十分非凡 điền trôi chảy + 缺货 nâng đỡ thành đáp án hai */
    var listCtxF = /、＿＿|＿＿、/.test(String(blanked || ""));
    var youSlotF = /很有＿＿/.test(String(blanked || ""));
    var numBeforeF = /[一二两三四五六七八九十几每]$/.test(frameCtx.prevCh || "");
    var baBeiAfterF = /^[把被]/.test(afterBlank);
    var zenyangAfterF = /^(怎样|如何|怎么|为什么)/.test(afterBlank);
    var aspectAfterF = /^[了过着]/.test(afterBlank);
    var modalBeforeF = /(想|要|打算|希望|准备|计划|愿意|喜欢|决定)$/.test(beforeBlankF);
    var quantBeforeF = /(很多|许多|不少|一些|大多数|部分|个别|所有|全部)$/.test(beforeBlankF);
    var gezhongBeforeF = /(各种|各类|各种各样|各式|各样)$/.test(beforeBlankF);
    var feelingBeforeF = /(觉得|感到|感觉|认为)$/.test(beforeBlankF);
    var clauseInitF = /^(|[，。；：、\s])$/.test(frameCtx.prevCh || "");
    var timeAfterF = /^[下明今后每]/.test(afterBlank);
    var listCommaF = beforeBlankF.indexOf("、") >= 0;
    var biBeforeF = /比$/.test(beforeBlankF);
    var prevRawE = beforeBlankF.replace(/[了过着的地得好完掉住满]+$/, "");
    var prevWordEntryE = (byHanziE()[prevRawE.substr(-3)] || [])[0] || (byHanziE()[prevRawE.substr(-2)] || [])[0] || (byHanziE()[prevRawE.substr(-1)] || [])[0] || (byHanziE()[beforeBlankF.substr(-2)] || [])[0] || (byHanziE()[beforeBlankF.substr(-1)] || [])[0];
    var frameTokSetF = {};
    wordsInSentenceE(String(sentence || ""), 0).forEach(function (x) {
      if (String(x.h || "") === T) return;
      meaningTokensE(String(x.m || "")).forEach(function (t) { frameTokSetF[t] = 1; });
    });
    function frameTokShareE(entry) {
      return meaningTokensE(String(entry && entry.m || "")).some(function (t) { return frameTokSetF[t]; });
    }
    var prevClsE = prevWordEntryE ? coarseClassE(prevWordEntryE) : {};
    var prevIsContentE = !!(prevWordEntryE && (prevClsE.noun || prevClsE.verb || prevClsE.adj || (!prevClsE.pron && !prevClsE.adv && !prevClsE.prep && !prevClsE.particle)));
    return function (entry) {
      var D = String(entry && entry.h || "");
      if (!D || D === T) return true;
      var fitD = frameFitCtxE(D, frameCtx);
      /* liên từ nối mệnh đề: liên từ nào điền vào cũng thành câu đúng
         (今天下雨，所以/只有我没出去) — lớp đóng, loại vô điều kiện */
      if (CONNECTIVE_E[T] && CONNECTIVE_E[D]) return true;
      /* trạng ngữ tập thể/tự thân: điền lẫn nhau đều đúng (我们一起去
         玩儿 / 我们自己去玩儿) — lớp đóng */
      if (COLLECTIVE_E[T] && COLLECTIVE_E[D]) return true;
      if (mwSlotE && (coarseClassE(entry).noun || coarseClassE(entry).unknown)) { var mwOkE = D.length === 1 ? hanziBigramsE()[mwSlotE + D] : hanziTrigramsE()[mwSlotE + D.substr(0, 2)]; if (!mwOkE) return true; } /* 一阵画册/那件白色的饺子: lượng từ + danh từ không có thật trong corpus là collocation vỡ */
      if (mwSlotE && mwSlotM && /[白黑红黄蓝绿紫粉灰棕金银]/.test(mwSlotM[2] || "") && ABSTRACT_HEAD_E[D]) return true; /* định ngữ màu + danh từ trừu tượng vỡ (白色的事件/白色的长期) dù trigram lượng từ có qua từ ghép chéo */
      if (nextWordEntry && isNounWord(nextWordEntry) && !/^的/.test(afterBlank) && (coarseClassE(entry).noun || coarseClassE(entry).unknown) && D.length >= 2 && !hanziTrigramsE()[D.slice(-2) + afterBlank.charAt(0)]) return true; /* khe bổ nghĩa trần trước danh từ chính: cụm ghép phải có thật (手套书/理念书 vỡ) */
      /* khe tính từ sau trạng từ mức độ (香蕉也＿＿, 文化非常＿＿,
         我们都很＿＿): tính từ hoặc động từ tâm lý hợp khung là loại.
         prevCh chỉ 1 ký tự nên phải xét trên blanked (非常/特别/比较) */
      if ((targetClsC.adj || targetClsC.verb || targetClsC.unknown) && degreeAdvSlotF && coarseClassE(entry).adj) return true; /* khe mức độ + tính từ là khe mở dù corpus thiếu kết hợp (失礼 ghi lớp động từ) */
      if ((targetClsC.adj || targetClsC.verb || targetClsC.unknown) && degreeAdvSlotF && (coarseClassE(entry).verb || coarseClassE(entry).unknown) && (fitD >= 1 || filledFluencyE(blanked, D) >= targetFluency - 0.12)) return true; /* 管用 điền vào 是很＿＿的 vẫn thành câu đúng */
      if ((targetClsC.adj || targetClsC.verb || targetClsC.unknown) && degreeAdvSlotF && fitD >= 1) {
        if (coarseClassE(entry).adj || coarseClassE(entry).verb || PSYCH_E[D]) return true;
      }
      /* tiểu từ thể: khe 看＿＿ (着/过/了 đều đúng) — lớp đóng */
      if (ASPECT_E[T] && ASPECT_E[D]) return true;
      /* khe tính từ trước 地 (开心地跳跃/快乐地玩耍): tính từ nào
         cũng điền được */
      if ((targetClsC.adj || targetClsC.adv || targetClsC.verb) && frameCtx.nextCh === "地" && fitD >= 1) {
        var dcE = coarseClassE(entry);
        if (dcE.adj || dcE.adv || dcE.verb) return true;
      }
      /* động từ tình thái điền vào khe trước động từ đều đúng
         (我每天可能上班) — ứng viên tình thái hợp khung là loại */
      if (MODAL_E[D] && !MODAL_E[T] && (nextIsVerb || (fitD >= 1 && ((nextWordEntry && (coarseClassE(nextWordEntry).noun || isTimeWord(String(nextWordEntry.h || "")))) || timeAfterF)))) return true; /* tình thái + động từ luôn thành câu (难以赶回家) dù corpus không có kết hợp đó */
      /* ngữ cảnh liệt kê (识别信号包括＿＿、易怒、...): đồng nghĩa
         gần điền vào danh sách vẫn đúng dù hợp khung bigram thấp */
      if (synRankC && entry.entry_id && synRankC[String(entry.entry_id)] != null && synRankC[String(entry.entry_id)] <= 8 && listCtxF) return true;
      /* bộ phận cơ thể: khe "＿＿很疼" nhận mọi bộ phận (喉咙/嘴唇) */
      if (BODY_E[T] && BODY_E[D] && fitD >= 2) return true;
      /* khe chủ ngữ đầu mệnh đề: danh từ người/tập thể nào cũng điền
         được (社区/客户 vs 农民/人民捐款) */
      if (personLikeE(T) && personLikeE(D) && fitD >= 1 && clauseInitF) return true;
      /* điền khuyết theo đoạn văn: đồng nghĩa hàng đầu loại vô điều
         kiện (标签/标记), danh từ hợp khung từ 1 điểm cũng loại
         (可用时段/空白, 买东西/水果) — ngữ cảnh bài khóa nghĩa nên
         nhiễu hợp khung chính là nguy cơ hai đáp án */
      if (passage) {
        if (synRankC && entry.entry_id && synRankC[String(entry.entry_id)] != null && synRankC[String(entry.entry_id)] <= 6) return true;
        if (targetClsC.noun && (coarseClassE(entry).noun || coarseClassE(entry).verb) && fitD >= 1) return true;
        /* khe động từ trong đoạn văn: động từ hợp khung từ 1 điểm
           là nguy cơ hai đáp án (有人维护/有人争论, 综合评估/检验后) */
        if (targetClsC.verb && coarseClassE(entry).verb && fitD >= 1) return true;
      }
      /* khe danh từ trừu tượng sau 很有 (她很有＿＿: 耐心/能力/自信
         đều đúng — câu sau chỉ gợi ý, không loại trừ phẩm chất khác) */
      if (youSlotF && (coarseClassE(entry).noun || coarseClassE(entry).unknown || coarseClassE(entry).adj) && fitD >= 1) return true;
      /* cặp trái nghĩa: khe hướng không có gợi ý chiều (上调/下调
         贷款利率) — ứng viên trái nghĩa với đích là loại */
      if (ANTONYM_WORD_E[T] === D) return true;
      /* khe lượng từ sau số từ (两＿＿课: 节/种 đều đúng) */
      if (targetClsC.measure && coarseClassE(entry).measure && numBeforeF) return true;
      /* khe phó từ trước cụm động từ (我＿＿读得很快: 仍然/真正 đều
         đúng; 他＿＿步行: 宁可/径直; ＿＿把刹车拆乱了: 胡乱/用力) */
      if (targetClsC.adv && coarseClassE(entry).adv && (nextIsVerb || baBeiAfterF || (nextWordEntry && (coarseClassE(nextWordEntry).adv || coarseClassE(nextWordEntry).adj))) && fitD >= 1) return true;
      if ((targetClsC.adv || targetClsC.adj || targetClsC.conj || targetClsC.unknown) && coarseClassE(entry).adv && nextIsVerb) return true; /* 可以精准识别/可以大致识别, 一旦形成/早已形成, 简要介绍/稍后介绍 */
      if (modalBeforeF && coarseClassE(entry).adv && nextIsVerb) return true;
      /* khe phó từ trước động từ, đích/ứng viên chưa rõ từ loại
         (牢牢抓住/猛然抓住) */
      if ((targetClsC.adv || targetClsC.unknown) && (coarseClassE(entry).adv || coarseClassE(entry).unknown) && nextIsVerb && fitD >= 1) return true;
      /* khe động từ + động từ (迅速出动救火/迅速带队救火) */
      if (targetClsC.verb && coarseClassE(entry).verb && nextIsVerb && (fitD >= 1 || semShareE(entry, targetEntry) >= 1 || frameTokShareE(entry))) return true;
      /* khe hậu tố người ＿＿者/＿＿人: ứng viên ghép thành danh từ
         người có thật (受骗者/受害者) đều bảo vệ được — loại */
      if ((frameCtx.nextCh === "者" || frameCtx.nextCh === "人") && (byHanziE()[D + frameCtx.nextCh] || []).length && (byHanziE()[T + frameCtx.nextCh] || []).length) return true;
      /* khe chủ ngữ danh từ trước 怎样/如何 (物资/物流怎样衔接):
         danh từ chủ đề nào cũng điền được */
      if (targetClsC.noun && coarseClassE(entry).noun && zenyangAfterF && fitD >= 1) return true;
      /* khe động từ + 了/过 + tân ngữ (我在商店＿＿了老师: 离开;
         家里＿＿过一只狗: 换/收/还): động từ hợp khung là loại */
      if (targetClsC.verb && (coarseClassE(entry).verb || coarseClassE(entry).adj) && aspectAfterF) {
        var adjD = wordAdjE()[D];
        var afterAsp = afterBlank.substr(1, 3);
        var objW = (byHanziE()[afterAsp.substr(0, 2)] || [])[0] || (byHanziE()[afterAsp.substr(0, 1)] || [])[0];
        var objNoun = !!(objW && coarseClassE(objW).noun);
        if (!objNoun) { for (var oi = 1; oi < 4 && !objNoun; oi++) { var ow2 = (byHanziE()[afterAsp.substr(oi, 3)] || [])[0] || (byHanziE()[afterAsp.substr(oi, 2)] || [])[0]; if (ow2 && coarseClassE(ow2).noun) objNoun = true; } }
        if (fitD >= 1 || semShareE(entry, targetEntry) >= 1 || (adjD && Object.keys(adjD.R || {}).length && objNoun)) return true;
      }
      /* khe động từ sau động từ tình thái/ý muốn (想＿＿接力: 练习/
         完成): động từ hợp tân ngữ là loại */
      if ((targetClsC.verb || (!targetClsC.noun && !targetClsC.adj && !targetClsC.adv && !targetClsC.pron)) && (coarseClassE(entry).verb || coarseClassE(entry).adj) && fitD >= 1 && modalBeforeF) return true;
      /* khe chủ ngữ danh từ sau lượng từ số nhiều (很多＿＿每天坐在
         办公室: 白领/亲属): danh từ hợp khung là loại */
      if ((targetClsC.noun || targetClsC.unknown) && coarseClassE(entry).noun && fitD >= 1 && quantBeforeF) return true;
      /* khe bổ nghĩa danh từ trong đoạn văn (＿＿调查里: 员工/总部):
         danh từ bổ nghĩa nào cũng điền được — loại vô điều kiện */
      if (passage && targetClsC.noun && coarseClassE(entry).noun && nextWordEntry && coarseClassE(nextWordEntry).noun) return true;
      /* giới từ đồng nghĩa (他＿＿认真的态度: 以/凭/凭借/靠 đều
         đúng) — lớp đóng */
      if (PREP_E[T] && PREP_E[D]) return true;
      /* khe danh từ sau 各种/各类 (这里盛产各种＿＿: 农产品/庄稼):
         danh từ sản vật nào cũng điền được */
      if (targetClsC.noun && coarseClassE(entry).noun && fitD >= 1 && gezhongBeforeF) return true;
      /* khe cảm xúc sau 觉得/感到 (会觉得＿＿: 寂寞/踏实/自豪):
         tính từ cảm xúc nào cũng điền được */
      if (targetClsC.adj && coarseClassE(entry).adj && feelingBeforeF && (fitD >= 1 || semShareE(entry, targetEntry) >= 1)) return true;
      /* khe phó từ đầu câu (＿＿可以看出问题所在: 由此/事先):
         phó từ nào cũng điền được */
      if (targetClsC.adv && coarseClassE(entry).adv && fitD >= 1 && clauseInitF) return true;
      /* khe danh từ sau danh từ bổ nghĩa (符合安全＿＿: 标准/规定):
         danh từ ghép nào cũng điền được */
      if (targetClsC.noun && (coarseClassE(entry).noun || coarseClassE(entry).verb) && prevIsContentE && !prevClsE.verb && prevClsE.noun) return true; /* khe ghép danh-danh mở (本国国情/地形/投资) */
      /* khe sau 比 (比＿＿更令人痛苦: 谎言/谣言): từ nội dung nào
         cũng điền được */
      if (fitD >= 1 && biBeforeF && (coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).adj)) return true;
      /* khe tính từ trước 的 (保持＿＿的友谊: 长久/难得): tính từ
         nào cũng điền được */
      if (targetClsC.adj && coarseClassE(entry).adj && frameCtx.nextCh === "的" && fitD >= 1) return true;
      /* khe bổ nghĩa sau động từ nhẹ (进行＿＿训练: 射击/模拟):
         đích là bổ nghĩa của danh từ chính theo sau — từ bổ nghĩa
         nào cũng điền được. Chỉ áp dụng sau động từ nhẹ (进行/做/
         开展...) để không giết khe động-tân thông thường */
      var LIGHT_VERB_E = { "进行": 1, "做": 1, "搞": 1, "从事": 1, "开展": 1, "举行": 1, "举办": 1, "接受": 1, "参加": 1, "组织": 1, "安排": 1 };
      if ((targetClsC.noun || targetClsC.verb || targetClsC.adj) && nextWordEntry && fitD >= 1 && prevWordEntryE && LIGHT_VERB_E[String(prevWordEntryE.h || "")]) {
        var nxClsE = coarseClassE(nextWordEntry);
        var candClsE2 = coarseClassE(entry);
        if ((nxClsE.noun || nxClsE.verb || nxClsE.adj || (!nxClsE.pron && !nxClsE.adv && !nxClsE.prep && !nxClsE.particle)) && (candClsE2.noun || candClsE2.verb || candClsE2.adj)) return true;
      }
      /* đích phó từ + ứng viên danh từ trước vị ngữ (的＿＿更甜:
         往往/味道): danh từ làm chủ ngữ vẫn đúng */
      if (targetClsC.adv && coarseClassE(entry).noun && fitD >= 1 && nextWordEntry && (coarseClassE(nextWordEntry).adv || coarseClassE(nextWordEntry).adj)) return true;
      /* đích động từ + ứng viên phó từ (我＿＿下个学期继续参加:
         打算/一定): phó từ tình thái vẫn đúng */
      if (targetClsC.verb && coarseClassE(entry).adv && fitD >= 1 && (nextIsVerb || (nextWordEntry && coarseClassE(nextWordEntry).noun) || timeAfterF)) return true;
      /* đoạn văn: khe tân ngữ sau động từ — ứng viên danh từ cùng
         trường nghĩa với đích (削弱＿＿: 权威/特权 chung token
         "quyền") là nguy cơ hai đáp án dù bigram chưa có chứng cứ */
      if (passage && targetClsC.noun && coarseClassE(entry).noun && prevClsE.verb) {
        var tToksE = meaningTokensE(String(targetEntry && targetEntry.m || ""));
        var dToksE = meaningTokensE(String(entry.m || ""));
        var shareTokE = dToksE.some(function (t) { return tToksE.indexOf(t) >= 0; });
        if (shareTokE || fitD >= 1) return true;
      }
      /* đoạn văn: khe danh từ sau danh từ (主持城市＿＿: 规划/维护) */
      if (passage && targetClsC.noun && fitD >= 1 && prevIsContentE && !prevClsE.verb && (coarseClassE(entry).noun || coarseClassE(entry).verb)) return true;
      /* khe danh từ sau 的 (他的＿＿幽默风趣: 开场白/接班人):
         danh từ sở hữu nào cũng điền được */
      if ((targetClsC.noun || targetClsC.verb || targetClsC.unknown) && (coarseClassE(entry).noun || coarseClassE(entry).verb) && frameCtx.prevCh === "的" && fitD >= 1) return true;
      /* khe chủ ngữ danh từ trước động từ (重大＿＿需要讨论:
         决策/投资): danh từ chủ đề nào cũng điền được */
      if (targetClsC.noun && coarseClassE(entry).noun && nextIsVerb) return true;
      /* khe tân ngữ sau động từ (预防＿＿: 传染病/灾害): danh từ
         hợp động từ là loại — áp dụng cả ngoài đoạn văn */
      if (targetClsC.noun && coarseClassE(entry).noun && prevClsE.verb && fitD >= 1) return true;
      /* khe phó từ trước giới từ (她＿＿以一己之力: 想方设法/
         小心翼翼): phó từ trạng thái nào cũng điền được */
      if (targetClsC.adv && fitD >= 1 && nextWordEntry && coarseClassE(nextWordEntry).prep && (coarseClassE(entry).adv || coarseClassE(entry).adj || coarseClassE(entry).verb)) return true;
      /* khe động từ + 时 trong đoạn văn (清晨＿＿时: 徒步/探险):
         động từ hoạt động nào cũng điền được */
      if (passage && targetClsC.verb && coarseClassE(entry).verb && frameCtx.nextCh === "时" && fitD >= 1) return true;
      /* đoạn văn: động từ chung token gloss với đích (确认/确定
         chung "xác") là nguy cơ hai đáp án */
      if (passage && targetClsC.verb && coarseClassE(entry).verb) {
        var tToksV = meaningTokensE(String(targetEntry && targetEntry.m || ""));
        if (meaningTokensE(String(entry.m || "")).some(function (t) { return tToksV.indexOf(t) >= 0; })) return true;
      }
      /* đoạn văn: từ thời gian là lớp đóng (清晨/上午/晚上 đều
         điền được vào khe thời gian) */
      if (passage && isTimeWord(T) && isTimeWord(D)) return true;
      /* khe danh sách liệt kê (菜市场、公交与社区＿＿: 诊所/治安):
         danh từ cùng trường dịch vụ nào cũng điền được */
      if (targetClsC.noun && coarseClassE(entry).noun && fitD >= 1 && listCommaF) return true;
      /* đích phó từ + ứng viên danh từ ghép với danh từ trước
         (居民＿＿喜欢: 大都/群众 -> 居民群众): danh từ ghép vẫn
         thành câu đúng */
      if (targetClsC.adv && coarseClassE(entry).noun && prevClsE.noun && fitD >= 1) return true;
      /* đoạn văn: khe động-tân (日报＿＿进度: 说明/讨论): động từ
         hợp tân ngữ là loại, ngưỡng hợp khung 1 điểm */
      if (passage && targetClsC.verb && coarseClassE(entry).verb && fitD >= 1 && nextWordEntry && (coarseClassE(nextWordEntry).noun || (!coarseClassE(nextWordEntry).pron && !coarseClassE(nextWordEntry).adv && !coarseClassE(nextWordEntry).prep && !coarseClassE(nextWordEntry).particle))) return true;
      /* khe động-tân câu ví dụ (他秉承/铭记父亲的教诲): động từ
         hợp tân ngữ là loại */
      if (targetClsC.verb && coarseClassE(entry).verb && nextWordEntry && coarseClassE(nextWordEntry).noun && fitD >= 1) return true;
      /* khe phó từ trước 都 (基本上都及格/差点儿都及格: cả hai đều
         thành câu có nghĩa) */
      if (targetClsC.adv && coarseClassE(entry).adv && frameCtx.nextCh === "都" && fitD >= 1) return true;
      /* khe động từ sau phó từ (经过反复劝说/嘱咐: động từ hợp
         khung là loại) */
      if (targetClsC.verb && coarseClassE(entry).verb && prevClsE.adv && (fitD >= 1 || semShareE(entry, targetEntry) >= 1 || frameTokShareE(entry))) return true;
      /* khe chủ ngữ danh từ đầu câu (消费者/商业越来越重视产品
         质量; 啦啦队/吉祥物在场边加油) */
      if (targetClsC.noun && coarseClassE(entry).noun && clauseInitF && fitD >= 1) return true;
      /* khe danh từ sau tính từ bổ nghĩa (白色婚纱/旗袍) */
      if (targetClsC.noun && coarseClassE(entry).noun && prevClsE.adj) return true;
      /* khe danh từ trước 和 (多少公示/更改和表格) */
      if (targetClsC.noun && (coarseClassE(entry).noun || coarseClassE(entry).verb) && frameCtx.nextCh === "和" && fitD >= 1) return true;
      /* khe bổ nghĩa trước 的 (名人的照片/特别的照片): tính từ
         bổ nghĩa cũng điền hoàn hảo */
      if (targetClsC.noun && coarseClassE(entry).adj && frameCtx.nextCh === "的" && fitD >= 1) return true;
      /* khe người sau lượng từ số nhiều (很多情侣/伯伯在散步):
         danh từ người nào cũng điền được dù corpus không có
         kết hợp đó */
      if (targetClsC.noun && coarseClassE(entry).noun && quantBeforeF && personLikeE(D)) return true;
      /* khe tân ngữ sau động từ / chủ ngữ đầu câu: ứng viên cùng
         trường nghĩa với đích hoặc với từ trong khung là loại
         dù độ hợp khung đo được bằng 0 (corpus thiếu kết hợp) */
      if (targetClsC.noun && coarseClassE(entry).noun && (prevClsE.verb || clauseInitF) && (semShareE(entry, targetEntry) >= 2 || frameTokShareE(entry))) return true;
      /* khe người (多为别人/老人想一想): danh từ người nào cũng
         điền được vào khe người */
      if (personLikeE(T) && personLikeE(D) && fitD >= 1) return true;
      /* khe bổ nghĩa trước danh từ (弱势群体/宗教群体, 过渡期/青春期):
         từ bổ nghĩa nào hợp với danh từ sau cũng điền được */
      if (nextWordEntry && (coarseClassE(nextWordEntry).noun || coarseClassE(nextWordEntry).verb) && (targetClsC.noun || targetClsC.adj || targetClsC.verb) && (coarseClassE(entry).noun || coarseClassE(entry).adj || coarseClassE(entry).verb || coarseClassE(entry).unknown || coarseClassE(entry).idiom) && fitD >= 1) return true;
      if (frameCtx.nextCh && byHanziE()[D + frameCtx.nextCh] && byHanziE()[T + frameCtx.nextCh]) return true; /* hợp chất song song cùng hậu tố (青春期/过渡期) */
      /* khe động từ cuối câu (任务由工作人员执行/开展): động từ
         cùng trường nghĩa điền vào vẫn thành câu */
      if (/^[。！？；，、\s]*$/.test(afterBlank) && targetClsC.verb && coarseClassE(entry).verb && (fitD >= 1 || semShareE(entry, targetEntry) >= 2 || frameTokShareE(entry))) return true;
      /* khe tính từ trước 的 (下意识的鞠躬/轻微的鞠躬) */
      if (frameCtx.nextCh === "的" && (targetClsC.adj || targetClsC.adv || targetClsC.noun) && (coarseClassE(entry).adj || coarseClassE(entry).adv || coarseClassE(entry).verb || coarseClassE(entry).unknown || coarseClassE(entry).idiom) && (fitD >= 1 || (targetClsC.adj && coarseClassE(entry).adj))) return true; /* 简短的问题卡/低调的问题卡 */
      /* khe thành ngữ/cách thức trước 地 (怡然自得地/愁眉苦脸地) */
      if (frameCtx.nextCh === "地" && (targetClsC.idiom || targetClsC.adj || targetClsC.adv || targetClsC.unknown) && (coarseClassE(entry).idiom || coarseClassE(entry).adj || coarseClassE(entry).adv || coarseClassE(entry).verb || coarseClassE(entry).unknown) && fitD >= 1) return true;
      /* đoạn văn: khe phó từ/tính từ trước động từ là khe mở
         (事后通报/频繁通报, 机械执行/正规执行) */
      if (passage && (targetClsC.adv || targetClsC.adj) && (coarseClassE(entry).adv || coarseClassE(entry).adj || coarseClassE(entry).pron) && nextIsVerb && (targetClsC.adv || fitD >= 1 || semShareE(entry, targetEntry) >= 1 || frameTokShareE(entry))) return true;
      /* khe danh/động từ trước vị ngữ tính từ (公司用人很严格/运营很严格) */
      if ((targetClsC.noun || targetClsC.verb) && (coarseClassE(entry).noun || coarseClassE(entry).verb) && /^(很|非常|太|真|挺|比较|特别|十分|格外)/.test(afterBlank) && (fitD >= 1 || (targetClsC.noun && coarseClassE(entry).noun))) return true;
      /* động từ cùng trường nghĩa sâu (研制/生产, 追踪/逮捕): điền
         vào khe động từ nào cũng thành câu */
      if (targetClsC.verb && coarseClassE(entry).verb && semShareE(entry, targetEntry) >= 2) return true;
      /* khe động từ + tân ngữ đại từ + mệnh đề (妈妈交代我记得…/
         叮嘱我记得…) */
      if (targetClsC.verb && coarseClassE(entry).verb && /^(我|你|他|她|它|我们|你们|他们|她们)/.test(afterBlank) && fitD >= 1) return true;
      /* khe động từ + tân ngữ nội dung (举行毕业典礼/讨论毕业典礼,
         动员全班同学参加/准许…) */
      if (targetClsC.verb && coarseClassE(entry).verb && nextWordEntry && (coarseClassE(nextWordEntry).noun || coarseClassE(nextWordEntry).verb || coarseClassE(nextWordEntry).pron) && (fitD >= 1 || semShareE(entry, targetEntry) >= 2)) return true;
      /* khe tân ngữ sau động từ: ứng viên danh từ hợp khung là loại
         dù đích bị ngân hàng ghi nhầm từ loại (谈学业/谈信件) */
      if (prevClsE.verb && (coarseClassE(entry).noun || coarseClassE(entry).unknown || coarseClassE(entry).adj) && (targetClsC.noun || targetClsC.verb || targetClsC.unknown) && fitD >= 1 && !nextIsVerb) return true;
      /* khe vị trí đóng (邻里之间/邻里内): từ vị trí nào cũng điền được */
      if (targetClsC.loc && coarseClassE(entry).loc) return true;
      /* khe người sau 位 (这位艺人/这位祖先): danh từ người nào cũng điền được */
      if (frameCtx.prevCh === "位" && coarseClassE(entry).noun) return true;
      /* khe hậu tố 性/化/度… (引导性的问题/延伸性的问题) */
      if (frameCtx.nextCh && "性化度率力感情".indexOf(frameCtx.nextCh) >= 0 && fitD >= 1 && (targetClsC.noun || targetClsC.verb || targetClsC.adj) && (coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).adj)) return true;
      /* khe thời gian đầu câu ＿＿的时候 (过节的时候/过去的时候) */
      if (clauseInitF && /^的时候/.test(afterBlank) && fitD >= 1 && (coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).adj || isTimeWord(D))) return true;
      /* điền thử độ trôi chảy: câu điền nhiễu trôi chảy ngang câu
         đích + hợp khung mạnh + cùng lớp từ = đáp án thứ hai */
      if (classMatchE(entry, targetEntry) >= 1 || (targetClsC.unknown && coarseClassE(entry).unknown)) {
        var bgE = hanziBigramsE();
        var flOf = function (str) { var h = hanOnly(str), hit = 0, tot = 0; for (var fi2 = 0; fi2 + 1 < h.length; fi2++) { tot++; if (bgE[h.substr(fi2, 2)]) hit++; } return tot ? hit / tot : 1; };
        var flD2 = flOf(beforeBlankF + D + afterBlank), flT2 = flOf(beforeBlankF + T + afterBlank);
        /* cổng điền-thử: câu điền nhiễu trôi chảy ngang câu đích +
           cùng lớp từ + (hợp khung / cùng trường nghĩa / liên hệ
           khung / trôi chảy bằng đích) = đáp án thứ hai bảo vệ được */
        if (flD2 >= flT2 - 0.12 && (fitD >= 1 || semShareE(entry, targetEntry) >= 2 || frameTokShareE(entry) || flD2 >= flT2)) return true;
        /* nhánh độ trôi chảy tuyệt đối: câu gốc luôn đạt 1.0 trong
           mô hình bigram, nhiễu tự nhiên thật đạt 0.82-0.94 dù
           corpus thiếu kết hợp (茁壮生长/绿色部署/眉开眼笑) */
        if (flD2 >= 0.68 && (semShareE(entry, targetEntry) >= 2 || flD2 >= flT2 - 0.12 || fitD >= 1 || frameTokShareE(entry))) return true;
      }
      /* khe bổ nghĩa tính từ trước danh từ là khe mở (独家采访权/
         额外采访权) dù corpus thiếu kết hợp */
      if (nextWordEntry && (coarseClassE(nextWordEntry).noun || coarseClassE(nextWordEntry).verb) && (targetClsC.adj || targetClsC.unknown) && (coarseClassE(entry).adj || coarseClassE(entry).unknown)) return true; /* 蓬勃/茁壮 ghi lớp chưa rõ */
      /* khe tân ngữ sau 好 kết quả (系好安全带/系好领带) */
      if (/好＿＿/.test(String(blanked || "")) && targetClsC.noun && coarseClassE(entry).noun) return true;
      /* khe cách thức sau động từ + dấu phẩy (做事丢三落四,/做事自负,) */
      if ((prevClsE.verb || /做事$|办事$|工作$/.test(beforeBlankF)) && afterBlank.charAt(0) === "，" && (targetClsC.adj || targetClsC.idiom || targetClsC.unknown) && (coarseClassE(entry).adj || coarseClassE(entry).verb || coarseClassE(entry).idiom || coarseClassE(entry).unknown) && fitD >= 1) return true; /* frameCtx.nextCh bỏ qua dấu câu nên phải đọc afterBlank */
      /* khe lượng từ sau 一 (一连串选择/一揽子选择) */
      var MEASURE_SET_E = { "连串":1, "揽子":1, "系列":1, "整套":1, "大堆":1, "大批":1, "大量":1, "大群":1, "大片":1, "大段":1, "大块":1, "大把":1, "大笔":1, "大宗":1, "大票":1, "大帮":1, "大伙":1, "大串":1, "大捆":1, "大包":1, "大箱":1, "大袋":1, "整批":1, "整群":1, "整片":1, "整段":1, "整块":1, "整把":1, "整笔":1, "整宗":1, "整票":1, "整帮":1, "整伙":1, "整串":1, "整捆":1, "整包":1, "整箱":1, "整袋":1 };
      if ((frameCtx.prevCh === "一" && MEASURE_SET_E[D]) || (/^一/.test(D) && MEASURE_SET_E[D.substr(1)]) || (/^一/.test(T) && MEASURE_SET_E[T.substr(1)] && /^一/.test(D))) return true; /* 一连串/一揽子: cả từ chứa 一 */
      /* khe X时 trong đoạn văn (冲突时/吵架时) */
      if (passage && frameCtx.nextCh === "时" && (targetClsC.verb || targetClsC.noun) && (coarseClassE(entry).verb || coarseClassE(entry).noun)) return true;
      /* khe động từ + 后 (校长卸任后/校长抄袭后): mạch truyện nào cũng xuôi */
      if (frameCtx.nextCh === "后" && targetClsC.verb && coarseClassE(entry).verb) return true;
      /* khe người sau lượng từ 名 (两百多名职员/两百多名助理) */
      if (frameCtx.prevCh === "名" && coarseClassE(entry).noun) return true;
      /* thành ngữ đổi thành ngữ (真是不可思议/真是来之不易) */
      if ((targetClsC.idiom || targetClsC.phrase) && (coarseClassE(entry).idiom || coarseClassE(entry).phrase)) return true;
      /* khe tân ngữ trong đoạn văn: danh từ nào cũng điền được dù
         corpus thiếu kết hợp (只写标题/只写歌曲) */
      if (passage && prevClsE.verb && targetClsC.noun && coarseClassE(entry).noun) return true;
      /* khe so sánh 比…得多 (比上次自信得多/比上次强得多): tính từ
         chỉ mức độ nào cũng điền được */
      if (/比[^，。]{0,8}＿＿得多/.test(String(blanked || "")) && (coarseClassE(entry).adj || coarseClassE(entry).verb)) return true;
      /* khe 让人 + vị ngữ cảm xúc (真让人伤脑筋/真让人恼火) */
      if (/让人$/.test(beforeBlankF) && (coarseClassE(entry).adj || coarseClassE(entry).verb || coarseClassE(entry).idiom || coarseClassE(entry).unknown)) return true;
      /* khe sau 成 trong đoạn văn (转化成孤立/转化成操控) */
      if (passage && /成$/.test(beforeBlankF) && (coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).adj)) return true;
      /* khe động từ nối tiếp V+NP+V (发动全体学生参加/监测全体学生参加) */
      if (targetClsC.verb && coarseClassE(entry).verb && nextWordEntry && (coarseClassE(nextWordEntry).noun || coarseClassE(nextWordEntry).pron) && /(参加|进行|开展|做|去|来|到)/.test(afterBlank.substr(2))) return true;
      /* khe động từ + tân ngữ cụm 的 (成全女儿…的愿望/顾及…的愿望) */
      if (targetClsC.verb && coarseClassE(entry).verb && /的/.test(afterBlank.substr(0, 10))) return true;
      /* khe 很多X的话 (很多感谢的话/很多有趣的话) */
      if (quantBeforeF && frameCtx.nextCh === "的" && (coarseClassE(entry).adj || coarseClassE(entry).noun || coarseClassE(entry).verb)) return true;
      /* đích là trợ từ/cấu trúc (老师的话): ứng viên động từ tạo
         cách phân tích câu khác (老师发现我…) */
      if ((targetClsC.particle || targetClsC.struct) && coarseClassE(entry).verb) return true;
      /* khe chủ ngữ đại từ (星期六我们不去学校): danh từ/từ thời
         gian điền vào tạo cách phân tích khác vẫn đúng */
      if (targetClsC.pron && (coarseClassE(entry).noun || coarseClassE(entry).pron || coarseClassE(entry).adv || coarseClassE(entry).verb || coarseClassE(entry).adj || isTimeWord(D))) return true; /* khe đại từ: phó từ/động từ tạo cách đọc bỏ chủ ngữ (爸爸说正在等我) */
      if (prevWordEntryE && /^(说|讲|问|答|告诉|表示)$/.test(String(prevWordEntryE.h || "")) && (coarseClassE(entry).adv || coarseClassE(entry).verb)) return true; /* sau động từ nói: phó từ/động từ tạo câu bỏ chủ ngữ vẫn đúng */
      if (/任何$/.test(beforeBlankF) && (coarseClassE(entry).noun || coarseClassE(entry).unknown)) return true; /* 任何＿＿都难得: danh từ nào cũng điền được (规定/感受) */
      if (frameCtx.prevCh === "的" && /(参加|进行|小时|分钟)/.test(beforeBlankF) && (coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).unknown)) return true; /* khe hoạt động sau 参加/ thời lượng + 的 (训练 ghi lớp động từ/跳高) */
      if (/^(低于|高于|不到|超过|正好|大约|大概|将近|差不多|多于|少于|等于|达到|接近|不足|超出|恰好|刚好|整整)$/.test(T) && /^(低于|高于|不到|超过|正好|大约|大概|将近|差不多|多于|少于|等于|达到|接近|不足|超出|恰好|刚好|整整)$/.test(D)) return true; /* lớp quan hệ số lượng đóng (温度低于/正好/大约十度 đều hợp vế sau) */
      if (/^(很|非常|真|太|特别|十分|格外)/.test(afterBlank) && coarseClassE(entry).adv) return true; /* khe phó từ trước vị ngữ mức độ mở (我心里/只是/常常很感动) */
      if (/又＿＿又/.test(String(blanked || "")) && (coarseClassE(entry).adj || coarseClassE(entry).unknown || coarseClassE(entry).verb)) return true; /* khung 又X又Y: tính từ cùng cực tính nào cũng điền được (笨重/娇气) */
      if ((targetClsC.noun || targetClsC.adj || targetClsC.unknown) && clauseInitF && nextWordEntry && coarseClassE(nextWordEntry).noun && (coarseClassE(entry).noun || coarseClassE(entry).adj || coarseClassE(entry).verb || coarseClassE(entry).unknown)) return true; /* khe bổ nghĩa đầu mệnh đề trước danh từ chính (行政/附属机关) */
      if (targetClsC.verb && coarseClassE(entry).verb && /[上里中边旁下]$/.test(frameCtx.prevCh || "") && (fitD >= 1 || semShareE(entry, targetEntry) >= 1 || frameTokShareE(entry))) return true; /* khe động từ hoạt động sau từ vị trí (河上漂流/冲浪) */
      if (prevClsE.adj && nextIsVerb && (targetClsC.noun || targetClsC.verb || targetClsC.unknown) && (coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).unknown)) return true; /* khe danh từ sau bổ nghĩa tính từ trước động từ (绿色转型/部署) */
      if (beforeBlankF.indexOf("祝") >= 0 && (coarseClassE(entry).idiom || coarseClassE(entry).adj || coarseClassE(entry).unknown || coarseClassE(entry).phrase)) return true; /* khung chúc tụng: thành ngữ tích cực nào cũng khớp (鹏程万里/眉开眼笑) */
      /* vòng 71: khe cú pháp mở mà cổng điền-thử bỏ sót (độ trôi
         chảy dưới ngưỡng hoặc lệch lớp từ nên bỏ qua điền-thử) */
      var bg71 = hanziBigramsE();
      var fl71 = (function () { var h = hanOnly(beforeBlankF + D + afterBlank), hit = 0, tot = 0; for (var i71 = 0; i71 + 1 < h.length; i71++) { tot++; if (bg71[h.substr(i71, 2)]) hit++; } return tot ? hit / tot : 1; })();
      var sup71 = fitD >= 1 || semShareE(entry, targetEntry) >= 1 || fl71 >= 0.6;
      if (/是$/.test(beforeBlankF) && (targetClsC.noun || targetClsC.idiom || targetClsC.unknown) && (coarseClassE(entry).noun || coarseClassE(entry).idiom || coarseClassE(entry).phrase || coarseClassE(entry).unknown) && (sup71 || fl71 >= 0.7)) return true; /* khe vị ngữ sau 是 (仍是当务之急) */
      if (/、$/.test(beforeBlankF) && /^(与|和|及|以及)/.test(afterBlank) && (coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).unknown)) return true; /* khe liệt kê 、＿与: danh từ song song nào cũng khớp (游说、辩护与…) */
      var joinR71 = D.charAt(D.length - 1) + (frameCtx.nextCh || ""), joinL71 = (frameCtx.prevCh || "") + D.charAt(0);
      if (((joinR71.length === 2 && (byHanziE()[joinR71] || bg71[joinR71])) || (joinL71.length === 2 && (byHanziE()[joinL71] || bg71[joinL71])) || byHanziE()[D + (frameCtx.nextCh || "")]) && (fitD >= 1 || fl71 >= 0.55)) return true; /* nhiễu tự hợp thành từ với chữ kề (以+前=以前) */
      if (/(需要|应该|必须|可以|想要|打算|愿意|希望|想|要|不必|不用|无需)$/.test(beforeBlankF) && /^[，。；！？]/.test(afterBlank) && (coarseClassE(entry).verb || coarseClassE(entry).noun || coarseClassE(entry).adj || coarseClassE(entry).unknown) && sup71) return true; /* khe cuối câu sau động từ tình thái (需要改) */
      if (frameCtx.nextCh === "地" && (coarseClassE(entry).adj || coarseClassE(entry).adv || coarseClassE(entry).idiom || coarseClassE(entry).unknown) && sup71) return true; /* khe trạng ngữ ＿地 mở (艰难地撒) */
      if (frameCtx.nextCh === "的" && /^的[^，。；！？、]/.test(afterBlank) && (coarseClassE(entry).adj || coarseClassE(entry).adv || coarseClassE(entry).noun || coarseClassE(entry).pron || coarseClassE(entry).unknown || coarseClassE(entry).idiom || coarseClassE(entry).num || coarseClassE(entry).verb) && (sup71 || coarseClassE(entry).num || /^(自己|自身|他人|本人|自我|别人)$/.test(D))) return true; /* khe định ngữ ＿的+N mở (自身的纸; từ sau chỗ trống là 的 chứ không phải danh từ chính) */
      if (/(十分|非常|特别|格外|相当|太|很|真)$/.test(beforeBlankF) && /^[，。；！？]/.test(afterBlank) && (coarseClassE(entry).adj || coarseClassE(entry).verb || coarseClassE(entry).adv || coarseClassE(entry).idiom || coarseClassE(entry).phrase || coarseClassE(entry).unknown) && sup71) return true; /* khe tính từ sau phó từ mức độ cuối câu (十分猖狂, 很随机, 特别正好, 十分见仁见智) */
      if (prevWordEntryE && /^(实施|进行|开展|实行|采取|推行|执行)$/.test(String(prevWordEntryE.h || "")) && (coarseClassE(entry).noun || coarseClassE(entry).unknown) && sup71) return true; /* khe tân ngữ sau động từ nhẹ (实施刑法) */
      /* vòng 72: khe mở còn sót ở v46 */
      if (/(一天|一年|一夜|一整天|整天|整年|一辈子)$/.test(beforeBlankF) && (coarseClassE(entry).adj || coarseClassE(entry).unknown) && sup71) return true; /* khe vị ngữ sau danh từ thời lượng (一天漫长) */
      if (nextWordEntry && coarseClassE(nextWordEntry).noun && frameCtx.nextCh !== "的" && (coarseClassE(entry).adj || coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).unknown) && sup71) return true; /* khe định ngữ trần trước danh từ (廉价项目) */
      if (/(^|[，。；：、])$/.test(beforeBlankF) && /^(就|也|还|都|会|能|可能|应该|可以|要)/.test(afterBlank) && (coarseClassE(entry).noun || coarseClassE(entry).unknown) && (sup71 || (passage && String(passage).indexOf(D) >= 0))) return true; /* khe chủ ngữ đầu mệnh đề + danh từ chủ đề bài (韧性就可能转向更新; frameCtx bỏ dấu câu nên phải đọc beforeBlankF) */
      if (/^们/.test(afterBlank) && (coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).unknown || personLikeE(D)) && (sup71 || fl71 >= 0.7)) return true; /* khe chủ ngữ ＿们: 评审们/教师们 điền trôi chảy đều là đáp án hai */
      if (/^(要是|如果|假如|若是|倘若|要不然|否则|不然)$/.test(D) || (coarseClassE(entry).conj && !targetClsC.conj)) return true; /* liên từ điều kiện chèn giữa chủ ngữ-động từ tạo mệnh đề điều kiện (王要是教了三十年) */
      if (/^(以来|以后|以前|之后|之前|而后)$/.test(D) && ((prevWordEntryE && isTimeWord(String(prevWordEntryE.h || ""))) || /(年|月|日|天|时|从|自)$/.test(beforeBlankF))) return true; /* hậu tố thời gian hợp với từ thời gian kề (今年以来) */
      if (clauseInitF && (targetClsC.conj || targetClsC.struct || /^(与其|与其说|宁可|宁愿|宁肯)$/.test(T)) && (coarseClassE(entry).noun || coarseClassE(entry).pron || coarseClassE(entry).unknown)) return true; /* đích liên từ đầu mệnh đề: danh từ tạo mệnh đề chủ ngữ khác (游人抱怨，不如…) */
      if (nextIsVerb && (coarseClassE(entry).adv || coarseClassE(entry).idiom || coarseClassE(entry).phrase || coarseClassE(entry).adj) && sup71) return true; /* khe trạng ngữ trước động từ mở (依然保持, 不得已投入, 委婉骗人) */
      if (nextWordEntry && (coarseClassE(nextWordEntry).adj || coarseClassE(nextWordEntry).unknown) && coarseClassE(entry).adv && sup71) return true; /* khe phó từ trước tính từ (格外正确的方法) */
      if (/(^|[，。；：、])$/.test(beforeBlankF) && /^(几个月|几天|几年|几周|几分钟|几小时|一段时间|一会儿|一阵子)?(以后|之后|以前|之前|后|前)/.test(afterBlank) && (coarseClassE(entry).verb || coarseClassE(entry).noun || coarseClassE(entry).unknown) && sup71) return true; /* khe cụm thời gian đầu mệnh đề (加班几个月以后) */
      if (frameCtx.nextCh === "人" && (coarseClassE(entry).adj || coarseClassE(entry).noun || coarseClassE(entry).unknown || coarseClassE(entry).num) && sup71) return true; /* khe ghép danh từ người ＿人 (无数人/普通人) */
      if (/^(与|和)/.test(afterBlank) && (coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).adj || coarseClassE(entry).idiom || coarseClassE(entry).unknown) && (sup71 || fl71 >= 0.45)) return true; /* khe danh từ song song X＿＿与Y (人岗绩效与负荷设计失衡, 法庭上担保和证词都非常重要) */
      if (/使$/.test(beforeBlankF) && /^变得/.test(afterBlank) && (coarseClassE(entry).noun || coarseClassE(entry).unknown) && (sup71 || fl71 >= 0.5)) return true; /* khe 使X变得 (使财政变得模糊) */
      if (/^就/.test(afterBlank) && (coarseClassE(entry).adv || coarseClassE(entry).verb || coarseClassE(entry).noun || coarseClassE(entry).idiom || coarseClassE(entry).adj || coarseClassE(entry).phrase || coarseClassE(entry).unknown) && sup71) return true; /* khe trạng ngữ ＿就 (动不动就会说得很流利, 碰巧就变阴了, 分明就过亿了, 从容就会说得很流利) */
      if (/(^|[，。；：、])$/.test(beforeBlankF) && nextIsVerb && (coarseClassE(entry).noun || coarseClassE(entry).adj || coarseClassE(entry).unknown) && (sup71 || fl71 >= 0.5)) return true; /* khe chủ ngữ đầu mệnh đề trước động từ (年薪波动和汇率变化) */
      if (/^(了|过|着)$/.test(D) && prevClsE.verb) return true; /* nhiễu tiểu từ thể hợp với động từ kề (爸爸说了等我) */
      if (D === "之" && nextWordEntry && (coarseClassE(nextWordEntry).noun || coarseClassE(nextWordEntry).unknown)) return true; /* 之 danh từ hóa (房价之变化) */
      if (/^[，。；！？]/.test(afterBlank) && targetClsC.verb && coarseClassE(entry).verb && (sup71 || fl71 >= 0.45)) return true; /* khe động từ cuối mệnh đề, tân ngữ lược theo ngữ cảnh (犯错后他终于补救) */
      if (/^(多年|很久|好久|好几年|好几个月|了很久|了多年|了好久)/.test(afterBlank) && coarseClassE(entry).verb) return true; /* khe động từ + thời lượng (他求职多年) */
      if (/让[^，。；：、]{1,3}$/.test(beforeBlankF) && (coarseClassE(entry).adj || coarseClassE(entry).idiom || coarseClassE(entry).phrase || coarseClassE(entry).verb || coarseClassE(entry).unknown) && sup71) return true; /* khe vị ngữ sau 让X (让自己半信半疑的消息) */
      if (/^(没有|不|没|未)/.test(afterBlank) && (coarseClassE(entry).adv || /^(破例|特意|故意|专门|索性|干脆|偏偏|居然|竟然|顺便|趁机|赶紧|连忙|急忙)$/.test(D)) && (sup71 || fl71 >= 0.5 || /^(破例|特意|故意|专门|索性|干脆|偏偏|居然|竟然|顺便|趁机|赶紧|连忙|急忙)$/.test(D))) return true; /* khe trạng ngữ trước phủ định (他破例没有生气) */
      if (frameCtx.nextCh === "地" && coarseClassE(entry).verb && (bg71[D + "地"] || /^(捶|砸|拍|跺|敲|打|踢|踩|踏|撞)$/.test(D))) return true; /* 地 đọc thành danh từ tân ngữ (捶地回头看) */
      if (prevWordEntryE && /^(实施|进行|开展|实行|采取|推行|执行|举行|举办|组织)$/.test(String(prevWordEntryE.h || "")) && nextWordEntry && coarseClassE(nextWordEntry).noun && (coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).unknown) && (sup71 || fl71 >= 0.45)) return true; /* khung động từ nhẹ + danh từ chính (举行畅谈活动) */
      if (nextIsVerb && coarseClassE(entry).verb && sup71) return true; /* khe động từ nối tiếp V1+V2 (伸手帮助邻居) */
      if (/^(许多|很多|不少|一些|大部分|大多数|个别|少数|多数)$/.test(D) && (nextIsVerb || (nextWordEntry && (coarseClassE(nextWordEntry).adv || coarseClassE(nextWordEntry).adj))) && /(^|[，。；：、里中上])$/.test(beforeBlankF)) return true; /* lượng từ làm chủ ngữ lược 人 (图书馆里许多大声说话) */
      if (/(^|[，。；：、])$/.test(beforeBlankF) && isTimeWord(D) && (nextIsVerb || /^(很|非常|都|也|就|会|能|要|喜欢|爱)/.test(afterBlank))) return true; /* trạng ngữ thời gian đầu mệnh đề, chủ ngữ lược (春天很喜欢那里的空气) */
      if (isTimeWord(D) && nextIsVerb) return true; /* trạng ngữ thời gian trước động từ (他半夜赶回家) */
      if (/^(逐渐|渐渐|慢慢|越来越)$/.test(D) && /^[一-鿿]/.test(afterBlank)) return true; /* phó từ tiệm tiến + vị ngữ có mức độ (不会逐渐怯懦) */
      if (/比$/.test(beforeBlankF) && (coarseClassE(entry).noun || coarseClassE(entry).pron || coarseClassE(entry).unknown) && (sup71 || fl71 >= 0.5)) return true; /* khe so sánh 比NP (比别人好了) */
      if (/(很|真|非常|特别|太)$/.test(beforeBlankF) && coarseClassE(entry).noun && (sup71 || fl71 >= 0.45)) return true; /* 很+danh từ khẩu ngữ (味道很公主) */
      if (/^[，。；]/.test(afterBlank) && prevClsE.noun && coarseClassE(entry).adj && (sup71 || fl71 >= 0.5)) return true; /* vị ngữ tính từ trần sau danh từ (她的手指高贵) */
      if (/把$/.test(beforeBlankF) && /^(写|记|画|贴|抄)/.test(afterBlank) && (coarseClassE(entry).noun || coarseClassE(entry).measure || coarseClassE(entry).unknown) && (sup71 || fl71 >= 0.45)) return true; /* khung 把O写 nội dung ghi (把人次写在黑板上) */
      if (/^有/.test(afterBlank) && (coarseClassE(entry).pron || coarseClassE(entry).noun || isTimeWord(D)) && (sup71 || fl71 >= 0.5)) return true; /* khe trước 有 tồn tại (那儿/我们有好电影) */
      if (prevClsE.noun && (coarseClassE(entry).noun || coarseClassE(entry).unknown || (coarseClassE(entry).verb && /^(不|在|，|。)/.test(afterBlank))) && (sup71 || fl71 >= 0.55)) return true; /* danh từ hợp thành NP với danh từ kề trái rồi làm tân ngữ (为新村隧道修桥) */
      if (coarseClassE(entry).verb && /^(每|天天|经常|总是|按时)/.test(afterBlank) && (sup71 || fl71 >= 0.5)) return true; /* động từ nối tiếp + VP mở đầu trạng ngữ thời gian (改每周留出那半天) */
      if (degreeAdvSlotF && coarseClassE(entry).noun && (sup71 || fl71 >= 0.5)) return true; /* khe mức độ + danh từ tính chất (更公道) */
      if (/^[商家者员师手店馆场院校厂站车机器品物事话书报票房]$/.test(frameCtx.nextCh || "") && (coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).unknown) && sup71) return true; /* hậu tố danh từ hợp thành từ (贸易商) */
      if (/(为人|做人|性格)$/.test(beforeBlankF) && (coarseClassE(entry).adj || coarseClassE(entry).unknown) && (sup71 || fl71 >= 0.5)) return true; /* khe vị ngữ tính từ sau 为人 (为人耿直) */
      if (/(^|[，。；：、])$/.test(beforeBlankF) && /^(并不|不在|不是|是)/.test(afterBlank) && (coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).adj || coarseClassE(entry).unknown) && (sup71 || fl71 >= 0.5)) return true; /* chủ ngữ trừu tượng + khung hệ từ (兴盛并不在要不要发展) */
      if (/得$/.test(beforeBlankF) && (coarseClassE(entry).noun || coarseClassE(entry).adj || coarseClassE(entry).idiom || coarseClassE(entry).phrase || coarseClassE(entry).unknown) && sup71) return true; /* khe bổ ngữ sau 得 (开得风采夺目) */
      if (/^(毫不|绝不|从不|决不)/.test(afterBlank) && (coarseClassE(entry).verb || coarseClassE(entry).idiom || coarseClassE(entry).phrase) && sup71) return true; /* vị ngữ nối tiếp trước 毫不 (出头毫不退缩) */
      if (synRankC && entry.entry_id && synRankC[String(entry.entry_id)] != null && synRankC[String(entry.entry_id)] <= 10) return true; /* đồng nghĩa gần với đích (严禁/不许): điền vào vẫn đúng */
      if (targetClsC.verb && coarseClassE(entry).verb && /^[一-鿿]/.test(afterBlank) && !/^(的|地|得|了|着|过|和|与|在|是|不|也|都|就|还|把|被)/.test(afterBlank) && (fitD >= 1 || bg71[D.charAt(D.length - 1) + (frameCtx.nextCh || "")] || fl71 >= 0.55)) return true; /* khe động-tân: động từ nào nhận tân ngữ này cũng thành câu (播种樱花, 捶别人) */
      if (/(不能|不要|不许|禁止|不必|应该|可以|必须|想|要|喜欢|只是|需要|得|能|会|愿意|希望|打算|准备)$/.test(beforeBlankF) && (coarseClassE(entry).verb || coarseClassE(entry).prep || coarseClassE(entry).adj || coarseClassE(entry).adv || coarseClassE(entry).measure || coarseClassE(entry).num || coarseClassE(entry).pron || coarseClassE(entry).idiom || coarseClassE(entry).phrase || coarseClassE(entry).noun || coarseClassE(entry).unknown) && (sup71 || fl71 >= 0.5)) return true; /* khe vị ngữ sau tình thái kể cả trạng ngữ (年轻人要趁早，才能创造美好的未来) */ /* khe vị ngữ sau tình thái (不能迫不及待, 需要凭借正确的方法, 需要无数正确的方法) */
      if (/(做事|工作|办事)$/.test(beforeBlankF) && (coarseClassE(entry).adj || coarseClassE(entry).idiom || coarseClassE(entry).phrase) && sup71) return true; /* vị ngữ cách thức sau 做事 (做事惊慌失措) */
      if ((prevClsE.pron || prevClsE.noun) && /^[，。；]/.test(afterBlank) && (coarseClassE(entry).adj || coarseClassE(entry).idiom || coarseClassE(entry).phrase || coarseClassE(entry).verb) && sup71) return true; /* vị ngữ trần sau chủ ngữ (他默默无闻) */
      if (/(一直|总是|常常|经常|不断)$/.test(beforeBlankF) && (coarseClassE(entry).verb || coarseClassE(entry).adj || coarseClassE(entry).idiom) && sup71) return true; /* vị ngữ sau 一直 (房价一直增值) */
      if (/时/.test(afterBlank.substr(0, 4)) && (coarseClassE(entry).adv || coarseClassE(entry).idiom || coarseClassE(entry).phrase || coarseClassE(entry).adj) && sup71) return true; /* trạng ngữ trước danh-động từ mơ hồ + 时 (兢兢业业面谈时) */
      var stackAdjM79 = afterBlank.match(/^([\u4e00-\u9fff]{2})的/) || afterBlank.match(/^([\u4e00-\u9fff])的/);
      if (stackAdjM79) { var stackE79 = (byHanziE()[stackAdjM79[1]] || [])[0]; if (stackE79 && coarseClassE(stackE79).adj && (coarseClassE(entry).adj || coarseClassE(entry).verb || coarseClassE(entry).idiom || coarseClassE(entry).unknown) && (sup71 || fl71 >= 0.5)) return true; } /* tính từ xếp chồng trước Adj的N (持久可靠的车, 相连有趣的文章) */
      if (prevClsE.verb && (targetClsC.noun || targetClsC.verb || targetClsC.idiom || targetClsC.phrase || targetClsC.adj || targetClsC.unknown) && (coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).adj || coarseClassE(entry).idiom || coarseClassE(entry).unknown) && !nextIsVerb && (sup71 || fl71 >= 0.55)) return true; /* khe tân ngữ sau động từ mở (讲究真挚, 聚拢扶持) */
      if (/^(呢|啊|吧|嘛|呀)$/.test(D) && (prevClsE.pron || prevClsE.noun || /(我|你|他|她|它|我们|你们|他们|她们|这|那)$/.test(beforeBlankF))) return true; /* tiểu từ chủ đề sau chủ ngữ (我呢在家里) */
      if (targetClsC.verb && coarseClassE(entry).verb && /^[了着过][\u4e00-\u9fff]/.test(afterBlank) && (fitD >= 1 || fl71 >= 0.55)) return true; /* khe động-thể-tân (反驳了客人) */
      if (/的$/.test(beforeBlankF) && (targetClsC.noun || targetClsC.verb || targetClsC.unknown) && (coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).adj || coarseClassE(entry).idiom || coarseClassE(entry).phrase || coarseClassE(entry).unknown) && (sup71 || fl71 >= 0.55)) return true; /* khe danh từ chính sau 的 (记住的描述, 建筑物的持久, 之间的乱七八糟) */
      if (/(^|[，。；：、])$/.test(beforeBlankF) && coarseClassE(entry).verb && nextWordEntry && (coarseClassE(nextWordEntry).noun || coarseClassE(nextWordEntry).verb || coarseClassE(nextWordEntry).adj || coarseClassE(nextWordEntry).unknown) && (sup71 || fl71 >= 0.5)) return true; /* động-tân đầu mệnh đề làm định ngữ (领军多样化) */
      if (/(^|[，。；：、])$/.test(beforeBlankF) && (coarseClassE(entry).noun || coarseClassE(entry).unknown) && nextWordEntry && (coarseClassE(nextWordEntry).noun || coarseClassE(nextWordEntry).adj || coarseClassE(nextWordEntry).unknown) && (sup71 || fl71 >= 0.5)) return true; /* cụm danh từ chủ ngữ đầu mệnh đề (干部公正) */
      if (/(^|[，。；：、])$/.test(beforeBlankF) && targetClsC.noun && (coarseClassE(entry).noun || coarseClassE(entry).unknown) && (/^(慢慢|渐渐|悄悄|缓缓|徐徐|轻轻|静静|默默|忽然|突然|终于|已经|正在|一直|总是|常常|经常|不断|逐渐)/.test(afterBlank) || nextIsVerb) && (sup71 || fl71 >= 0.5)) return true; /* chủ ngữ đầu mệnh đề + vị ngữ phó từ dẫn (创伤慢慢飘到) */
      if (/(连着|连续|整整|足足|一连)?[一二两三四五六七八九十几0-9]+(个)?(月|天|年|周|星期|小时|分钟|日|夜)$/.test(beforeBlankF) && /^后/.test(afterBlank) && (coarseClassE(entry).verb || coarseClassE(entry).adj || coarseClassE(entry).idiom || coarseClassE(entry).phrase || coarseClassE(entry).unknown) && (sup71 || fl71 >= 0.5)) return true; /* thời lượng + vị ngữ trạng thái + 后 (连着三个月无家可归后) */
      if (/^(自从|自打|打从|从此|自此)$/.test(D) && /就/.test(afterBlank.substr(0, 14))) return true; /* mẫu 自从+VP，就 (坏习惯自从形成，就很难改变) */
      if (/让(自己|我|他|她|它|我们|你们|他们|她们|人们|大家)$/.test(beforeBlankF) && coarseClassE(entry).noun && /^(不够|很|非常|太|更|最|比较|特别|真|挺|也|都|还|不|没|十分|格外)/.test(afterBlank) && (sup71 || fl71 >= 0.5)) return true; /* 让自己+NP+vị ngữ (让自己情绪不够投入) */
      if (/^的[。！？；，、\s]*$/.test(afterBlank) && (targetClsC.adj || targetClsC.idiom || targetClsC.phrase || targetClsC.verb) && (coarseClassE(entry).adj || coarseClassE(entry).idiom || coarseClassE(entry).phrase || coarseClassE(entry).unknown) && (sup71 || fl71 >= 0.45)) return true; /* vị ngữ trạng thái ＿＿的 cuối câu (下车时理直气壮的) */
      if (targetClsC.noun && coarseClassE(entry).verb && /^[，。；]/.test(afterBlank) && /[\u4e00-\u9fff]$/.test(beforeBlankF) && (sup71 || fl71 >= 0.55)) return true; /* động từ danh từ hóa làm tân ngữ cuối mệnh đề (聚拢扶持) */
      if (nextWordEntry && coarseClassE(nextWordEntry).adj && (coarseClassE(entry).adj || coarseClassE(entry).idiom || coarseClassE(entry).unknown) && (sup71 || fl71 >= 0.5)) return true; /* tính từ xếp chồng vị ngữ (醇厚鲜美) */
      if (/才$/.test(beforeBlankF) && (coarseClassE(entry).adj || coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).idiom || coarseClassE(entry).phrase || coarseClassE(entry).unknown) && (sup71 || fl71 >= 0.5)) return true; /* khe vị ngữ sau 才 mở (才单身) */
      if ((prevClsE.noun || prevClsE.pron) && (coarseClassE(entry).adj || coarseClassE(entry).idiom || coarseClassE(entry).phrase || coarseClassE(entry).unknown) && /^(不|没|很|非常|真|太|特别|十分|格外|比较|挺)/.test(afterBlank) && (sup71 || fl71 >= 0.5)) return true; /* vị ngữ tính từ xếp chồng trước 不/很+vị ngữ (文章诚恳不长) */
      if (nextIsVerb && targetClsC.verb && (coarseClassE(entry).noun || coarseClassE(entry).unknown) && /[\u4e00-\u9fff]$/.test(beforeBlankF) && !/(^|[，。；：、])$/.test(beforeBlankF) && (sup71 || fl71 >= 0.5)) return true; /* danh từ cách thức trước động từ giữa mệnh đề (老将隐形出征) */
      if (prevClsE.noun && (coarseClassE(entry).adj || coarseClassE(entry).verb || coarseClassE(entry).idiom) && /^(我|你|他|她|它|我们|你们|他们|她们|这|那)/.test(afterBlank) && (sup71 || fl71 >= 0.5)) return true; /* vị ngữ tính từ trần sau danh từ + mệnh đề mới (老师奇怪我也听不清楚) */
      if (prevClsE.verb && coarseClassE(entry).noun && /^(比|已经|都|也|就|还|是|很|非常)/.test(afterBlank) && (sup71 || fl71 >= 0.45)) return true; /* động-tân danh từ hóa làm chủ ngữ (生产导弹比去年提高了) */
      if (/^(彼此|互相|相互)$/.test(D) && (nextIsVerb || /^(也|都|还|就|是|需要|应该|可以|必须|会|能)/.test(afterBlank)) && (sup71 || fl71 >= 0.5)) return true; /* đại từ tương hỗ trước động từ (彼此住在两座城市, 朋友互相也需要诚实) */
      if (/^(好多|很多|许多|不少|一些|好些)$/.test(D) && /^[\u4e00-\u9fff]/.test(afterBlank) && (sup71 || fl71 >= 0.5)) return true; /* lượng từ làm vị ngữ (我这里好多你这样的人) */
      if (/(^|[，。；：、])$/.test(beforeBlankF) && coarseClassE(entry).verb && /^(我|你|他|她|它|我们|你们|他们|她们|这|那)/.test(afterBlank) && (sup71 || fl71 >= 0.5)) return true; /* động từ + mệnh đề tân ngữ đầu câu (发觉他今天这么累) */
      if (D.charAt(0) === "地" && D.length >= 2 && (byHanziE()[D.substr(1)] || []).some(function (e) { return coarseClassE(e).verb; }) && (prevClsE.adj || prevClsE.adv || /(容易|很|非常|特别|真|太|十分|格外)$/.test(beforeBlankF))) return true; /* nhiễu tự tách lại 地+động từ (很容易地带人) */
      var deHeadE82 = (byHanziE()[afterBlank.substr(1, 3)] || [])[0] || (byHanziE()[afterBlank.substr(1, 2)] || [])[0] || (byHanziE()[afterBlank.substr(2, 2)] || [])[0] || (byHanziE()[afterBlank.substr(1, 1)] || [])[0];
      if (frameCtx.nextCh === "的" && deHeadE82 && (coarseClassE(deHeadE82).noun || coarseClassE(deHeadE82).verb || coarseClassE(deHeadE82).adj || coarseClassE(deHeadE82).unknown) && (coarseClassE(entry).verb || coarseClassE(entry).prep || coarseClassE(entry).noun || coarseClassE(entry).adj || coarseClassE(entry).unknown) && (fitD >= 1 || fl71 >= 0.5)) return true; /* khe ＿的+N mở cho động từ/giới từ kể cả N trừu tượng bị xếp động/tính từ (你凭借的努力, 凭借的新产品) */
      if (/^(之中|之内|之外|之间|之上|之下|当中|中间|以内|以外|以来|以后|之前|之后|面前|里面|外面|上面|下面|前面|后面|旁边|对面|周围|附近|深处|内部|外部|上头|下头|里头|外头|前头|后头|顶上|底下|跟前|身后|身前|眼前|手下|脚下|心中|手里|怀里)$/.test(D) && prevClsE.noun && (/^(我|你|他|她|它|我们|你们|他们|她们|这|那)/.test(afterBlank) || nextIsVerb) && (sup71 || fl71 >= 0.5)) return true; /* từ vị trí ghép cụm nơi chốn/thời gian với danh từ kề trái rồi đổi chủ ngữ (学校之中我为一堂公开课做准备) */
      if (/^(从中|从此|由此)$/.test(D) && nextIsVerb && (sup71 || fl71 >= 0.5)) return true; /* trạng ngữ 从中/从此/由此 trước động từ tự thành câu (活动中从中认识了很多朋友) */
      if (/(^|[，。；：、])(因为|所以|但是|可是|于是|然后)?$/.test(beforeBlankF) && (coarseClassE(entry).noun || coarseClassE(entry).unknown) && /^(终于|已经|开始|就|也|都|还|是|会|能|有|在|对)/.test(afterBlank) && fl71 >= 0.72) return true; /* chủ ngữ danh từ đầu mệnh đề + vị ngữ (核心终于有了依据) */
      if (/(^|[，。；：、])$/.test(beforeBlankF) && D.length === 1 && (coarseClassE(entry).noun || coarseClassE(entry).measure || coarseClassE(entry).unknown) && /^[对是在把被]/.test(afterBlank) && sup71) return true; /* họ đơn độc làm chủ ngữ (孔对岳父母) */
      if (/后$/.test(beforeBlankF) && D.length === 1 && (coarseClassE(entry).noun || coarseClassE(entry).measure || coarseClassE(entry).unknown) && nextIsVerb && sup71) return true; /* họ đơn độc làm chủ ngữ mệnh đề chính sau 后 (运动员夺金后孔回到了家乡) */
      if (/(^|[，。；：、])$/.test(beforeBlankF) && D.length === 1 && (coarseClassE(entry).noun || coarseClassE(entry).measure || coarseClassE(entry).unknown) && nextIsVerb && sup71) return true; /* họ đơn độc làm chủ ngữ đầu mệnh đề + động từ (孔回到了…) */
      if (/^毫不/.test(afterBlank) && (coarseClassE(entry).adj || coarseClassE(entry).idiom || coarseClassE(entry).phrase || coarseClassE(entry).unknown) && sup71) return true; /* tính từ trần nối tiếp trước 毫不+động từ (消防员安详毫不退缩) */
      if (/拿[^。；]{0,24}那些$/.test(beforeBlankF) && /^怎么办/.test(afterBlank) && personLikeE(D)) return true; /* danh từ người trong khe 拿…那些＿＿怎么办 (拿车库的那些官兵怎么办) */
      if (prevClsE.noun && coarseClassE(entry).adj && /^(却|但|而|也|就|都|还)/.test(afterBlank) && sup71) return true; /* vị ngữ tính từ trần sau danh từ + mệnh đề nối (言行从容却像个小丑) */
      if (/(更多|很多|许多|大量|一些|不少)$/.test(beforeBlankF) && coarseClassE(entry).prep && nextWordEntry && coarseClassE(nextWordEntry).noun && sup71) return true; /* giới từ tách thành động từ sau lượng từ (需要更多凭借保健支出) */
      if (/(更多|很多|许多|大量|一些|不少)$/.test(beforeBlankF) && coarseClassE(entry).pron && nextWordEntry && coarseClassE(nextWordEntry).noun && sup71) return true; /* đại từ làm định ngữ trần sau lượng từ (更多如此保健支出) */
      if ((coarseClassE(entry).interj || coarseClassE(entry).particle) && !targetClsC.interj && !targetClsC.particle) return true;
      if (/^话/.test(afterBlank) && (/^可/.test(D) || /^(好听|难听|客套|漂亮|动听|感人|幽默|风趣|夸张|虚假|真诚|诚恳|委婉|尖锐|刻薄|温柔|亲切|热情|冷淡|严厉|严肃|认真|废话|空话|大话|真话|假话|心里话|悄悄话|甜言蜜语|恭维)$/.test(D) || ((coarseClassE(entry).adj || coarseClassE(entry).unknown) && /句$/.test(beforeBlankF) && (sup71 || fl71 >= 0.5)))) return true; /* tính từ đánh giá + 话 (几句可悲话让老人笑) */
      if (/以$/.test(beforeBlankF) && /^为(目的|目标|主|中心|基础|前提|核心|重点|标准|原则|导向)/.test(afterBlank) && (coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).adj || coarseClassE(entry).idiom || coarseClassE(entry).unknown) && (sup71 || fl71 >= 0.5)) return true; /* khe 以＿＿为目的 mở cho danh từ trừu tượng (以权益为目的) */
      if (/^(这样|那样|如此|照样)$/.test(D) && (nextIsVerb || /不$/.test(beforeBlankF)) && (sup71 || fl71 >= 0.5)) return true; /* trạng ngữ cách thức 这样 trước động từ (不这样玩儿) */
      if (/(^|[，。；：、])$/.test(beforeBlankF) && (/^(奇怪|遗憾|可惜|幸运|不幸|难得|难怪|怪不得|幸亏|幸好|多亏|好在|惊讶|意外)$/.test(D) || ((coarseClassE(entry).adj || coarseClassE(entry).idiom || coarseClassE(entry).unknown) && /^(我|你|他|她|它|我们|你们|他们|她们|这|那|大家|人们)/.test(afterBlank) && (sup71 || fl71 >= 0.5)))) return true; /* tính từ đánh giá đầu mệnh đề + mệnh đề (奇怪我看了看本子上的计划) */
      if (/^[^。；]{0,14}不如/.test(afterBlank) && (coarseClassE(entry).conj || coarseClassE(entry).prep || coarseClassE(entry).pron || coarseClassE(entry).adv || coarseClassE(entry).adj || coarseClassE(entry).measure || coarseClassE(entry).num || coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).idiom || coarseClassE(entry).phrase || coarseClassE(entry).unknown) && (sup71 || fl71 >= 0.45)) return true; /* khung ＿…不如: cụm danh từ chủ đề cũng đứng được (一阵抱怨，不如想办法解决) */ /* khung ＿…不如 tự kết hợp chủ đề-bình luận (为此抱怨，不如想办法解决) */ /* thán từ/trợ từ tự tách ở mọi vị trí kể cả trước 的, sau động từ, đầu mệnh đề (哎呀开放改了半年, 我们哎呀住在北京, 公司今年哎呀的新产品, 不安排哎呀只散步, 他刚发表嘿有趣的文章, 啊很累) */
      if (/(^|[，。；：、])$/.test(beforeBlankF) && coarseClassE(entry).verb && (/^(很|非常|真|太|特别|十分|格外|比较|挺|更|最)/.test(afterBlank) || /^(了|过)[，。；]/.test(afterBlank)) && (sup71 || fl71 >= 0.5)) return true; /* động từ hoạt động làm chủ ngữ đầu mệnh đề (走很累，我觉得新家很舒服) */
      if (/^得很/.test(afterBlank) && (coarseClassE(entry).adj || coarseClassE(entry).verb || coarseClassE(entry).idiom || coarseClassE(entry).phrase || coarseClassE(entry).unknown || coarseClassE(entry).noun) && (sup71 || fl71 >= 0.5)) return true; /* khe tính từ + 得很 mở cho tính từ thang độ (小猴子猖狂得很) */
      if (/^地[一-鿿]/.test(afterBlank) && (coarseClassE(entry).noun || coarseClassE(entry).unknown || coarseClassE(entry).idiom || coarseClassE(entry).adj || coarseClassE(entry).adv || coarseClassE(entry).phrase) && (sup71 || fl71 >= 0.55)) return true; /* khe ＿地 trạng ngữ cách thức mở (人们轻而易举地抢购商品) */
      if (/给$/.test(beforeBlankF) && (/^(那儿|这儿|那里|这里|家里|学校|公司|医院|办公室|宿舍|教室|图书馆|商店|饭店|餐厅|机场|车站|单位|工厂|银行|邮局|超市|市场|酒店|宾馆)$/.test(D) || (coarseClassE(entry).noun && /(里|校|司|院|馆|店|场|站|局|行|厂)$/.test(D))) && /^(打|发|寄|送|写|回|拨)/.test(afterBlank)) return true; /* 给+nơi chốn hoán dụ đầu mối liên lạc (在路上给那儿打电话) */
      if (/^(哪怕|即使|就算|即便|只要|只有|无论|不管|除非)$/.test(D) && /^[^。；]{0,10}就/.test(afterBlank)) return true; /* liên từ nhượng bộ/điều kiện trong khung ＿…就 (坏习惯哪怕形成，就很难改变) */
      if (/^(本身|自身|自己|本人)$/.test(D) && (/(这|那)(家|个|位|名|种|件|台|辆|间|所|条|只|双|把|本|张|块|瓶|杯|碗|口|座|栋|批|群)$/.test(beforeBlankF) || prevClsE.noun || prevClsE.pron || prevClsE.measure) && (nextIsVerb || /^(在|是|有|会|能|要|也|都|还|就|更|很)/.test(afterBlank))) return true; /* 本身 đồng vị nhấn mạnh sau cụm danh từ (这家本身在亚洲有很多分公司) */
      if (prevClsE.noun && (D === "各种" || D === "一切" || D === "所有" || D === "全部" || D === "任何" || D === "各个" || D === "各类") && nextWordEntry && coarseClassE(nextWordEntry).noun && sup71) return true; /* lượng từ + danh từ thành cụm chủ ngữ lược 的 (网络各种发展) */
      if (D.length === 1 && (coarseClassE(entry).noun || coarseClassE(entry).measure || coarseClassE(entry).unknown) && personLikeE(beforeBlankF.substr(-2)) && nextIsVerb && sup71) return true; /* họ đơn độc phụ chú sau danh từ người (由老板孔请客) */
      if (coarseClassE(entry).adj && /^很/.test(afterBlank) && sup71) return true; /* vị ngữ tính từ xếp chồng trước 很+tính từ (着急很紧张) */
      if (personLikeE(D) && /^[他她我你它]/.test(afterBlank) && /(^|[，。；：、])$/.test(beforeBlankF) && sup71) return true; /* chủ đề người + đại từ hồi chỉ (官吏他没有参加) */
      if (/(^|[，。；：、])$/.test(beforeBlankF) && (coarseClassE(entry).noun || coarseClassE(entry).unknown || coarseClassE(entry).verb || coarseClassE(entry).adj) && /^(更|还|也|都|就|却)/.test(afterBlank) && sup71) return true; /* chủ ngữ (kể cả động từ danh từ hóa) đầu mệnh đề + phó từ dẫn (内外更重视质量, 合并更重视质量) */
      if (/(^|[，。；：、])$/.test(beforeBlankF) && isTimeWord(D) && (nextIsVerb || /^(更|还|也|都|就|却)/.test(afterBlank)) && sup71) return true; /* cụm thời gian đầu mệnh đề lược chủ ngữ (凌晨更重视质量) */
      if (/^世家/.test(afterBlank) && (coarseClassE(entry).noun || coarseClassE(entry).verb || coarseClassE(entry).adj || coarseClassE(entry).unknown) && sup71) return true; /* định ngữ trần trước 世家 (烹调世家) */
      if (/只是$/.test(beforeBlankF) && (coarseClassE(entry).adj || coarseClassE(entry).idiom || coarseClassE(entry).phrase || coarseClassE(entry).verb || coarseClassE(entry).adv || coarseClassE(entry).unknown) && sup71) return true; /* khe vị ngữ sau 只是 (不能只是断断续续) */
      if (prevClsE.noun && (coarseClassE(entry).adj || coarseClassE(entry).verb || coarseClassE(entry).idiom || coarseClassE(entry).unknown) && /^(没|不)/.test(afterBlank) && sup71) return true; /* vị ngữ trần sau danh từ + phủ định nối (表情瘫痪没说话) */
      if (/用$/.test(beforeBlankF) && /^(煮|做|炒|炖|蒸|熬)/.test(afterBlank) && coarseClassE(entry).noun && sup71) return true; /* nguyên liệu trong khe 用＿＿煮 (用桂花煮汤) */
      if (coarseClassE(entry).verb && /^(自己|他|她|我|你|我们|你们|他们|她们)/.test(afterBlank) && sup71) return true; /* động từ lấy mệnh đề làm tân ngữ (偏向自己多走几步) */
      if ((coarseClassE(entry).adv || coarseClassE(entry).adj || coarseClassE(entry).verb || coarseClassE(entry).idiom || coarseClassE(entry).phrase) && /^(马上|立刻|立即)/.test(afterBlank) && sup71) return true; /* trạng ngữ xếp chồng trước 马上+động từ (径直马上躺下) */
      if (/安然$/.test(beforeBlankF) && coarseClassE(entry).verb && /^[了过着]/.test(afterBlank) && sup71) return true; /* khe 安然+động từ+了 (安然藏匿了) */
      if ((coarseClassE(entry).adj || coarseClassE(entry).verb) && nextWordEntry && coarseClassE(nextWordEntry).adj && !/^的/.test(afterBlank.substr(String(nextWordEntry.h || "").length)) && sup71) return true; /* tính từ xếp chồng làm vị ngữ (锋利分明) */
      if (prevClsE.noun && coarseClassE(entry).verb && /^(也|都|还|就)/.test(afterBlank) && sup71) return true; /* cụm chủ-vị làm chủ ngữ (朋友反对也需要诚实) */
      if ((prevClsE.noun || prevClsE.pron) && /^(起初|起先|最初|当初|后来|最后|如今|现在|当年|那时|当时|从前|以前|之后|随后|接着|终于)$/.test(D) && /^[一-鿿]/.test(afterBlank) && sup71) return true; /* chủ đề + trạng ngữ thời gian + mệnh đề mới (学校起初全体学生参加) */
      if (/^地[一-鿿]/.test(afterBlank) && (coarseClassE(entry).verb || coarseClassE(entry).adj || coarseClassE(entry).idiom || coarseClassE(entry).phrase) && sup71) return true; /* khe ＿地 trạng ngữ cách thức (冲刺地抢救) */
      if (((prevClsE.noun || prevClsE.pron) || !prevWordEntryE) && (coarseClassE(entry).adj || coarseClassE(entry).verb || coarseClassE(entry).idiom || coarseClassE(entry).unknown) && /^[，。；]/.test(afterBlank) && sup71 && fl71 >= 0.7) return true; /* vị ngữ tính từ trần sau danh từ (海浪浩瀚) */
      if (/(完|了|好|过)$/.test(beforeBlankF) && (coarseClassE(entry).adv || coarseClassE(entry).noun || coarseClassE(entry).unknown) && /^[，。；]/.test(afterBlank) && sup71) return true; /* tân ngữ danh từ hóa sau V完 (看完大概) */
      if (/(不|没)$/.test(beforeBlankF) && (coarseClassE(entry).adj || coarseClassE(entry).verb || coarseClassE(entry).idiom || coarseClassE(entry).unknown) && /^[，。；]/.test(afterBlank) && sup71) return true; /* vị ngữ tính từ sau phủ định (小伤不棘手) */
      if (/(组织|安排|带领|发动|号召|召集)$/.test(beforeBlankF) && (coarseClassE(entry).pron || coarseClassE(entry).noun) && nextIsVerb && sup71) return true; /* kiêm ngữ sau động từ tổ chức (组织人家演练) */
      if (prevClsE.pron && coarseClassE(entry).verb && /^(很|非常|真|太|特别)/.test(afterBlank) && sup71) return true; /* động từ nối tiếp trước vị ngữ mức độ (我锻炼很高兴) */
      if (/^(至今|如今|现在|目前|近年来|一直|从来|起初|最初|后来|最后|当年|那时|当时|从前|以前|之后|随后|接着|终于|迟早|早晚|改日|来年|明年|今年|去年|今天|明天|昨天)$/.test(D) && /^[一-鿿]/.test(afterBlank) && (/(^|[，。；：、])(因为|所以|但是|可是|于是|然后)?$/.test(beforeBlankF) || /(希望|盼望|愿|想)$/.test(beforeBlankF)) && sup71) return true; /* trạng ngữ thời gian đầu mệnh đề (至今人数没有白天多, 希望迟早风调雨顺) */
      if (prevClsE.pron && coarseClassE(entry).noun && nextIsVerb && sup71) return true; /* NP sở hữu đại từ+danh từ làm chủ ngữ (他仇人步行回家) */
      if ((prevClsE.noun || !prevWordEntryE) && (coarseClassE(entry).idiom || coarseClassE(entry).phrase || coarseClassE(entry).adv) && /^[一-鿿]/.test(afterBlank) && sup71 && fl71 >= 0.65) return true; /* trạng ngữ/thành ngữ trước vị ngữ hoặc mệnh đề mới (资金出人意料顺畅, 长江欣欣向荣土地肥沃) */
      if (nextWordEntry && coarseClassE(nextWordEntry).noun && (coarseClassE(entry).adj || coarseClassE(entry).verb || coarseClassE(entry).adv || coarseClassE(entry).pron || coarseClassE(entry).idiom || coarseClassE(entry).unknown) && (prevClsE.verb || /(是|成为|当|做)$/.test(beforeBlankF)) && sup71) return true; /* định ngữ trần trước danh từ (是奋勇人物, 买人家蔬菜) */
      if (/^(多年|几年|两年|三年|一年|几个月|半天|很久|多天)/.test(afterBlank) && coarseClassE(entry).noun && sup71) return true; /* vị ngữ danh từ + thời lượng (他们俩公仆多年) */
      if (/去[一-鿿]{1,4}$/.test(beforeBlankF) && coarseClassE(entry).verb && /^(了|。|，)/.test(afterBlank) && sup71) return true; /* khe động từ sau 去+nơi chốn (去上海炒股了) */
      if (/^人/.test(afterBlank) && (coarseClassE(entry).pron || coarseClassE(entry).adj || coarseClassE(entry).num || coarseClassE(entry).measure || coarseClassE(entry).unknown) && sup71) return true; /* khe ghép ＿人 (其余人, 某人) */
      if (/^一个人/.test(afterBlank) && (coarseClassE(entry).adv || coarseClassE(entry).adj || coarseClassE(entry).verb || coarseClassE(entry).unknown) && sup71) return true; /* trạng ngữ trước 一个人 (容易一个人在阳台) */
      /* khe 妥善 + động từ (妥善安置/妥善搬迁/妥善处理) */
      if (/妥善$/.test(beforeBlankF) && coarseClassE(entry).verb) return true;
      /* khung 与X的关系 (科技与伦理的关系/与仲裁的关系) */
      if (/与$/.test(beforeBlankF) && /^的关系/.test(afterBlank) && (coarseClassE(entry).noun || coarseClassE(entry).verb)) return true;
      /* khe bổ nghĩa trước động từ (湿地修复/灌溉修复): danh/động
         từ nào ghép được với động từ sau cũng điền được */
      if (nextWordEntry && coarseClassE(nextWordEntry).verb && targetClsC.noun && (coarseClassE(entry).noun || coarseClassE(entry).verb)) return true;
      /* khe 在X中 (在不知不觉中/在无意中) */
      if (frameCtx.prevCh === "在" && frameCtx.nextCh === "中" && (coarseClassE(entry).noun || coarseClassE(entry).adj || coarseClassE(entry).adv || coarseClassE(entry).verb || coarseClassE(entry).idiom)) return true;
      /* đoạn văn: danh từ cùng trường nghĩa với đích là loại dù
         độ hợp khung bằng 0 (高效反馈/产出课) */
      if (passage && targetClsC.noun && coarseClassE(entry).noun && semShareE(entry, targetEntry) >= 2) return true;
      /* khe nơi chốn sau 在 (我下午在＿＿学习: 学校/办公室/图书馆) */
      if (frameCtx.prevCh === "在" && targetClsC.noun && coarseClassE(entry).noun && fitD >= 2) return true;
      /* khe thời gian trước 的 (他＿＿的一次测量: 当天/当场) */
      if (isTimeWord(T) && frameCtx.nextCh === "的" && fitD >= 2 && (coarseClassE(entry).noun || coarseClassE(entry).adv)) return true;
      /* đích phó từ/tính từ + ứng viên động từ đứng trước động từ:
         đọc thành động từ + tân ngữ vẫn đúng (需要加深了解/进一步了解) */
      if ((targetClsC.adv || targetClsC.adj) && nextIsVerb && fitD >= 1) {
        var candClsC = coarseClassE(entry);
        if (candClsC.verb) return true;
      }
      /* câu điền ra có thật trong corpus thì cả hai bigram kề chỗ
         trống đều tồn tại — hợp khung = 0 thì khỏi tra corpus */
      if (fitD > 0 && filledIsAttested(blanked, D)) return true;
      /* đồng nghĩa hàng đầu mà lại hợp khung: điền vào gần như
         chắc chắn bảo vệ được (留心/留意) — loại */
      if (synRankC && entry.entry_id && synRankC[String(entry.entry_id)] !== undefined && synRankC[String(entry.entry_id)] <= 5) return true;
      if (synRankC && entry.entry_id && synRankC[String(entry.entry_id)] === 8 && fitD >= 1) return true; /* đồng nghĩa ngược hợp khung (麻烦/困难, 交涉/协商) */
      /* câu điền ra hợp khung CẢ HAI phía + trôi chảy ngang câu
         gốc: điền vào gần như chắc chắn đúng — loại. Hợp khung
         một phía vẫn giữ: đó là bẫy hợp khung cần cho độ khó. */
      if (fitD >= 6 && filledFluencyE(blanked, D) >= targetFluency) return true;
      if (fitD >= 3 && targetFluency >= 0.99 && filledFluencyE(blanked, D) >= 0.99 && classMatchE(targetEntry, entry) === 2) return true;
      /* lớp đóng (số/đại từ/thời gian/phương vị): điền từ cùng
         lớp luôn bảo vệ được — loại vô điều kiện, dạng điền thông
         tin theo bài (read-fact) mới là nơi hỏi các lớp này */
      if (quant && isNumeralWord(T) && isNumeralWord(D)) return true;
      if (PRONOUN_SET[T] && PRONOUN_SET[D]) return true;
      var MONEY_C = /^(款项|积蓄|资金|存款|现金|支票|信用卡|银行卡|工资|收入|成本|利润|利息|金额|数目|数额|总量|总数|总额|总价|总和|总计|总共|产量|销量|价格|价钱|费用|运费|票价|房价|售价|定价|标价|市价|行价|批发价|零售价|出厂价|进价|成本价|税率|汇率|利率|费率|人民币|美元|欧元|日元|英镑|韩元|港币|台币|钱|红包|奖金|奖学金|助学金|生活费|学费|书费|杂费|电费|水费|气费|网费|话费|交通费|住宿费|餐饮费|医疗费|保险费|手续费|服务费|管理费|维修费|装修费|搬家费|快递费|邮费|停车费|过路费|过桥费|罚款|罚金|赔偿金|补偿金|慰问金|救济金|抚恤金|退休金|养老金|公积金|社保|医保|低保|五保|特困|救助|救济|救灾|救荒)$/;
      if (MONEY_C.test(T) && MONEY_C.test(D)) return true; /* lớp tiền tệ hoán đổi được trong khe điền khuyết: 这笔积蓄/款项 đều trôi chảy */
      if (isTimeWord(T) && isTimeWord(D)) return true;
      if (POSITION_SET[T] && POSITION_SET[D]) return true;
      if (FREQ_ADV_E[T] && FREQ_ADV_E[D]) return true; /* trạng từ tần suất thay nhau gần như luôn đúng */
      if (EVENT_NOUN_E[T] && EVENT_NOUN_E[D]) return true; /* danh từ sự kiện trước 发生: sự kiện nào cũng điền được */
      if ("他她我你".indexOf(frameCtx.prevCh) >= 0 && KINSHIP_E[D]) return true; /* 他弟弟: điền danh từ thân thuộc sau đại từ thành cụm sở hữu */
      if (coarseClassE(targetEntry).adv && coarseClassE(entry).adv && fitD >= 3) return true; /* khe trạng từ: trạng từ hợp khung gần như luôn bảo vệ được */
      /* khe trạng ngữ trước động từ (＿＿听取意见): tính từ/trạng từ
         hợp khung đều bảo vệ được (虚心/充分/客观) */
      var tcC = coarseClassE(targetEntry), ccC = coarseClassE(entry);
      if ((tcC.adj || tcC.adv) && (ccC.adj || ccC.adv) && fitD >= 3) {
        var nwE = nextWordEntry;
        if (nwE && coarseClassE(nwE).verb) return true;
      }
      return false;
    };
  }
  /* Khoét từ tại một vị trí "sạch": vị trí mà từ đích không nằm
     giữa một từ dài hơn trong từ điển. Không có vị trí sạch -> null. */
  function blankOutSmart(sentence, word) {
    var s = String(sentence), w = String(word);
    if (!w) return null;
    var set = allWordHanziSet();
    var from = 0;
    while (true) {
      var idx = s.indexOf(w, from);
      if (idx < 0) return null;
      var prev = idx > 0 ? s.charAt(idx - 1) : "";
      var next = idx + w.length < s.length ? s.charAt(idx + w.length) : "";
      var dirty = false;
      /* vắt qua ranh giới từ: chữ trước + chữ đầu của w, hoặc chữ
         cuối của w + chữ sau, tạo thành từ khác (腾出|自己 -> 出自;
         把|手掌 -> 把手; 车库|存车桩 -> 库存) */
      if (prev && set[prev + w.charAt(0)]) dirty = true;
      if (next && set[w.charAt(w.length - 1) + next]) dirty = true;
      var prev2 = idx > 1 ? s.substr(idx - 2, 2) : "";
      var next2 = idx + w.length + 1 < s.length ? s.substr(idx + w.length, 2) : "";
      var cands = [];
      if (prev) cands.push(prev + w);
      if (next) cands.push(w + next);
      if (prev && next) cands.push(prev + w + next);
      if (prev2) cands.push(prev2 + w); /* 知识+产权: ghép 2 chữ trước */
      if (next2) cands.push(w + next2);
      if (prev2 && next) cands.push(prev2 + w + next);
      if (prev && next2) cands.push(prev + w + next2);
      if (prev2 && next2) cands.push(prev2 + w + next2);
      for (var i = 0; i < cands.length; i++) {
        if (cands[i] !== w && set[cands[i]]) { dirty = true; break; }
      }
      if (!dirty) return s.slice(0, idx) + "＿＿" + s.slice(idx + w.length);
      from = idx + 1;
    }
  }
  /* So khớp gloss tiếng Việt theo cụm từ (tách theo , ; 、 /):
     hai gloss "chồng lấn" khi một cụm của bên này chứa / bị chứa
     theo dãy từ liên tiếp trong cụm của bên kia — trừ khi phần
     chung chỉ là một từ quá phổ biến (học, làm, tôi, ta...). */
  var GLOSS_STOP_SINGLE = { "học": 1, "dạy": 1, "làm": 1, "đi": 1, "ăn": 1, "uống": 1, "nói": 1, "nghe": 1, "nhìn": 1, "xem": 1, "đọc": 1, "viết": 1, "người": 1, "nhà": 1, "nước": 1, "sách": 1, "xe": 1, "tiền": 1, "việc": 1, "sự": 1, "cái": 1, "con": 1, "ngày": 1, "năm": 1, "tháng": 1, "giờ": 1, "phút": 1, "giây": 1, "tôi": 1, "ta": 1, "mình": 1, "họ": 1, "nó": 1, "anh": 1, "chị": 1, "em": 1, "ông": 1, "bà": 1, "ngài": 1, "bạn": 1, "chúng": 1, "các": 1, "những": 1, "một": 1 };
  var _glossPhraseCacheE = {};
  function glossPhrasesM(m) {
    var key = String(m || "");
    if (_glossPhraseCacheE[key]) return _glossPhraseCacheE[key];
    var out = key.toLowerCase().split(/[,;、\/]+/).map(function (x) {
      return x.trim().replace(/\.+$/, "").replace(/\s+/g, " ");
    }).filter(function (x) { return x.length >= 2; });
    _glossPhraseCacheE[key] = out;
    return out;
  }
  var _phrasePadCacheE = {};
  function phrasePadE(p) {
    if (_phrasePadCacheE[p]) return _phrasePadCacheE[p];
    var s = " " + p + " ";
    _phrasePadCacheE[p] = s;
    return s;
  }
  function phraseContainsM(a, b) {
    if (a.length < b.length) return false;
    return phrasePadE(a).indexOf(phrasePadE(b)) >= 0;
  }
  var _glossTokCacheE = {};
  function glossTokSetE(m) {
    var key = String(m || "");
    if (_glossTokCacheE[key]) return _glossTokCacheE[key];
    var set = {};
    glossPhrasesM(key).forEach(function (ph) { ph.split(" ").forEach(function (t) { if (t) set[t] = 1; }); });
    _glossTokCacheE[key] = set;
    return set;
  }
  var GLOSS_SYN_GROUPS_E = [["kỳ", "đợt", "lần", "khóa", "lượt"], ["nhục", "sỉ", "nhục nhã"], ["rửa", "giặt", "chải", "cọ", "chà", "lau", "tẩy"]]; /* trường rửa-làm sạch: 刷 (chải) cãi được cho 洗 (rửa) */
  function glossOverlapM(m1, m2) {
    var setA = glossTokSetE(m1), setB = glossTokSetE(m2);
    var anyShared = false;
    for (var tk in setA) { if (setB[tk]) { anyShared = true; break; } }
    if (!anyShared) {
      for (var gg87 = 0; gg87 < GLOSS_SYN_GROUPS_E.length; gg87++) {
        var inA87 = GLOSS_SYN_GROUPS_E[gg87].some(function (w) { return setA[w]; });
        var inB87 = GLOSS_SYN_GROUPS_E[gg87].some(function (w) { return setB[w]; });
        if (inA87 && inB87) return true; /* gloss đồng nghĩa khác token (kỳ ~ đợt cho 届) */
      }
      return false;
    }
    var A = glossPhrasesM(m1), B = glossPhrasesM(m2);
    for (var i = 0; i < A.length; i++) for (var j = 0; j < B.length; j++) {
      var pa = A[i], pb = B[j];
      if (pa === pb) return true;
      if (phraseContainsM(pa, pb) || phraseContainsM(pb, pa)) {
        var shorter = pa.split(" ").length <= pb.split(" ").length ? pa : pb;
        if (shorter.split(" ").length === 1 && GLOSS_STOP_SINGLE[shorter]) continue;
        return true;
      }
      /* hai đoạn nghĩa chồng nhau từ 30% token (giữ chặt để / bám
         chặt vào; đăng trên báo / đăng thông báo) là cùng một
         nghĩa cốt lõi — học viên cãi được */
      var ta = pa.split(" ").filter(Boolean), tb = pb.split(" ").filter(Boolean);
      if (ta.length && tb.length) {
        var setB2 = {};
        tb.forEach(function (t) { setB2[t] = 1; });
        var shared = 0;
        ta.forEach(function (t) { if (setB2[t]) shared++; });
        if (shared && (2 * shared) / (ta.length + tb.length) >= 0.3) return true;
      }
    }
    return false;
  }
  function meaningRejectFn(targetEntry) {
    var T = String(targetEntry && targetEntry.h || "");
    var correct = String(targetEntry && targetEntry.m || "");
    return function (entry) {
      if (!entry) return false;
      if (T && String(entry.h || "") === T) return true; /* entry khác cùng chữ Hán: nghĩa của cách đọc khác */
      if (semShareE(entry, targetEntry) >= 2) return true; /* cùng trường nghĩa sâu (提防/小心: gloss khác chữ nhưng nghĩa chồng) */
      var srM = synRankE(targetEntry);
      if (srM && entry.entry_id && srM[String(entry.entry_id)] != null) return true; /* đồng nghĩa xếp hạng của đích: gloss của nó cũng là nghĩa đúng (羞耻/耻辱) */
      var shareChM = String(entry.h || "").split("").some(function (ch) { return T.indexOf(ch) >= 0; });
      if (shareChM && semShareE(entry, targetEntry) >= 1) return true; /* chung chữ Hán + gần trường nghĩa: gloss chồng nghĩa */
      return glossOverlapM(correct, String(entry.m || ""));
    };
  }
  var POLYPHONE_E = { "教": ["jiāo", "jiào"], "行": ["xíng", "háng"], "长": ["cháng", "zhǎng"], "乐": ["lè", "yuè"], "重": ["zhòng", "chóng"], "还": ["hái", "huán"], "都": ["dōu", "dū"], "得": ["dé", "děi", "de"], "着": ["zhe", "zháo", "zhuó"], "了": ["le", "liǎo"], "为": ["wéi", "wèi"], "发": ["fā", "fà"], "干": ["gān", "gàn"], "看": ["kàn", "kān"], "空": ["kōng", "kòng"], "少": ["shǎo", "shào"], "觉": ["jué", "jiào"], "参": ["cān", "shēn"], "差": ["chā", "chà", "chāi"], "处": ["chǔ", "chù"], "弹": ["dàn", "tán"], "调": ["diào", "tiáo"], "度": ["dù", "duó"], "冠": ["guān", "guàn"], "号": ["hào", "háo"], "和": ["hé", "hè", "huó", "huò"], "喝": ["hē", "hè"], "横": ["héng", "hèng"], "划": ["huà", "huá"], "假": ["jiǎ", "jià"], "间": ["jiān", "jiàn"], "将": ["jiāng", "jiàng"], "角": ["jiǎo", "jué"], "结": ["jié", "jiē"], "解": ["jiě", "jiè", "xiè"], "尽": ["jǐn", "jìn"], "卷": ["juǎn", "juàn"], "卡": ["kǎ", "qiǎ"], "壳": ["ké", "qiào"], "量": ["liàng", "liáng"], "露": ["lù", "lòu"], "绿": ["lǜ", "lù"], "论": ["lùn", "lún"], "落": ["luò", "là"], "脉": ["mài", "mò"], "埋": ["mái", "mán"], "秘": ["mì", "bì"], "模": ["mó", "mú"], "磨": ["mó", "mò"], "难": ["nán", "nàn"], "宁": ["níng", "nìng"], "弄": ["nòng", "lòng"], "喷": ["pēn", "pèn"], "漂": ["piāo", "piào"], "铺": ["pū", "pù"], "强": ["qiáng", "qiǎng", "jiàng"], "曲": ["qū", "qǔ"], "圈": ["quān", "juàn"], "散": ["sàn", "sǎn"], "丧": ["sāng", "sàng"], "扫": ["sǎo", "sào"], "塞": ["sāi", "sài", "sè"], "色": ["sè", "shǎi"], "厦": ["shà", "xià"], "扇": ["shān", "shàn"], "折": ["zhé", "shé", "zhē"], "舍": ["shě", "shè"], "盛": ["shèng", "chéng"], "识": ["shí", "zhì"], "似": ["sì", "shì"], "熟": ["shú", "shóu"], "说": ["shuō", "shuì"], "宿": ["sù", "xiǔ"], "踏": ["tà", "tā"], "拓": ["tuò", "tà"], "挑": ["tiāo", "tiǎo"], "帖": ["tiē", "tiě", "tiè"], "吐": ["tǔ", "tù"], "瓦": ["wǎ", "wà"], "吓": ["xià", "hè"], "纤": ["xiān", "qiàn"], "鲜": ["xiān", "xiǎn"], "相": ["xiāng", "xiàng"], "削": ["xiāo", "xuē"], "兴": ["xīng", "xìng"], "旋": ["xuán", "xuàn"], "血": ["xuè", "xiě"], "咽": ["yān", "yàn", "yè"], "钥": ["yào", "yuè"], "叶": ["yè", "xié"], "应": ["yīng", "yìng"], "载": ["zài", "zǎi"], "脏": ["zāng", "zàng"], "扎": ["zhā", "zhá", "zā"], "择": ["zé", "zhái"], "占": ["zhān", "zhàn"], "朝": ["zhāo", "cháo"], "挣": ["zhēng", "zhèng"], "种": ["zhǒng", "zhòng"], "轴": ["zhóu", "zhòu"], "转": ["zhuǎn", "zhuàn"], "钻": ["zuān", "zuàn"], "曾": ["céng", "zēng"], "叉": ["chā", "chǎ", "chà"], "查": ["chá", "zhā"], "拆": ["chāi", "cā"], "禅": ["chán", "shàn"], "场": ["chǎng", "cháng"], "称": ["chēng", "chèn"], "乘": ["chéng", "shèng"], "匙": ["chí", "shi"], "冲": ["chōng", "chòng"], "仇": ["chóu", "qiú"], "畜": ["chù", "xù"], "传": ["chuán", "zhuàn"], "刺": ["cì", "cī"], "答": ["dá", "dā"], "打": ["dǎ", "dá"], "大": ["dà", "dài"], "担": ["dān", "dàn"], "当": ["dāng", "dàng"], "倒": ["dǎo", "dào"], "的": ["de", "dí", "dì"], "地": ["dì", "de"], "钉": ["dīng", "dìng"], "斗": ["dòu", "dǒu"], "读": ["dú", "dòu"], "恶": ["è", "wù"], "佛": ["fó", "fú"], "劲": ["jìn", "jìng"], "咳": ["ké", "hāi"], "勒": ["lè", "lēi"], "隆": ["lóng", "lōng"], "排": ["pái", "pǎi"], "迫": ["pò", "pǎi"], "刷": ["shuā", "shuà"], "徵": ["zhēng", "zhǐ"], "创": ["chuàng", "chuāng"], "绰": ["chuò", "chāo"], "撮": ["cuō", "zuǒ"], "逮": ["dǎi", "dài"], "毒": ["dú", "dài"], "吨": ["dūn", "dùn"], "喘": ["chuǎn", "chuàn"] };
  function pinyinRejectFn(targetEntry) {
    var T = String(targetEntry && targetEntry.h || "");
    var readings = {};
    (byHanziE()[T] || []).forEach(function (e) { readings[normPy(String(e.p || ""))] = 1; });
    (POLYPHONE_E[T] || []).forEach(function (p) { readings[normPy(p)] = 1; });
    return function (entry) {
      if (!entry) return false;
      if (T && String(entry.h || "") === T) return true; /* cách đọc khác của cùng chữ Hán */
      return !!readings[normPy(String(entry.p || ""))]; /* pinyin nhiễu là cách đọc thật của chữ đích (教 jiāo/jiào) */
    };
  }
  function normSpeakPy(s) {
    return normPy(s).replace(/[^a-z0-9ā-ſ\u01d6-\u01dcü]/g, "");
  }
  function listenSentenceRejectFn(targetEntry) {
    var target = normSpeakPy(targetEntry && targetEntry.examplePinyin || "");
    var targetText = String(targetEntry && targetEntry.example || "");
    return function (entry) {
      if (!entry) return false;
      if (target && normSpeakPy(entry.examplePinyin || "") === target) return true;
      /* VÁ 2026-11-24: loại cả câu ví dụ gần như trùng nguyên văn
         với câu đích (corpus có các cặp câu tối thiểu chỉ khác một
         từ) — qua CỔNG ĐỘ GIỐNG SIM_MAX như phần Đọc. */
      if (targetText && optSimilarity(entry.example || "", targetText) > SIM_MAX) return true;
      return false;
    };
  }
  function listenMeaningRejectFn(correctMeaning) {
    var correct = String(correctMeaning || "");
    return function (entry) {
      if (!entry) return false;
      return glossOverlapM(correct, String(entry.exampleMeaning || "")) || brokenViE(entry.exampleMeaning); /* nghĩa ví dụ hỏng tiếng Việt không làm nhiễu */
    };
  }
  var SYMMETRIC_VERB_E = { "兼容":1, "相同":1, "一样":1, "差不多":1, "相等":1, "结婚":1, "见面":1, "吵架":1, "打架":1, "合作":1, "商量":1, "讨论":1, "交往":1, "来往":1, "相处":1, "冲突":1, "矛盾":1 };
  var TIME_CHUNK_RE = /今天|明天|昨天|前天|后天|现在|早上|上午|中午|下午|晚上|夜里|周末|星期|每天|每年|今年|明年|去年|刚才|以后|以前|后来|这些年|这几年|近年来|近几年|这段时间|那段时间|多年以来|这几天|那几天|一年四季|一年到头|整天|整年|天天|年年|日日|时时|刻刻|早晚|迟早/;
  var ORDER_MOVABLE_E = { "今后": 1, "将来": 1, "以后": 1, "后来": 1, "现在": 1, "经常": 1, "总是": 1, "常常": 1, "已经": 1, "马上": 1, "立刻": 1, "昨天": 1, "明天": 1, "今天": 1, "原来": 1, "本来": 1, "其实": 1, "当然": 1, "忽然": 1, "突然": 1, "不小心": 1, "小心": 1, "慢慢": 1, "悄悄": 1, "偷偷": 1, "渐渐": 1, "逐渐": 1, "赶快": 1, "赶紧": 1, "连忙": 1, "确实": 1, "的确": 1, "实在": 1, "真的": 1, "简直": 1, "根本": 1, "反正": 1, "毕竟": 1, "很快": 1, "最终": 1, "终于": 1, "总算": 1, "到底": 1, "究竟": 1, "最后": 1 };
  function orderRisky(chunks, sentence) {
    if (sentence && /[，；]/.test(sentence)) return true; /* hai mệnh đề: hoán vị hai vế vẫn đúng */
    /* góc nhìn gộp mảnh cho các chốt kiểm tra: mảnh một chữ (下/达,
       警/察) lọt qua mọi chốt dựa trên từ loại — gộp hai mảnh kề
       nhau nếu ghép lại là từ trong ngân hàng (chỉ để kiểm tra,
       không đổi mảnh của câu hỏi) */
    (function () {
      var merged = [], list = (chunks || []).slice();
      for (var mi = 0; mi < list.length; mi++) {
        if (mi + 1 < list.length && (byHanziE()[list[mi] + list[mi + 1]] || []).length) { merged.push(list[mi] + list[mi + 1]); mi++; }
        else merged.push(list[mi]);
      }
      chunks = merged;
    })();
    /* cụm N的N2 + động từ ngoại động + 了: đưa động từ lên đầu
       (bỏ chủ ngữ) vẫn thành câu đúng (海啸的警报解除了 /
       解除了海啸的警报) */
    (function () {
      var cs = chunks || [];
      var deI = cs.indexOf("的");
      if (deI <= 0 || deI + 1 >= cs.length) return;
      var afterDeE = (byHanziE()[cs[deI + 1]] || [])[0];
      if (!afterDeE || !coarseClassE(afterDeE).noun) return;
      for (var vi = deI + 2; vi < cs.length; vi++) {
        var ve = (byHanziE()[cs[vi]] || [])[0];
        if (ve && coarseClassE(ve).verb && (cs[vi + 1] === "了" || cs[vi + 1] === "过")) { chunks._deFrontRisky = 1; return; }
      }
    })();
    if (chunks && chunks._deFrontRisky) return true;
    var hasTime = false, hasPlace = false, hasPron = false, hasHe = false, hasConcessive = false, hasMovable = false;
    if ((chunks || []).indexOf("因为") >= 0) return true; /* vế 因为 đưa lên đầu câu vẫn đúng: hai thứ tự */
    (chunks || []).forEach(function (c) {
      if (TIME_CHUNK_RE.test(c)) hasTime = true;
      if (c.indexOf("在") === 0 && c.length >= 3) hasPlace = true;
      if (PRONOUN_SET[c]) hasPron = true;
      if (c === "和") hasHe = true;
      if (/不论|无论|不管/.test(c)) hasConcessive = true;
      if (ORDER_MOVABLE_E[c]) hasMovable = true;
    });
    if (hasHe) return true; /* "A和B": hoán vị A/B vẫn đúng */
    if (hasConcessive) return true; /* mệnh đề nhượng bộ di chuyển được */
    var hasQu = (chunks || []).indexOf("去") >= 0;
    var hasTransport = (chunks || []).some(function (c) { return /^(乘|坐|骑|开车|坐车)/.test(c); });
    if (hasQu && hasTransport) return true; /* 去X乘Y / 乘Y去X đều đúng */
    if ((chunks || []).some(function (c) { return /^(要是|如果|假如|假如说)$/.test(c); })) return true; /* chủ ngữ di chuyển trong câu điều kiện */
    if ((chunks || []).some(function (c) { return /^(心里|心中)$/.test(c); })) return true; /* trạng ngữ tâm lý di chuyển được */
    if ((chunks || []).some(function (c) { return /^(这次|那次)/.test(c); })) return true; /* cụm thời gian làm chủ đề di chuyển được */
    var hasDemo = (chunks || []).some(function (c) { return /^(这个|那个|这|那)$/.test(c); });
    function chunkHasVerb(c) {
      var e0 = (byHanziE()[c] || [])[0];
      if (e0 && coarseClassE(e0).verb) return true;
      for (var ci2 = 0; ci2 + 2 <= c.length; ci2++) { var e2 = (byHanziE()[c.substr(ci2, 2)] || [])[0]; if (e2 && coarseClassE(e2).verb) return true; }
      return false;
    }
    var hasVerbChunk = (chunks || []).some(chunkHasVerb);
    var baI79 = (chunks || []).indexOf("把");
    if (baI79 > 0 && baI79 + 2 < (chunks || []).length) {
      var baS79 = chunks[baI79 - 1], baO79 = chunks[baI79 + 1];
      var baSE79 = (byHanziE()[baS79] || [])[0], baOE79 = (byHanziE()[baO79] || [])[0];
      if (baSE79 && baOE79 && coarseClassE(baSE79).noun && (coarseClassE(baOE79).noun || coarseClassE(baOE79).unknown) && !PRONOUN_SET[baS79] && (personLikeE(baS79) || /[人者员师生家长官警兵友亲孩妈爸哥姐弟妹爷奶叔姨夫妻子女男童犯贼偷盗察医工农商客主]$/.test(baS79) || (byHanziE()[baS79 + baO79] || []).length || /^(地球|学校|公司|国家|城市|社会|世界|自然|家庭|政府|企业|市场|行业|历史|文化|生活|工作|学习|中国|时间|问题|活动|计划|项目)$/.test(baS79))) return true; /* mảnh chủ ngữ trượt làm định ngữ của tân ngữ: 把医生资料整理好了 */
    }
    var baFusedI87 = (chunks || []).findIndex(function (c) { return c.length >= 2 && c.charAt(0) === "把"; });
    if (baFusedI87 > 0) {
      var baFS87 = chunks[baFusedI87 - 1], baFO87 = chunks[baFusedI87].substr(1);
      var baFSE87 = (byHanziE()[baFS87] || [])[0], baFOE87 = (byHanziE()[baFO87] || [])[0];
      if (baFSE87 && baFOE87 && coarseClassE(baFSE87).noun && (coarseClassE(baFOE87).noun || coarseClassE(baFOE87).unknown) && !PRONOUN_SET[baFS87] && (byHanziE()[baFS87 + baFO87] || []).length) return true; /* cụm 把O gộp không tách được khi hoán vị mảnh nên chủ ngữ không trượt thành định ngữ (把奶奶桌子 không dựng được từ mảnh gộp; bản không gộp đã có chốt baI79 ở trên) — chỉ loại khi S+O là từ ghép có trong ngân hàng */
    }
    if (hasDemo && hasVerbChunk) return true; /* tân ngữ có thể đưa lên đầu làm chủ đề */
    if ((chunks || []).some(function (c) { return /^(要|让|请|叫|使|派)$/.test(c); }) && (hasPron || (chunks || []).some(function (c) { return personLikeE(c); })) && hasVerbChunk) return true; /* kiêm ngữ: 要我们把传统发扬光大 (chủ ngữ trượt thành tân ngữ của 要) */
    var hasModal = (chunks || []).some(function (c) { return /^(要|应该|必须|得)$/.test(c); });
    var nounChunks = (chunks || []).filter(function (c) { var e = (byHanziE()[c] || [])[0]; return e && coarseClassE(e).noun; }).length;
    if (hasModal && nounChunks >= 2) return true; /* câu chủ đề - bình luận hoán vị được */
    /* 的 giữa hai danh từ bỏ được (中文的水平/中文水平 đều đúng) */
    var deIdx = (chunks || []).indexOf("的");
    if (deIdx > 0) {
      var prevEntry = (byHanziE()[chunks[deIdx - 1]] || [])[0];
      var prevCls = prevEntry ? coarseClassE(prevEntry) : {};
      if (prevCls.noun || prevCls.pron || chunkNominal(chunks[deIdx - 1])) return true; /* 大家的意见: đại từ sở hữu hoán vị với chủ ngữ được */
    }
    if ((hasTime || hasMovable) && (chunks || []).length >= 4) return true; /* trạng ngữ thời gian di chuyển đầu/giữa câu */
    if ((chunks || []).some(function (c) { return /^(因|由于)/.test(c); })) return true; /* cụm nguyên nhân 因X đặt đầu/giữa câu đều đúng */
    if ((chunks || []).some(function (c) { return /^(虽然|尽管|即使|哪怕)/.test(c); })) return true; /* 虽然 đứng trước/sau chủ ngữ đều đúng */
    if ((chunks || []).some(function (c) { return c === "对" || (c.indexOf("对") === 0 && c.length >= 2); })) return true; /* cụm 对X là trạng ngữ di chuyển được */
    if ((chunks || []).some(function (c) { return c === "在" || (c.indexOf("在") === 0 && c.length >= 2); })) return true; /* cụm 在X (nơi chốn/phạm vi) đưa lên đầu câu đều đúng */
    if ((chunks || []).some(function (c) { return c === "连同"; })) return true; /* 连同 nối hai tân ngữ đối xứng */
    if ((chunks || []).some(function (c) { return /^一[脚拳巴掌口眼把]/.test(c); })) return true; /* cụm cách thức 一脚/一拳 di chuyển quanh tân ngữ 把 được */
    if ((chunks || []).some(function (c) { return /^(许多|很多|不少|一些|好多|大量|众多)$/.test(c); })) return true; /* lượng từ đặt sau động từ được (倒闭了许多) */
    /* cụm trạng ngữ 地 (辛苦地/地 độc lập) di chuyển quanh tân ngữ 把
       và quanh động từ được */
    if ((chunks || []).some(function (c) { return c === "地" || (c.length >= 2 && /地$/.test(c)); })) return true;
    /* 一脚 bị tách thành 一 + 脚: cụm cách thức vẫn trượt quanh 把 được */
    for (var yj = 0; yj + 1 < (chunks || []).length; yj++) {
      if (chunks[yj] === "一" && /^(脚|拳|巴掌|口|眼|把)$/.test(chunks[yj + 1])) return true;
    }
    /* 的 + hai cụm tính từ: 的 gắn lại sang danh từ kia vẫn đúng
       (旧自行车...电动的 / 旧的...电动自行车) */
    if ((chunks || []).indexOf("的") >= 0) {
      var adjChunkCount = (chunks || []).filter(function (c) {
        var e = (byHanziE()[c] || [])[0];
        if (e && coarseClassE(e).adj) return true;
        for (var ai2 = 0; ai2 + 2 <= c.length; ai2++) { var e2 = (byHanziE()[c.substr(ai2, 2)] || [])[0]; if (e2 && coarseClassE(e2).adj) return true; }
        return false;
      }).length;
      if (adjChunkCount >= 2) return true;
    }
    /* 了 di chuyển giữa vị trí sau động từ/bổ ngữ và cuối câu khi
       sau động từ còn cụm danh từ (刷成了蓝色/刷成蓝色了) hoặc có
       bổ ngữ phương hướng (藏起来了/藏了起来) */
    var hasLe = (chunks || []).some(function (c) { return c === "了" || /了$/.test(c); });
    if (hasLe) {
      if ((chunks || []).some(function (c) { return /^(起来|出来|下去|上来|下来|过来|过去|回来|回去|进来|出去|开来)$/.test(c); })) return true;
      var viLe = -1;
      (chunks || []).forEach(function (c, i) { if (viLe < 0 && chunkHasVerb(c)) viLe = i; });
      if (viLe >= 0 && (chunks || []).slice(viLe + 1).some(function (c) { return chunkNominal(c); })) return true;
    }
    /* tính từ + 的 đặt trước/sau cụm lượng từ đều đúng (一名优秀的学生/优秀的一名学生) */
    var hasDeAdj = (chunks || []).some(function (c) { return c.length >= 2 && c.charAt(c.length - 1) === "的"; });
    var hasMeasure = (chunks || []).some(function (c) { return /^[一二两三四五六七八九十几每]/.test(c); });
    if (hasDeAdj && hasMeasure) return true;
    if ((chunks || []).some(function (c) { return /^(努力|认真|刻苦|用功|勤奋)$/.test(c); }) && hasVerbChunk) return true; /* 努力学习/学习努力 đều chuẩn */
    if ((chunks || []).some(function (c) { return SYMMETRIC_VERB_E[c]; })) return true; /* động từ đối xứng: hoán chủ/tân vẫn đúng */
    /* 有 + lượng từ: tân ngữ vẫn đưa lên đầu được (钱他有很多) */
    if ((chunks || []).indexOf("有") >= 0 && (chunks || []).some(function (c) { return /许多|很多|不少|一些|好多/.test(c); })) return true;
    /* 有 + tân ngữ xác định/sở hữu (自己的特点每个个体都有) */
    var youIdx = (chunks || []).indexOf("有");
    if (youIdx >= 0 && (chunks || []).slice(youIdx + 1).some(function (c) { return c.indexOf("的") >= 0 || c.indexOf("自己") >= 0 || /^(这|那)/.test(c); })) return true;
    /* câu 是 đảo ngược được khi chủ ngữ là danh từ thường và vị
       ngữ là cụm danh từ xác định (家人是后盾 <-> 后盾是家人) */
    var shiIdx = (chunks || []).indexOf("是");
    if (shiIdx > 0) {
      var subjChunk = chunks[shiIdx - 1];
      var predNoun = (chunks || []).slice(shiIdx + 1).some(function (c) { var e = (byHanziE()[c] || [])[0]; return (e && coarseClassE(e).noun) || c.indexOf("的") >= 0; });
      if (predNoun && !/^(这|那|他|她|我|你|它)/.test(subjChunk)) return true;
    }
    /* câu nguồn đã là cấu trúc chủ đề - bình luận (cụm danh từ
       chứa 的 đứng đầu + đại từ): thứ tự SVO chuẩn cũng đúng */
    if ((chunks || []).length >= 3 && chunks[0].indexOf("的") >= 0 && PRONOUN_SET[chunks[1]]) return true;
    if (hasVerbChunk && (chunks || []).some(function (c) { return /的时候|之时|之后|之前/.test(c); })) return true; /* mệnh đề thời gian di chuyển được */
    /* Câu 是 đảo ngược/liệt kê được (一个隐忧是人口老化): loại hết */
    if ((chunks || []).some(function (c) { return c.indexOf("是") >= 0 && !/^(但是|可是|还是|就是|总是|要是|是不是|不是|只是|都是|也是|真是)$/.test(c); })) return true;
    if ((chunks || []).some(function (c) { return c.indexOf("作为") === 0; })) return true; /* cụm 作为X di chuyển được */
    function chunkNominal(c) {
      if (PRONOUN_SET[c] || /^(这|那)/.test(c) || (c.length >= 2 && c.charAt(c.length - 1) === "的")) return true;
      for (var ni2 = 0; ni2 + 2 <= c.length; ni2++) { var ne = (byHanziE()[c.substr(ni2, 2)] || [])[0]; if (ne && coarseClassE(ne).noun) return true; }
      var ne0 = (byHanziE()[c] || [])[0];
      return !!(ne0 && coarseClassE(ne0).noun);
    }
    /* cụm X的 + danh từ: danh từ hóa đảo được (剩下的茶叶/茶叶剩下的) */
    var deNounAdj = (chunks || []).some(function (c, i) { return c.length >= 2 && c.charAt(c.length - 1) === "的" && i + 1 < chunks.length && chunkNominal(chunks[i + 1]); });
    if (deNounAdj) return true;
    /* 把握/把手 là từ trong ngân hàng bắt đầu bằng 把 — không phải cấu
       trúc 把; chỉ cụm 把/被 độc lập hoặc cụm ghép 把+tân ngữ (không
       phải từ ngân hàng) mới tính */
    function isBaBeiChunk(c) { return c === "把" || c === "被" || (/^(把|被)/.test(c) && !(byHanziE()[c] || []).length); }
    var hasBaBei = (chunks || []).some(isBaBeiChunk);
    /* hai cụm danh từ kề nhau: hợp từ đảo ngược được (会议录像/录像会议) */
    for (var ani = 0; ani + 1 < (chunks || []).length; ani++) {
      if (chunkNominal(chunks[ani]) && chunkNominal(chunks[ani + 1]) && !isBaBeiChunk(chunks[ani]) && !isBaBeiChunk(chunks[ani + 1])) return true; /* cụm 把+tân ngữ gộp không tính là hai danh từ kề */
    }
    if (hasBaBei) {
      var baIdx = -1;
      (chunks || []).forEach(function (c, i) { if (baIdx < 0 && isBaBeiChunk(c)) baIdx = i; });
      /* động từ mệnh đề trước 把 (需要/希望/打算...): chủ ngữ của nó
         gán lại được (工作需要我们把.../我们需要把...工作) */
      if (baIdx > 0 && (chunks || []).slice(0, baIdx).some(function (c) { return /^(需要|要求|希望|打算|准备|开始|继续|决定|建议|同意|拒绝|认为|觉得|知道|听说|答应|命令|让|请|叫)$/.test(c); })) return true;
      /* tân ngữ 把 chứa 的 ở bất kỳ đâu trong vùng tân ngữ (kể cả
         mảnh 的话): người sở hữu hoán vị với chủ ngữ được
         (老师把大家的意见/大家把老师的意见; 我把老师的话/老师把我的话) */
      if (baIdx >= 0) {
        var objEnd = (chunks || []).length;
        for (var oi = baIdx + 1; oi < (chunks || []).length; oi++) { if (chunkHasVerb(chunks[oi])) { objEnd = oi; break; } }
        if ((chunks || []).slice(baIdx + 1, objEnd).some(function (c) { return c.indexOf("的") >= 0; })) return true;
      }
      /* hoán vị vai chủ/tân: chủ ngữ danh từ + tân ngữ danh từ +
         động từ dùng được với chủ ngữ vô tri (机器可以把石头粉碎 /
         石头可以把机器粉碎); và cặp người-người với động từ đảo vai
         được (照顾/帮助/打...) */
      function personChunk(c) {
        if (PRONOUN_SET[c]) return true;
        if (/[人者员师生家长官警兵友亲孩妈爸哥姐弟妹爷奶叔姨夫妻子女男童犯贼偷盗察医工农商客主]$/.test(c)) return true;
        if (/儿$/.test(c) && /[偷贼孩童人]$/.test(c.slice(0, -1))) return true; /* 小偷儿/男孩儿 */
        var e = (byHanziE()[c] || [])[0];
        if (!e) return false;
        var glossToks = String(e.m || "").toLowerCase().split(/[^a-zà-ỹ]+/);
        var PERSON_GLOSS = { "người": 1, "kẻ": 1, "thằng": 1, "cậu": 1, "ông": 1, "bà": 1, "thầy": 1, "cô": 1, "cha": 1, "mẹ": 1, "bố": 1, "anh": 1, "chị": 1, "em": 1, "bạn": 1, "con": 1, "cháu": 1, "trẻ": 1 };
        return glossToks.some(function (t) { return PERSON_GLOSS[t]; });
      }
      var subjChunks = baIdx > 0 ? (chunks || []).slice(0, baIdx) : [];
      var subjNominal = subjChunks.some(function (c) { return chunkNominal(c) && !PRONOUN_SET[c]; });
      var subjPerson = subjChunks.some(personChunk);
      var objChunk = baIdx >= 0 && baIdx + 1 < (chunks || []).length ? chunks[baIdx + 1] : "";
      var verbChunkBa = "";
      for (var vbi = baIdx + 1; vbi < (chunks || []).length; vbi++) { if (chunkHasVerb(chunks[vbi])) { verbChunkBa = chunks[vbi]; break; } }
      var INANIMATE_OK_VERB = { "粉碎": 1, "摧毁": 1, "破坏": 1, "改变": 1, "影响": 1, "引起": 1, "造成": 1, "导致": 1, "产生": 1, "形成": 1, "包含": 1, "包括": 1, "代替": 1, "取代": 1, "超过": 1, "达到": 1, "构成": 1, "组成": 1, "证明": 1, "说明": 1, "显示": 1, "表明": 1, "反映": 1, "体现": 1, "代表": 1, "象征": 1, "促进": 1, "推动": 1, "阻碍": 1, "限制": 1, "决定": 1, "解决": 1, "处理": 1, "克服": 1 };
      var REVERSIBLE_PERSON_VERB = { "打": 1, "骂": 1, "批评": 1, "表扬": 1, "抓": 1, "抓住": 1, "逮捕": 1, "杀": 1, "救": 1, "骗": 1, "欺负": 1, "感谢": 1, "原谅": 1, "邀请": 1, "认识": 1, "拜访": 1, "看望": 1, "接待": 1, "采访": 1, "审问": 1, "治疗": 1, "检查": 1, "帮助": 1, "照顾": 1, "送": 1, "送走": 1, "接": 1, "接走": 1, "带": 1, "带走": 1, "陪": 1, "请": 1, "叫": 1, "喊": 1 };
      if (subjNominal && chunkNominal(objChunk) && INANIMATE_OK_VERB[verbChunkBa]) return true;
      if (subjPerson && personChunk(objChunk) && REVERSIBLE_PERSON_VERB[verbChunkBa]) return true;
      /* 被 + tác nhân rõ ràng + chủ ngữ là người: hoán vị vai vẫn
         đúng (警察被小偷儿抓住/小偷儿被警察抓住) */
      var beiIdx2 = -1;
      (chunks || []).forEach(function (c, i) { if (beiIdx2 < 0 && (c === "被" || (c.indexOf("被") === 0 && !(byHanziE()[c] || []).length))) beiIdx2 = i; });
      if (beiIdx2 > 0) {
        var agentChunk = beiIdx2 + 1 < (chunks || []).length ? chunks[beiIdx2 + 1] : "";
        var beiSubjPerson = (chunks || []).slice(0, beiIdx2).some(personChunk);
        /* tác nhân = mảnh sau 被 không phải động từ/tiểu từ (không
           đòi có trong ngân hàng: 直升机 không có mục riêng) */
        var agentPresent = !!agentChunk && !chunkHasVerb(agentChunk) && !/^(了|着|过|吗|呢|吧|啊|呀)$/.test(agentChunk);
        if (beiSubjPerson && agentPresent) return true;
        /* tác nhân người + chủ ngữ vật: ghép sở hữu trần được
           (经理鞋被洗干净了 = giày của quản lý bị giặt; 工人玻璃 cũng
           vậy) — mọi vật đều ghép được ở mức nào đó, không ngoại lệ */
        var beiSubjChunks = (chunks || []).slice(0, beiIdx2);
        var beiSubjNominal = beiSubjChunks.some(function (c) { return chunkNominal(c) || (!chunkHasVerb(c) && c.length >= 2); });
        if ((personChunk(agentChunk) || PRONOUN_SET[agentChunk]) && beiSubjNominal) return true;
        /* động từ cứu/vận chuyển: phương tiện làm người cứu cũng hợp
           lý (直升机被他们解救 / 他们被直升机解救) */
        var beiVerbChunk = "";
        for (var bvi = beiIdx2 + 1; bvi < (chunks || []).length; bvi++) { if (chunkHasVerb(chunks[bvi])) { beiVerbChunk = chunks[bvi]; break; } }
        if (agentPresent && /^(救|解救|营救|抢救|救出|送|带|接|运|载|送走|接走|带走)$/.test(beiVerbChunk)) return true;
      }
      /* bổ ngữ 成 + danh từ: hai danh từ hai phía hoán vị vai được
         (把车间改造成车库/把车库改造成车间) */
      var chengIdx = -1;
      (chunks || []).forEach(function (c, i) { if (chengIdx < 0 && (c === "成" || /^(成为|成了|变成|当成|看成|做成|改成|换成|当作|看作)$/.test(c))) chengIdx = i; });
      if (chengIdx >= 0 && (chunks || []).slice(chengIdx + 1).some(chunkNominal)) return true;
      /* 把/被 khóa tân ngữ, nhưng trạng ngữ/cụm giới từ/cụm thời
         gian ở BẤT KỲ đâu trong câu đều di chuyển quanh tân ngữ
         được (最终/上课前/帮经理/用夹子/给我/名单里) */
      var advChunk = (chunks || []).some(function (c) { var e = (byHanziE()[c] || [])[0]; return (e && coarseClassE(e).adv) || ORDER_MOVABLE_E[c]; });
      if (advChunk || hasMovable || hasTime) return true;
      if ((chunks || []).some(function (c) { return /^(帮|用|给|让|跟|向|从|到|为|替|靠|按|照|通过|经过|沿着|顺着)/.test(c); })) return true;
      if ((chunks || []).some(function (c) { return c.length >= 2 && /[里中上下前后时]$/.test(c); })) return true; /* khung nơi chốn/thời gian đưa lên đầu được */
      /* cụm động từ đứng trước 被 (使用兴奋剂，运动员会被...): đưa
         lên đầu làm chủ đề được; động từ tình thái 会/能/要 thì bị khóa */
      var beiIdx = -1;
      (chunks || []).forEach(function (c, i) { if (beiIdx < 0 && (c === "被" || (c.indexOf("被") === 0 && !(byHanziE()[c] || []).length))) beiIdx = i; });
      if (beiIdx > 0 && (chunks || []).slice(0, beiIdx).some(function (c) { return chunkHasVerb(c) && !/^(会|能|要|应该|必须|可以|想|愿意|敢|得)$/.test(c); })) return true;
      return false;
    }
    /* Ngoài 把/被 chỉ giữ câu động từ đứng cuối: sau động từ chỉ
       còn tiểu từ, trước động từ tối đa MỘT cụm danh từ (chủ ngữ;
       hai cụm = chủ đề + chủ ngữ, hoán vị được), và không có
       cụm trạng từ nào (trạng ngữ đưa lên đầu câu được). */
    var vi = -1;
    (chunks || []).forEach(function (c, i) { if (vi < 0 && chunkHasVerb(c)) vi = i; });
    if (vi < 0) return true; /* không nhận diện được động từ: không kiểm chứng được tính duy nhất */
    var postOk = (chunks || []).slice(vi + 1).every(function (c) { return /^(了|着|过|吗|呢|吧|啊|呀)$/.test(c); });
    if (!postOk) return true;
    if ((chunks || []).slice(0, vi).filter(chunkNominal).length >= 2) return true;
    if ((chunks || []).some(function (c) { var e = (byHanziE()[c] || [])[0]; return e && coarseClassE(e).adv; })) return true;
    if (hasTime || hasMovable) return true; /* trạng ngữ thời gian di chuyển quanh chủ ngữ được, kể cả chủ ngữ danh từ */
    return hasPlace && hasPron;
  }

  function genListenMeaning(level, pool, rng) {
    var w = pickOne(pool, rng);
    if (!w) return null; /* VÁ 2026-11-24: hồ trống -> null êm, không ném TypeError */
    if (GLOSS_DENY_E[w.h]) return null; /* exampleMeaning là đáp án khóa: dịch ví dụ sai (厚颜无耻 -> "táo bạo") không được làm khóa */
    if (brokenViE(w.exampleMeaning)) return null; /* exampleMeaning hỏng tiếng Việt không làm đáp án khóa */
    /* Đợt 3 (2026-12-13): bẫy chi tiết — tối đa 2 phương án là bản
       đột biến một chi tiết của chính nghĩa đúng (số/thời gian/đại
       từ/phủ định/địa điểm), phần còn lại là nghĩa câu gần chủ đề
       nhất theo động cơ nhiễu v2. Bắt 1-2 từ khóa không còn đủ. */
    var wrongs = [], seenW = {};
    seenW[normOpt(w.exampleMeaning)] = 1;
    for (var mi = 0; mi < 4 && wrongs.length < 2; mi++) {
      var mut = mutateViMeaningE(String(w.exampleMeaning), rng);
      if (mut && !seenW[normOpt(mut)]) { seenW[normOpt(mut)] = 1; wrongs.push(mut); }
    }
    var ranked = distractors(pool, function (x) { return x.exampleMeaning; }, normOpt, w.exampleMeaning, 6, rng, null, listenMeaningRejectFn(w.exampleMeaning),
      { target: w, field: "exM", listen: true, level: level, poolKind: "ex", rejectKey: "listenMeaning" });
    /* nhiễu lấp đầy (không phải đột biến) mà gần trùng nghĩa đúng
       (mười đồng / mười tệ đều dịch đúng 十块钱) — loại; đột biến một
       chi tiết ở trên được miễn vì chi tiết khác nhau nghe được */
    ranked = ranked.filter(function (r) { return textDiceE(r, w.exampleMeaning) < 0.35; });
    for (var ri = 0; ri < ranked.length && wrongs.length < 3; ri++) {
      if (!seenW[normOpt(ranked[ri])]) { seenW[normOpt(ranked[ri])] = 1; wrongs.push(ranked[ri]); }
    }
    if (wrongs.length < 3) return null;
    return finalize({
      section: "listen", type: "listen-meaning",
      stem: "Nghe câu sau và chọn nghĩa tiếng Việt ĐÚNG của câu.",
      sub: "", passage: null, passageTitle: "",
      speakText: String(w.example),
      explainHead: String(w.example),
      explainBody: String(w.examplePinyin) + "\nNghĩa: " + String(w.exampleMeaning) +
        "\nTừ trọng tâm: " + String(w.h) + " (" + String(w.p) + ") — " + String(w.m) +
        "\nLưu ý: các phương án sai có thể chỉ khác đáp án đúng ở một chi tiết (số, thời gian, chủ thể, phủ định) — nghe kỹ chi tiết nhé!",
      srcKey: "L" + level + "|" + w.h + "|" + w.p
    }, String(w.exampleMeaning), wrongs, rng);
  }
  function genListenSentence(level, pool, rng) {
    var w = pickOne(pool, rng);
    if (!w) return null; /* VÁ 2026-11-24 */
    if (GLOSS_DENY_E[w.h]) return null; /* giải thích hiện exampleMeaning */
    if (brokenViE(w.exampleMeaning)) return null;
    var wrongs = distractors(pool, function (x) { return x.example; }, normOpt, w.example, 3, rng, null, listenSentenceRejectFn(w),
      { target: w, field: "exZh", listen: true, level: level, poolKind: "ex", rejectKey: "listenSentence" });
    if (wrongs.length < 3) return null;
    return finalize({
      section: "listen", type: "listen-sentence",
      stem: "Nghe và chọn đúng câu bạn vừa nghe.",
      sub: "", passage: null, passageTitle: "",
      speakText: String(w.example),
      explainHead: "Câu bạn nghe: " + String(w.example),
      explainBody: String(w.examplePinyin) + "\nNghĩa: " + String(w.exampleMeaning),
      srcKey: "L" + level + "|" + w.h + "|" + w.p
    }, String(w.example), wrongs, rng);
  }
  /* ÁP CHUẨN 2026-11-24 — Nghe TỪ chọn nghĩa: TTS chỉ đọc đúng
     một từ. Nhiễu v2 (2026-12-13): nghĩa gần nghĩa nhất theo bản
     đồ đồng nghĩa + IDF, cùng số chữ Hán, bị loại khi gloss chồng
     lấn với nghĩa đúng HOẶC khi từ nhiễu trùng bất kỳ cách đọc nào
     của chữ đích (kể cả âm phụ): người nghe không thấy chữ Hán nên
     nghĩa của từ đồng âm cũng sẽ "đúng" với âm vừa nghe. */
  function genListenWordMeaning(level, pool, rng) {
    var w = pickOne(pool, rng);
    if (!w) return null; /* VÁ 2026-11-24 */
    if (GLOSS_DENY_E[w.h]) return null;
    var baseReject = meaningRejectFn(w);
    var wrongs = distractors(pool, function (x) { return x.m; }, normOpt, w.m, 3, rng, null, function (entry) {
      if (!entry) return true;
      if (baseReject(entry)) return true;
      return normPy(entry.p) === normPy(w.p); /* đồng âm trọn vẹn với từ đích */
    }, { target: w, field: "m", listen: true, level: level, poolKind: "all", rejectKey: "listenWordMeaning" });
    if (wrongs.length < 3) return null;
    return finalize({
      section: "listen", type: "listen-word-meaning",
      stem: "Nghe TỪ sau và chọn nghĩa tiếng Việt ĐÚNG của từ.",
      sub: "", passage: null, passageTitle: "",
      speakText: String(w.h),
      explainHead: String(w.h) + " · " + String(w.p),
      explainBody: "Nghĩa đúng: " + String(w.m) +
        (hasFullExample(w) ? "\nVí dụ: " + String(w.example) + " (" + String(w.examplePinyin) + ") — " + String(w.exampleMeaning) : ""),
      srcKey: "L" + level + "|wm|" + w.h + "|" + w.p
    }, String(w.m), wrongs, rng);
  }
  /* ÁP CHUẨN 2026-11-24 — Nghe TỪ chọn cách đọc: TTS đọc một từ,
     đáp án là pinyin. Nhiễu v2 (2026-12-13): bẫy âm — cùng âm khác
     thanh điệu, vận mẫu gần (-n/-ng), âm đầu dễ nhầm (zh/z, ch/c,
     sh/s, n/l); vẫn cấm trùng âm trọn vẹn và mọi cách đọc phụ của
     chữ đích, tối đa 1 nhiễu trùng âm đầu với đáp án. */
  function genListenWordPinyin(level, pool, rng) {
    var w = pickOne(pool, rng);
    if (!w) return null; /* VÁ 2026-11-24 */
    if (String(w.h).length === 1 && POLYPHONE_E[String(w.h)]) return null; /* chữ đa âm đọc trơ trọi không ngữ cảnh: TTS đọc âm trích dẫn (得 dé/de) không khớp đáp án děi (v69 #129) */
    if (GLOSS_DENY_E[w.h]) return null; /* giải thích hiện gloss: gloss sai (不慎 "thận trọng" trái nghĩa) không được dạy qua câu pinyin */
    var wrongs = distractors(pool, function (x) { return x.p; }, normPy, w.p, 3, rng, null, pinyinRejectFn(w),
      { target: w, field: "p", listen: true, level: level, poolKind: "all", rejectKey: "pinyin" });
    if (wrongs.length < 3) return null;
    return finalize({
      section: "listen", type: "listen-word-pinyin",
      stem: "Nghe TỪ sau và chọn PINYIN ĐÚNG của từ.",
      sub: "", passage: null, passageTitle: "",
      speakText: String(w.h),
      explainHead: String(w.h) + " · " + String(w.p),
      explainBody: "Pinyin đúng: " + String(w.p) + "\nNghĩa: " + String(w.m),
      srcKey: "L" + level + "|wp|" + w.h + "|" + w.p
    }, String(w.p), wrongs, rng);
  }
  var COMMON_BIGRAMS = { "的是": 1, "了我": 1, "我的": 1, "他的": 1, "她的": 1, "我们": 1, "他们": 1, "她们": 1, "不是": 1, "什么": 1, "一个": 1, "这个": 1, "那个": 1, "的人": 1, "了的": 1, "在的": 1, "和我": 1, "我想": 1, "你想": 1, "是的": 1 };
  function sharesVocab(textA, entryB, gramsA) {
    var a = hanOnly(textA);
    if (!a || !entryB.example) return false;
    if (a.indexOf(String(entryB.h)) >= 0) return true;
    var grams = gramsA;
    if (!grams) {
      grams = {};
      for (var i = 0; i + 1 < a.length; i++) {
        var g = a.substr(i, 2);
        if (!COMMON_BIGRAMS[g]) grams[g] = 1;
      }
    }
    var bGrams = exGramsE(entryB).g;
    for (var bg in bGrams) {
      if (grams[bg] && !COMMON_BIGRAMS[bg]) return true;
    }
    return false;
  }
  function dlgWordsE(w) {
    if (!w._dlgWords) w._dlgWords = wordsInSentenceE(String(w.example || ""), 0);
    return w._dlgWords; /* danh sách từ của ví dụ tính một lần cho mỗi mục kho, dùng lại mọi lượt thử (tránh chậm sinh đề) */
  }
  function genListenDialogue(level, pool, rng) {
    var qs = [], ds = [];
    pool.forEach(function (w) { (isInterrogative(w.example) ? qs : ds).push(w); });
    if (!qs.length || ds.length < 4) return null;
    for (var t = 0; t < 14; t++) {
      var a = pickOne(qs, rng);
      var aGrams = {};
      var aHan = hanOnly(a.example);
      for (var agi = 0; agi + 1 < aHan.length; agi++) {
        var ag = aHan.substr(agi, 2);
        if (!COMMON_BIGRAMS[ag]) aGrams[ag] = 1;
      }
      var aWords = {};
      wordsInSentenceE(String(a.example || ""), 0).forEach(function (w) { var wh = String(w.h || ""); if (wh.length >= 2 && !/^(什么|怎么|怎样|为什么|哪里|哪儿|谁|哪个|哪些|多少|几|吗|呢|吧|啊|呀|请问|请|谢谢|对不起|没关系|可以|应该|需要|喜欢|知道|觉得|认为|希望|打算|准备|计划|决定|开始|结束|继续|已经|正在|马上|立刻|经常|常常|总是|一直|一起|大概|大约|非常|十分|特别|比较|还有|没有|不是|不止|不仅|而且|并且|同时|另外|其实|当然|然后|后来|最后|首先|其次|这时|当时|现在|过去|将来|未来|从前|最近|平时|之前|之后|以后|以前|后来|最后|最初|首先|其次|然后|今天|明天|昨天|上午|中午|下午|晚上|早上|早晨|夜里|白天|我们|你们|他们|她们|大家|人们|学生|老师|朋友|同学|先生|小姐|女士|师傅|老板|医生|护士|警察|司机|工人|农民|商人|作家|记者|演员|歌手|画家|科学家|工程师|律师|法官|校长|经理|主任|部长|局长|市长|省长|主席|总理|总统|国王|女王|王子|公主|皇帝|皇后|太子|太后|皇上|皇太后|皇太子|皇长子|皇次子|皇三子|皇四子|皇五子|皇六子|皇七子|皇八子|皇九子|皇十子|皇十一子|皇十二子|皇十三子|皇十四子|皇十五子|皇十六子|皇十七子|皇十八子|皇十九子|皇二十子|这个|那个|这些|那些|这里|那里|这儿|那儿|这样|那样|这么|那么|意思|含义|意义|最终|不成|不能|不会|不要|不可|不得|不必|不用|不该|不肯|不愿|不想|不爱|不喜欢|不知道|不明白|不懂|不清楚|不确定|不一定|一定|肯定|真的|太|很|更加|越|越来越|越发|越加|越是)$/.test(wh)) aWords[wh] = 1; });
      if (!pool._dlgIndex) {
        var _idx = {};
        ds.forEach(function (w) {
          dlgWordsE(w).forEach(function (bw) {
            var _bh = String(bw.h || "");
            if (_bh.length >= 2) (_idx[_bh] || (_idx[_bh] = [])).push(w);
          });
        });
        pool._dlgIndex = _idx; /* chỉ mục ngược từ->câu đáp: tra ứng viên chung từ thay vì quét toàn kho mỗi lượt thử */
      }
      var _candSet = {};
      Object.keys(aWords).forEach(function (aw) {
        (pool._dlgIndex[aw] || []).forEach(function (w) { _candSet[String(w.entry_id || w.h)] = w; });
      });
      var shared = Object.keys(_candSet).map(function (k) { return _candSet[k]; }).filter(function (w) {
        if (w === a || !sharesVocab(a.example, w, aGrams)) return false;
        var _shSet = {};
        dlgWordsE(w).forEach(function (bw) { var _bh = String(bw.h || ""); if (aWords[_bh]) _shSet[_bh] = 1; });
        var _sh = Object.keys(_shSet);
        return _sh.length >= 2 || _sh.some(function (bh) { return bh.length >= 3; }); /* hai lượt nói phải chung từ nội dung thật và đủ mạnh: đếm theo chữ, không theo mục kho (结果 hai mục vẫn là một từ) */
      });
      if (!shared.length) continue;
      var b = pickOne(shared, rng);
      if (!b || b === a) continue;
      var _aEx = String(a.example || ""), _bEx = String(b.example || "");
      if (/(多少|几|多少钱|价格|价钱|费用|运费|票价|房价|工资|收入|成本|利润|利息|税率|汇率|利率|费率|售价|定价|标价|市价|行价|批发价|零售价|出厂价|进价|成本价)/.test(_aEx) && !/([一二三四五六七八九十百千万亿两]|\d|元|块|钱|免费|便宜|贵|价格|价钱|费用|运费|票价|房价|工资|收入|成本|利润|利息|税率|汇率|利率|费率|售价|定价|标价|市价|行价|批发价|零售价|出厂价|进价|成本价)/.test(_bEx)) continue; /* hỏi giá/số lượng phải đáp số tiền: 问运费答想寄包裹 rời rạc */
      if (/(什么时候|几点|哪天|几月|几号|星期几|多久|多长时间)/.test(_aEx) && !/([一二三四五六七八九十]|\d|点|分|秒|天|周|月|年|星期|礼拜|上午|中午|下午|晚上|早上|早晨|夜里|白天|今天|明天|昨天|前天|后天|今年|明年|去年|前年|后年|现在|过去|将来|未来|从前|当时|那时|这时|同时|最近|平时|之前|之后|以后|以前|后来|最后|最初|时候|时间|小时|分钟)/.test(_bEx)) continue; /* hỏi khi nào phải đáp thời gian */
      if (/(哪里|哪儿|什么地方|哪个地方)/.test(_aEx) && !/(在|去|到|来|回|进|出|地方|地点|位置|方向|路|道路|街道|马路|公路|铁路|桥梁|隧道|车站|机场|码头|港口|学校|医院|商店|饭店|旅馆|公园|广场|市场|超市|银行|邮局|图书馆|博物馆|电影院|剧院|体育馆|游泳馆|健身房|教室|办公室|会议室|宿舍|食堂|厨房|客厅|卧室|书房|卫生间|浴室|阳台|花园|院子|楼下|楼上|门前|门后|窗前|窗后|桌前|桌后|床前|床后|墙前|墙后|树前|树后|花前|花后|草前|草后|山前|山后|河前|河后|湖前|湖后|海前|海后|桥前|桥后|楼前|楼后|房前|房后|屋前|屋后|城前|城后|镇前|镇后|村前|村后|国前|国后|省前|省后|区前|区后|街前|街后|路前|路后)/.test(_bEx)) continue; /* hỏi ở đâu phải đáp nơi chốn */
      if (/(谁|哪位|什么人)/.test(_aEx) && !/(他|她|我|你|老师|学生|朋友|同学|先生|小姐|女士|师傅|老板|医生|护士|警察|司机|工人|农民|商人|作家|记者|演员|歌手|画家|科学家|工程师|律师|法官|校长|经理|主任|爸爸|妈妈|哥哥|姐姐|弟弟|妹妹|爷爷|奶奶|外公|外婆|叔叔|阿姨|伯伯|姑姑|舅舅|姨妈|姑妈|舅妈|婶婶|嫂子|弟妹|姐夫|妹夫|女婿|儿媳|孙子|孙女|外孙|外孙女|侄子|侄女|外甥|外甥女|表哥|表姐|表弟|表妹|堂哥|堂姐|堂弟|堂妹)/.test(_bEx)) continue; /* hỏi ai phải đáp người */
      if (/(为什么|怎么)/.test(_aEx) && !/(因为|由于|所以|因此|于是|为了|就|便|才|只好|不得不|只能)/.test(_bEx)) continue; /* hỏi vì sao phải đáp nguyên nhân */
      if (/(多长时间|多久|多长的时间)/.test(_aEx) && !/([一二三四五六七八九十两半\d]+\s*(分钟|小时|天|周|星期|礼拜|个月|月|年|秒|刻|钟头)|半天|一会儿|一下|不久|很快|马上|立刻|一夜|一天|一宿|一阵|一时|一刻|一瞬间|一转眼|一眨眼|一口气|需要|要花|得花|花了|用了)/.test(_bEx)) continue; /* hỏi thời lượng phải đáp khoảng thời gian: 问多长时间答车来得迟 rời rạc (cổng khi-nào lọt vì 今天 chứa 天) */
      if (/(差别|区别|不同|差异|不一样)/.test(_aEx) && !/(而|但是|但|却|不同|区别|差别|差异|不一样|则|相比|一个|另一个)/.test(_bEx)) continue; /* hỏi khác biệt phải đáp tương phản: 问显微镜和望远镜的差别答看到了鱼卵 rời rạc */
      if (/(你|您)/.test(_aEx) && /^\s*(他|她)/.test(_bEx) && !/(我|你|您)/.test(_bEx)) continue; /* hỏi người thứ hai mà đáp mở đầu người thứ ba vắng 我/你: sai ngôi */
      if (/(何况|难道|岂|莫非|怎能|怎么能|何必|何苦|尚且)/.test(_aEx) && !/(是啊|对|确实|没错|就是|可不是|当然|真的|嗯|说得对|有道理|谁说不是|可不是嘛)/.test(_bEx)) continue; /* câu hỏi tu từ phải đáp đồng tình: 何况是孩子呢答仿大人的样子 rời rạc */
      if (/(我们|咱们|你|您)/.test(_aEx) && /(他|她)/.test(_bEx) && !/(我|我们|咱们|你|您)/.test(_bEx) && /(了|过|前|后|当时|那时|后来|昨天|前天|去年|前年|从前|刚才|刚刚|已经|曾经|一下|一次|一遍|一回|一趟|一场|一顿|一觉|一夜|一天|一宿|一阵|一时|一刻|一瞬|一刹那|一瞬间|一转眼|一眨眼|一呼吸|一口气)/.test(_bEx)) continue; /* hỏi chúng ta/bạn mà đáp kể ngôi thứ ba quá khứ: sai ngôi (我们合计一下答他算计了费用) */
      if (!isInterrogative(_aEx) && !isInterrogative(_bEx) && !/(是啊|对|确实|没错|就是|可不是|当然|真的|嗯|说得对|有道理|谁说不是|可不是嘛|我觉得|我认为|我也|我希望|我相信|我同意|我反对|我支持)/.test(_bEx)) continue; /* lượt 1 trần thuật mà lượt 2 không đồng tình/hỏi tiếp/lập trường: hai câu kể rời rạc (无论...动摇答老师勉励我们; 孪生姐妹答双胞胎 đồng nghĩa) */
      var _aNames = wordsInSentenceE(_aEx, 0).filter(function (w) { return personLikeE(w); });
      if (_aNames.length && !_aNames.some(function (n) { return _bEx.indexOf(String(n.h || "")) >= 0; }) && !/(他|她)/.test(_bEx)) continue; /* hỏi về một người cụ thể thì đáp phải nhắc người đó: 问汤姆答地方风味 rời rạc */
      if (GLOSS_DENY_E[a.h] || GLOSS_DENY_E[b.h]) continue; /* exampleMeaning của b là đáp án khóa, của a nằm trong giải thích/nhiễu */
      if (brokenViE(a.exampleMeaning) || brokenViE(b.exampleMeaning)) continue;
      if (/俊男美女/.test(String(b.example))) continue; /* gloss ví dụ trong kho thiếu 美女 (俊男美女 dịch thành toàn người đẹp trai): đáp án đúng tự nó sai */
      /* Đợt 3 (2026-12-13): nhiễu hội thoại gồm bẫy chi tiết (đột
         biến nghĩa của câu trả lời), nghĩa của câu HỎI (bẫy nghe
         nhầm lượt nói) và nghĩa câu gần chủ đề — phải nghe đúng
         lượt thứ hai và đúng chi tiết mới chọn được. */
      var wrongs = [], seenW = {};
      seenW[normOpt(b.exampleMeaning)] = 1;
      for (var mi = 0; mi < 4 && wrongs.length < 2; mi++) {
        var mut = mutateViMeaningE(String(b.exampleMeaning), rng);
        if (mut && !seenW[normOpt(mut)]) { seenW[normOpt(mut)] = 1; wrongs.push(mut); }
      }
      if (wrongs.length < 3 && !seenW[normOpt(a.exampleMeaning)] && !glossOverlapM(String(b.exampleMeaning), String(a.exampleMeaning))) {
        seenW[normOpt(a.exampleMeaning)] = 1;
        wrongs.push(String(a.exampleMeaning));
      }
      if (wrongs.length < 3) {
        var ranked = distractors(pool, function (x) { return x.exampleMeaning; }, normOpt, b.exampleMeaning, 6, rng, null, listenMeaningRejectFn(b.exampleMeaning),
          { target: b, field: "exM", listen: true, level: level, poolKind: "ex", rejectKey: "listenMeaning" });
        for (var ri = 0; ri < ranked.length && wrongs.length < 3; ri++) {
          if (!seenW[normOpt(ranked[ri])]) { seenW[normOpt(ranked[ri])] = 1; wrongs.push(ranked[ri]); }
        }
      }
      if (wrongs.length < 3) continue;
      return finalize({
        section: "listen", type: "listen-dialogue",
        stem: "Nghe đoạn hội thoại ngắn (2 lượt nói) và chọn nghĩa tiếng Việt ĐÚNG của câu trả lời — lượt nói thứ hai.",
        sub: "", passage: null, passageTitle: "",
        speakText: String(a.example) + "\n" + String(b.example),
        explainHead: "Hội thoại:\n🗣️ " + String(a.example) + "\n🗣️ " + String(b.example),
        explainBody: String(a.examplePinyin) + " — " + String(a.exampleMeaning) +
          "\n" + String(b.examplePinyin) + " — " + String(b.exampleMeaning) +
          "\nCâu trả lời cần chọn nghĩa: " + String(b.example) +
          "\nLưu ý: phương án sai có thể là nghĩa của câu hỏi hoặc chỉ khác câu trả lời ở một chi tiết.",
        srcKey: "L" + level + "|dlg|" + a.h + "|" + b.h
      }, String(b.exampleMeaning), wrongs, rng);
    }
    return null;
  }
  var GLOSS_DENY_E = { "忽悠": 1, "秉持": 1, "刊登": 1, "过瘾": 1, "马桶": 1, "外貌": 1, "饲养": 1, "磨合": 1, "仿真": 1, "蕴藏": 1, "槐树": 1, "不慎": 1, "无耻": 1, "刺耳": 1, "潇洒": 1, "衰竭": 1, "突破口": 1, "急迫": 1, "烟火": 1, "欢聚": 1, "家政": 1, "她": 1, "脉络": 1, "不妙": 1, "驻扎": 1, "拟定": 1, "恨不得": 1, "举止": 1, "呼声": 1, "沾光": 1, "晃荡": 1, "轰动": 1, "仰望": 1, "壳": 1, "回合": 1, "养育": 1, "遮盖": 1, "屋檐": 1, "脊梁": 1, "宽阔": 1, "复苏": 1, "浅显": 1, "奏效": 1, "卫星": 1, "危急": 1, "抒情": 1, "准许": 1, "上火": 1, "亲身": 1, "振作": 1, "指数": 1, "号称": 1, "苦心": 1, "深沉": 1, "吃力": 1, "备份": 1, "海湾": 1, "阳性": 1, "闺女": 1, "不予": 1, "依次": 1, "随即": 1, "炉子": 1, "问世": 1, "旺季": 1, "果真": 1, "萝卜": 1, "双胞胎": 1, "一揽子": 1, "走向": 1, "引诱": 1, "华人": 1, "屈服": 1 } /* + 一揽子 gloss phụ "không phân biệt đối xử" sai, 走向 "đình công" dịch máy strike địa chất + thiếu nghĩa động từ, 引诱 "ép buộc" sai (đúng: dụ dỗ), 华人 gloss cụt "người hoặc", 屈服 gloss phụ "mang lại" sai — gloss sót v92, đã gửi đội kho (GLOSS-RESIDUAL-V92) */ /* + 旺季 gloss cụt đuôi "xem thêm", 果真 gloss sai đoạn phụ ("Thực ra; chắc chắn rồi"), 萝卜 gloss dư máy dịch Latin/daikon, 双胞胎 exampleMeaning dịch máy thành ngữ ("hai hạt đậu trong một cái vỏ") — gloss sót v91, đã gửi đội kho (GLOSS-RESIDUAL-V91) */ /* + 不予 exampleMeaning "không chấp thuận để ý tới" hỏng, 依次 exampleMeaning bịa "xe buýt của trường" bỏ nghĩa, 随即 gloss "hiện tại; theo sau cái nào" sai/hỏng, 炉子 gloss "lò vi sóng" sai, 问世 gloss "đi ra" sai — gloss sót v89, đã gửi đội kho (GLOSS-RESIDUAL-V89) */ /* + 备份 gloss "hỗ trợ" sai (đúng: sao lưu), 海湾 gloss kèm "Vịnh Ba Tư" sai, 阳性 gloss "tích cực" sai nghĩa y học (đúng: dương tính), 闺女 gloss kèm "thời con gái" sai — gloss sót sau đợt sửa kho, đã gửi đội sửa kho */ /* + 指数 gloss kèm "chỉ mục" sai (đúng: chỉ số; số mũ), 号称 gloss phụ "được cho là có mục đích" sai, 苦心 gloss dịch máy "gặp nhiều rắc rối; vất vả vì đau đớn" sai, 深沉 gloss phụ "dành riêng" dịch máy reserved sai (đúng: trầm tính), 吃力 bản dịch ví dụ 吃力不讨好 sai nghĩa ("công việc vô ơn") */ /* + 上火 gloss dịch máy + ví dụ ngân hàng sai ngữ pháp (吃辣菜多), 亲身 gloss kèm "riêng tư" sai (đúng: đích thân), 振作 gloss "để kéo bản thân lại với nhau" dịch máy vỡ */ /* + 浅显 gloss phụ "có thể truy cập" dịch máy accessible, 奏效 "để hiển thị kết quả" sai, 卫星 gloss kèm "mặt trăng" dạy lệch (mặt trăng là vệ tinh, không đồng nghĩa), 危急 "phê bình; tuyệt vọng" sai hẳn, 抒情 gloss phụ "lời bài hát" sai (đúng: bày tỏ cảm xúc), 准许 gloss "cấp" đứng trần sai */ /* + 壳 "trường hợp" dịch máy case, 回合 "cuộc biểu tình" dịch máy rally, 养育 "để phía sau" sai hẳn, 遮盖 thiếu nghĩa phủ kín, 屋檐 "mái nhà (tức là nhà)" sai, 脊梁 còn "Đài Loan PR." chưa dịch, 宽阔 gloss đầu "mở rộng/chiều rộng" sai loại, 复苏 còn "bệnh anabiosis" chưa dịch */; /* + 举止 "mang/mien" chưa dịch, 呼声/沾光 "quả sung" dịch sai fig., 晃荡 "đá" dịch máy rock, 轰动 "gây ra cảm giác" dịch máy sensation, 仰望 gloss phụ "tìm kiếm sb hy vọng" vỡ */ /* + 驻扎 gloss "đến ga" sai (đúng: đồn trú), 拟定 "vẽ lên" dịch máy draw up (đúng: soạn thảo), 恨不得 "ghét không thể; ngứa muốn" dịch từng chữ vỡ */ /* + 不妙 gloss dịch máy vỡ ("bất cứ điều gì nhưng yên tâm") */ /* + 脉络 gloss chỉ nghĩa giải phẫu (mạch máu), thiếu nghĩa bóng mạch/bối cảnh/diễn tiến */ /* + 烟火 gloss thiếu "pháo hoa", 欢聚 gloss sai ("buổi tiệc", thiếu sum họp), 家政 gloss sai ("dọn phòng"), 她 exampleMeaning sai （可爱 dịch thành "xinh") */ /* + 衰竭 "lễ lạy" sai (đúng: suy kiệt), 突破口 "sự vi phạm" sai (đúng: điểm đột phá), 急迫 "mệnh lệnh" sai (đúng: cấp bách) */ /* + 饲养 "nâng cao; để phía sau" sai hẳn (đúng: chăn nuôi), 磨合/仿真/蕴藏 gloss sai — chặn khỏi câu hỏi nghĩa chờ sửa kho */ /* nghĩa trong kho sai/hỏng hẳn (忽悠 ghi nhấp nháy; 秉持 "giữ chặt để" cụt; 刊登 "mang theo một câu chuyện" dịch máy; 过瘾 còn chữ "sth"; 马桶 nghĩa sai) — chờ chủ web quyết định sửa kho */
  function genVocabMeaning(level, pool, rng) {
    for (var t = 0; t < 24; t++) {
    var w = pickOne(pool, rng);
    if (!w) return null; /* VÁ 2026-11-24 */
    if (GLOSS_DENY_E[w.h]) continue;
    var wrongs = distractors(pool, function (x) { return x.m; }, normOpt, w.m, 3, rng, null, meaningRejectFn(w),
      { target: w, field: "m", level: level, poolKind: "all", rejectKey: "meaning" });
    if (wrongs.length < 3) continue;
    return finalize({
      section: "vocab", type: "vocab-meaning",
      stem: "Từ 「" + String(w.h) + "」 có nghĩa là gì?",
      sub: "", passage: null, passageTitle: "", speakText: null,
      explainHead: String(w.h) + " · " + String(w.p),
      explainBody: "Nghĩa đúng: " + String(w.m) +
        (hasFullExample(w) ? "\nVí dụ: " + String(w.example) + " (" + String(w.examplePinyin) + ") — " + String(w.exampleMeaning) : ""),
      srcKey: "V" + level + "|" + w.h + "|" + w.p
    }, String(w.m), wrongs, rng);
    }
    return null;
  }
  function genVocabPinyin(level, pool, rng) {
    var w = pickOne(pool, rng);
    if (!w) return null; /* VÁ 2026-11-24 */
    if (GLOSS_DENY_E[w.h]) return null; /* giải thích hiện gloss */
    var wrongs = distractors(pool, function (x) { return x.p; }, normPy, w.p, 3, rng, null, pinyinRejectFn(w),
      { target: w, field: "p", level: level, poolKind: "all", rejectKey: "pinyin" });
    if (wrongs.length < 3) return null;
    return finalize({
      section: "vocab", type: "vocab-pinyin",
      stem: "Pinyin đúng của từ 「" + String(w.h) + "」 là gì?",
      sub: "", passage: null, passageTitle: "", speakText: null,
      explainHead: String(w.h) + " · " + String(w.p),
      explainBody: "Pinyin đúng: " + String(w.p) + "\nNghĩa: " + String(w.m),
      srcKey: "V" + level + "|" + w.h + "|" + w.p
    }, String(w.p), wrongs, rng);
  }
  /* ÁP CHUẨN 2026-11-24 — Đọc: NGHĨA -> TỪ. Đáp án là chữ Hán;
     nhiễu v2 (2026-12-13): từ gần nghĩa + bẫy mặt chữ (chữ chung,
     nhóm chữ giống nhau), cùng số chữ Hán; bị loại khi gloss của
     nó chồng lấn với nghĩa đích hoặc trùng chính chữ Hán đích. */
  function genMeaningWord(level, pool, rng) {
    for (var t = 0; t < 24; t++) {
      var w = pickOne(pool, rng);
      if (!w) return null; /* VÁ 2026-11-24 */
      if (GLOSS_DENY_E[w.h]) continue;
      var wrongs = distractors(pool, function (x) { return x.h; }, normOpt, w.h, 3, rng, null, function (entry) {
        if (!entry) return true;
        if (String(entry.h || "") === String(w.h)) return true;
        return glossOverlapM(String(w.m || ""), String(entry.m || ""));
      }, { target: w, field: "h", level: level, poolKind: "all", rejectKey: "meaningWord" });
      if (wrongs.length < 3) continue;
      return finalize({
        section: "reading", type: "read-meaning-word",
        stem: "Nghĩa tiếng Việt 「" + String(w.m) + "」 tương ứng với từ Hán nào?",
        sub: "", passage: null, passageTitle: "", speakText: null,
        explainHead: String(w.h) + " · " + String(w.p),
        explainBody: "Từ đúng: " + String(w.h) + " (" + String(w.p) + ") — " + String(w.m) +
          (hasFullExample(w) ? "\nVí dụ: " + String(w.example) + " (" + String(w.examplePinyin) + ") — " + String(w.exampleMeaning) : ""),
        srcKey: "R" + level + "|mw|" + w.h + "|" + w.p
      }, String(w.h), wrongs, rng);
    }
    return null;
  }
  /* Hai wrapper đổi nhãn phần cho đúng quota Đọc của chuẩn: lõi
     sinh (và mọi cổng một-đáp-án của nó) dùng lại nguyên vẹn. */
  function genReadWordMeaning(level, pool, rng) {
    var q = genVocabMeaning(level, pool, rng);
    if (!q) return null;
    q.section = "reading"; q.type = "read-word-meaning";
    return q;
  }
  function genReadFill(level, poolAll, poolEx, rng) {
    var q = genCloze(level, poolAll, poolEx, rng);
    if (!q) return null;
    q.section = "reading"; q.type = "read-fill";
    return q;
  }
  function blankOut(sentence, word) {
    var idx = String(sentence).indexOf(String(word));
    if (idx < 0) return null;
    return String(sentence).slice(0, idx) + "＿＿" + String(sentence).slice(idx + String(word).length);
  }
  /* Điều kiện khung điền khuyết là TĨNH theo (từ, câu ví dụ):
     tính một lần cho mỗi từ, đệm theo cấp — chọn ngẫu nhiên rồi
     kiểm tra lại từng lần khiến tỉ lệ sinh câu sụp đổ và đề
     sinh chậm (HSK5: 22 giây, một đề thiếu 1 câu). */
  function clozeFrameEligibleE(w) {
    var blanked = blankOutSmart(w.example, w.h);
    if (!blanked) return null;
    if (/拿[^。；]{0,24}＿＿怎么办/.test(blanked)) return null; /* khe tân ngữ 拿…＿＿怎么办 mở cho mọi danh từ vật (拿那些光缆怎么办) */
    if (/用＿＿(煮|做|炒|炖|蒸|熬)/.test(blanked)) return null; /* khe nguyên liệu 用＿＿煮 mở cho mọi danh từ thực phẩm (用桂花煮汤) */
    /* không đục lỗ trong từ ghép dài hơn: ký tự kề + đích (hoặc
       đích + ký tự kề) là từ có thật trong ngân hàng (知识＿＿产权) */
    var _bhE = byHanziE(); var _bpE = blanked.indexOf("＿＿");
    var _pcE = _bpE > 0 ? blanked.charAt(_bpE - 1) : ""; var _ncE = blanked.charAt(_bpE + 2);
    var _pc2E = _bpE > 1 ? blanked.substr(_bpE - 2, 2) : ""; var _nc2E = blanked.substr(_bpE + 2, 2);
    if ((_pcE && _bhE[_pcE + String(w.h || "")]) || (_ncE && _bhE[String(w.h || "") + _ncE]) || (_pc2E && _bhE[_pc2E + String(w.h || "")]) || (_nc2E && _bhE[String(w.h || "") + _nc2E])) return null;
    if (fusedClauseE(w.example, w.h)) return null; /* hai mệnh đề dính thiếu dấu phẩy (味道好口碑一直不错): câu điền đúng cũng lủng */
    /* khung câu phải đủ ràng buộc nội dung (>=2 từ nội dung khác
       ngoài từ đích) — khung trống như "我今天＿＿" thì từ nào
       điền cũng đúng */
    var ccE = contentConstraintCountE(w.example, w.h);
    if (ccE < 4) return null; /* khung yếu (<4 từ nội dung) là nguồn câu hai đáp án */
    /* khung phải GHIM nghĩa đích: có từ nội dung trong khung kết
       hợp được với đích (wordAdj kề bên có chứng cứ) hoặc liên hệ
       nghĩa (đồng nghĩa/token gloss chung) — khung không ghim thì
       từ cùng lớp nào điền cũng đúng */
    var exS = String(w.example || "");
    var posT = exS.indexOf(String(w.h || ""));
    var adjT = wordAdjE()[String(w.h || "")];
    var pinL = false, pinR = false;
    if (adjT && posT >= 0) {
      var pCh = posT > 0 ? exS.charAt(posT - 1) : "";
      var nCh = exS.charAt(posT + String(w.h || "").length);
      pinL = !!(pCh && adjT.L[pCh]); pinR = !!(nCh && adjT.R[nCh]);
    }
    var synT = synRankE(w);
    var tToks = meaningTokensE(String(w.m || ""));
    var synLink = false, glossLink = false;
    wordsInSentenceE(exS, 0).forEach(function (x) {
      if (String(x.h || "") === String(w.h || "")) return;
      if (synT && x.entry_id && synT[String(x.entry_id)] != null) synLink = true;
      if (meaningTokensE(String(x.m || "")).some(function (t) { return tToks.indexOf(t) >= 0; })) glossLink = true;
    });
    var frameLink = synLink || glossLink;
    if (!pinL && !pinR && !frameLink) return null;
    /* khe chủ ngữ danh từ đầu câu và khe tân ngữ sau động từ là
       khe mở theo lớp nghĩa (新媒体/通讯/浏览器; 吃包子/鸡蛋):
       kết hợp từ với động từ không ghim được — khung phải chứa
       đồng nghĩa của đích hoặc ràng buộc nội dung rất mạnh */
    var prevRaw0 = exS.substr(0, posT).replace(/[了过着的地得]+$/, "");
    var prevW0 = (byHanziE()[prevRaw0.substr(-3)] || [])[0] || (byHanziE()[prevRaw0.substr(-2)] || [])[0] || (byHanziE()[prevRaw0.substr(-1)] || [])[0];
    if (coarseClassE(w).noun && blanked.indexOf("＿＿") === 0 && !(ccE >= 7 && synLink)) return null;
    if (coarseClassE(w).noun && prevW0 && coarseClassE(prevW0).verb && !(synLink || ccE >= 7)) return null;
    /* khe phó từ trước động từ là khe mở (居民大都/恰好喜欢):
       khung phải chứa đồng nghĩa của đích hoặc ràng buộc mạnh */
    if (coarseClassE(w).adv && !(synLink || ccE >= 6)) return null;
    if ((coarseClassE(w).idiom || coarseClassE(w).phrase) && (nCh === "地" || !(synLink || ccE >= 7))) return null; /* thành ngữ + 地 là khe cách thức mở (怡然自得地/愁眉苦脸地) */
    if (coarseClassE(w).loc && !(synLink && ccE >= 7)) return null; /* khe vị trí đóng (邻里之间) */
    if (/位＿＿/.test(blanked) && !(synLink && ccE >= 7)) return null; /* khe người sau 位 (这位艺人) */
    if (/^＿＿的时候/.test(blanked)) return null; /* khe thời gian đầu câu mở (过节的时候/过去的时候) */
    var MEASURE_SET_E2 = { "连串":1, "揽子":1, "系列":1, "整套":1, "大堆":1, "大批":1, "大量":1, "大群":1, "大片":1, "大段":1, "大块":1, "大把":1, "大笔":1, "大宗":1, "大票":1, "大帮":1, "大伙":1, "大串":1, "大捆":1, "大包":1, "大箱":1, "大袋":1, "整批":1, "整群":1, "整片":1, "整段":1, "整块":1, "整把":1, "整笔":1, "整宗":1, "整票":1, "整帮":1, "整伙":1, "整串":1, "整捆":1, "整包":1, "整箱":1, "整袋":1 };
    if (MEASURE_SET_E2[String(w.h || "")] && /一＿＿/.test(blanked) && !(synLink && ccE >= 7)) return null; /* khe lượng từ sau 一 mở (一连串/一揽子) */
    if (coarseClassE(w).verb && /＿＿后/.test(blanked) && !(synLink && ccE >= 7)) return null; /* khe động từ + 后 mở (卸任后/抄袭后) */
    var nextW0 = (byHanziE()[exS.substr(posT + String(w.h || "").length, 3)] || [])[0] || (byHanziE()[exS.substr(posT + String(w.h || "").length, 2)] || [])[0] || (byHanziE()[exS.substr(posT + String(w.h || "").length, 1)] || [])[0];
    if (coarseClassE(w).verb && nextW0 && (coarseClassE(nextW0).noun || coarseClassE(nextW0).pron) && !(synLink || ccE >= 7)) return null; /* khe động từ + tân ngữ: động từ nào lấy tân ngữ đó cũng điền được (燃放/触摸烟花爆竹, 成全/顾及愿望) */
    if (/名＿＿/.test(blanked) && !(synLink && ccE >= 7)) return null; /* khe người sau 名 mở (职员/助理) */
    if (/让人＿＿/.test(blanked) && !(synLink && ccE >= 7)) return null; /* khe 让人 + cảm xúc mở (伤脑筋/恼火) */
    if (/与＿＿的关系/.test(blanked)) return null; /* khung 与X的关系 mở (伦理/仲裁) */
    if (/任何＿＿/.test(blanked)) return null; /* khung 任何＿＿都 mở: danh từ nào cũng điền được (规定/感受) */
    if (/是很＿＿的/.test(blanked)) return null; /* khung 是很＿＿的 mở: từ đánh giá nào cũng điền được (失礼/管用) */
    if (/(参加|进行)[^，。；]{0,8}的＿＿/.test(blanked) && !(synLink && ccE >= 7)) return null; /* khe hoạt động sau 参加...的 (训练/跳高) */
    if (/[0-9一二两三四五六七八九十]+个?(小时|分钟|天|周|年|次|节)的＿＿/.test(blanked) && !(synLink && ccE >= 7)) return null; /* khe hoạt động sau thời lượng + 的 (两个小时的训练) */
    if (coarseClassE(w).verb && /去[^，。；]{0,4}(上|里|边|旁|下)＿＿/.test(blanked) && !(synLink && ccE >= 7)) return null; /* khe hoạt động sau 去+vị trí (河上漂流/冲浪) */
    if (!coarseClassE(w).adv && /＿＿(很|非常|真|太|特别|十分|格外)/.test(blanked) && !(synLink && ccE >= 7)) return null; /* khe trước vị ngữ mức độ: phó từ nào cũng điền được (心里/只是很感动) */
    if (/＿＿[0-9一二两三四五六七八九十]+(度|岁|个|元|块|米|公里|分钟|小时|天|年)/.test(blanked) && !(synLink && ccE >= 7)) return null; /* khe quan hệ số lượng trước số+đơn vị (低于/正好十度) */
    if ((coarseClassE(w).noun || coarseClassE(w).adj) && blanked.indexOf("＿＿") === 0 && nextW0 && (coarseClassE(nextW0).noun || coarseClassE(nextW0).adj || coarseClassE(nextW0).unknown) && !(synLink && ccE >= 7)) return null; /* khe bổ nghĩa đầu câu trước danh từ chính (行政/附属机关, 司法公正) */
    if ((coarseClassE(w).idiom || coarseClassE(w).adj || coarseClassE(w).phrase) && /祝(你|愿|福|贺)/.test(blanked)) return null; /* khung chúc tụng mở (祝你…鹏程万里/眉开眼笑) */
    /* khung 4 từ nội dung chỉ nhận khi ghim HAI phía (kết hợp cả
       trái lẫn phải, hoặc một phía + liên hệ nghĩa trong khung) —
       các cổng khe mở bên dưới vẫn áp dụng ở mức 4 */
    if (ccE < 6 && !((pinL && pinR) || ((pinL || pinR) && frameLink))) return null;
    if (/＿＿的[。！？；，、\s]*$/.test(blanked) && !(synLink && ccE >= 7)) return null; /* vị ngữ trạng thái ＿＿的 cuối câu mở (下车时晕头转向的) */
    if (/[0-9一二两三四五六七八九十]+(个)?(月|天|年|周|星期|小时|分钟|日|夜)＿＿后/.test(blanked) && !(synLink && ccE >= 7)) return null; /* thời lượng + trạng thái + 后 mở */
    if ((coarseClassE(w).noun || coarseClassE(w).adj) && nextW0 && coarseClassE(nextW0).adj && !(synLink && ccE >= 7)) return null; /* tính từ xếp chồng vị ngữ mở (滋味鲜美) */
    /* chỗ trống cuối câu với đích động từ (我周末喜欢＿＿): mọi động
       từ hoạt động đều điền được — khung phải ràng buộc rất mạnh */
    var exTrim = String(w.example || "").replace(/[。！？；，、\s了着过吗呢吧啊呀]+$/, "");
    /* khung quá ngắn (今天＿＿了): không đủ ngữ cảnh khóa đáp án */
    var frameChars = String(w.example || "").replace(/[。！？；，、\s]/g, "").length - String(w.h || "").length;
    if (frameChars < 4) return null;
    /* khung V得＿＿ (孩子们＿＿得非常高兴): động từ nào cũng điền được */
    if (coarseClassE(w).verb && String(w.example || "").indexOf(String(w.h || "") + "得") >= 0 && contentConstraintCountE(w.example, w.h) < 4) return null;
    /* khung 不是＿＿而是: X nào đối lập được cũng điền được */
    if (/不是/.test(String(w.example || "")) && /而是/.test(String(w.example || ""))) return null;
    /* khe danh từ bổ nghĩa sau 的 (现场的＿＿工作): danh từ lĩnh
       vực nào cũng điền được — khung phải ràng buộc rất mạnh */
    if (coarseClassE(w).noun && String(w.example || "").indexOf("的" + String(w.h || "")) >= 0 && contentConstraintCountE(w.example, w.h) < 6) return null;
    /* khe chủ ngữ sau chỉ định+lượng từ (那个＿＿为老人提供帮助):
       danh từ người nào cũng điền được */
    if (new RegExp("[这那][个位名份本张件条只双把杯瓶碗块种样篇台辆间家口套组批]" + String(w.h || "")).test(String(w.example || "")) && contentConstraintCountE(w.example, w.h) < 5) return null;
    /* khe người sau lượng từ (请了一位＿＿帮他谈价格): danh từ
       người nào cũng điền được */
    if (new RegExp("[一这那][个位名份本张件条只双把杯瓶碗块种样篇台辆间家口套组批]" + String(w.h || "")).test(String(w.example || "")) && contentConstraintCountE(w.example, w.h) < 5) return null;
    /* khe động từ trước tân ngữ/động từ khác (计划＿＿这座旧房子,
       负责＿＿今天的会议, 喜欢＿＿学习, 正在＿＿新产品): động từ
       nào hợp tân ngữ cũng đúng — khung phải ràng buộc rất mạnh */
    if (coarseClassE(w).verb && contentConstraintCountE(w.example, w.h) < 5) {
      var exPos = String(w.example || "").indexOf(String(w.h || "")) + String(w.h || "").length;
      var exAfter = String(w.example || "").substr(exPos, 3);
      var nextW2 = (byHanziE()[String(w.example || "").substr(exPos, 3)] || [])[0] || (byHanziE()[String(w.example || "").substr(exPos, 2)] || [])[0] || (byHanziE()[String(w.example || "").substr(exPos, 1)] || [])[0];
      var nextCls2 = nextW2 ? coarseClassE(nextW2) : {};
      var prevCh2 = exPos - String(w.h || "").length > 0 ? String(w.example || "").charAt(exPos - String(w.h || "").length - 1) : "";
      if (/^[这那一]/.test(exAfter) || exAfter.indexOf("的") >= 0 || nextW2 || prevCh2 === "，" || prevCh2 === "；") return null; /* từ theo sau bất kỳ (kể cả lớp từ ghi chung chung như 体质 "Từ vựng") đều làm khe động từ mở */
    }
    /* khe tân ngữ sau 给+người (给孩子＿＿): danh từ quà tặng nào
       cũng điền được */
    if (coarseClassE(w).noun && contentConstraintCountE(w.example, w.h) < 5 && new RegExp("给[^，。；]{1,4}" + String(w.h || "")).test(String(w.example || ""))) return null;
    /* khe bổ nghĩa trần trước danh từ chính (支持＿＿产品, ＿＿问题
       需要讨论): đích danh từ/tính từ/đại từ đều mở */
    if ((coarseClassE(w).noun || coarseClassE(w).verb || coarseClassE(w).adj || coarseClassE(w).pron) && contentConstraintCountE(w.example, w.h) < 5) {
      var exStr = String(w.example || "");
      var posAfter = exStr.indexOf(String(w.h || "")) + String(w.h || "").length;
      var nextW = (byHanziE()[exStr.substr(posAfter, 2)] || [])[0] || (byHanziE()[exStr.substr(posAfter, 1)] || [])[0];
      if (nextW) {
        var nxC = coarseClassE(nextW);
        if (nxC.noun || nxC.verb || nxC.adj || (!nxC.pron && !nxC.adv && !nxC.prep && !nxC.particle)) return null; /* khe bổ nghĩa (进行＿＿训练: 训练 ghi lớp động từ; 符合安全＿＿: danh từ sau danh từ) */
      }
      var prevW3 = (byHanziE()[exStr.substr(Math.max(0, posAfter - String(w.h || "").length - 2), 2)] || [])[0];
      if (coarseClassE(w).noun && prevW3 && coarseClassE(prevW3).noun) return null;
    }
    if (coarseClassE(w).verb && exTrim.slice(-String(w.h || "").length) === String(w.h || "") && contentConstraintCountE(w.example, w.h) < 4) return null;
    /* khung song song ＿＿又X / 又＿＿X với đích tính từ: tính từ
       cùng cực tính nào cũng điền được — bỏ qua */
    if (coarseClassE(w).adj && /＿＿又|又＿＿/.test(w.example.replace(w.h, "＿＿"))) return null;
    /* chỗ trống đầu câu với đích là đại từ: danh từ nào điền
       vào làm chủ ngữ cũng đúng — bỏ qua */
    if (blanked.indexOf("＿＿") === 0 && coarseClassE(w).pron) return null;
    /* khe 的 + danh từ / danh từ + 的 quá mở: cần ràng buộc mạnh hơn */
    var fc0 = frameContextE(blanked);
    if ((fc0.prevCh === "的" || fc0.nextCh === "的") && contentConstraintCountE(w.example, w.h) < 3) return null;
    /* 的 + chỗ trống cuối câu, đích danh từ (珍贵的＿＿): danh từ
       nào cũng điền được dù khung dài */
    if (fc0.prevCh === "的" && coarseClassE(w).noun && /＿＿[。！？；，、\s]*$/.test(blanked)) return null;
    /* khe tính từ sau trạng từ mức độ (工作非常＿＿: 高效/忙碌/
       认真 đều đúng): khung phải ràng buộc rất mạnh */
    if (coarseClassE(w).adj && /(非常|很|太|更|最|比较|特别|真|挺|也|都|还|有点|有些|有点儿|十分|极其|相当|格外|分外|尤其)＿＿/.test(blanked) && contentConstraintCountE(w.example, w.h) < 5) return null;
    /* khe ＿＿地 (他＿＿地工作, 同学们＿＿地说): trạng ngữ nào
       cũng điền được */
    if (fc0.nextCh === "地" && contentConstraintCountE(w.example, w.h) < 5) return null;
    /* khe tân ngữ danh từ sau động từ (很喜欢＿＿: 网球/语言/
       数学) và danh từ trước 而/怎样: khung mở */
    if (coarseClassE(w).noun && contentConstraintCountE(w.example, w.h) < 5) {
      var exStr2 = String(w.example || "");
      var posT = exStr2.indexOf(String(w.h || ""));
      var prevW2 = (byHanziE()[exStr2.substr(Math.max(0, posT - 2), 2)] || [])[0] || (byHanziE()[exStr2.charAt(posT - 1)] || [])[0];
      if ((prevW2 && coarseClassE(prevW2).verb) || fc0.nextCh === "而" || /^(怎样|如何|怎么|为什么)/.test(exStr2.substr(posT + String(w.h || "").length, 3))) return null;
    }
    /* khe động từ đầu câu (＿＿如果只为了证明谁对…: 说明/批评
       đều đúng): khung phải ràng buộc rất mạnh */
    if (coarseClassE(w).verb && blanked.indexOf("＿＿") === 0 && contentConstraintCountE(w.example, w.h) < 5) return null;
    /* khe chủ ngữ danh từ đầu câu (＿＿正在进行严格训练: 军队/
       编辑) và sau lượng từ số nhiều (很多＿＿每天坐在办公室):
       danh từ nào cũng điền được */
    if (coarseClassE(w).noun && contentConstraintCountE(w.example, w.h) < 5 && (blanked.indexOf("＿＿") === 0 || /(很多|许多|不少|一些|大多数|部分|个别|所有|全部)＿＿/.test(blanked))) return null;
    /* khe động từ + 了/过 (我在商店＿＿了老师, 家里＿＿过一只
       狗) và động từ sau tình thái (想＿＿接力): khung mở */
    if (coarseClassE(w).verb && contentConstraintCountE(w.example, w.h) < 6 && (fc0.nextCh === "了" || fc0.nextCh === "过" || /(想|要|打算|希望|准备|计划|愿意|喜欢|决定)＿＿/.test(blanked))) return null;
    /* khe danh từ sau 各种/各类 (这里盛产各种＿＿), phó từ đầu
       câu (＿＿可以看出问题所在), cảm xúc sau 觉得 (会觉得＿＿),
       giới từ (他＿＿认真的态度), tình thái + trống cuối câu
       mọi lớp từ (也要＿＿，做好准备: 居安思危/留心) */
    if (contentConstraintCountE(w.example, w.h) < 5 && (
      (coarseClassE(w).noun && /(各种|各类|各种各样|各式|各样)＿＿/.test(blanked)) ||
      (coarseClassE(w).adv && blanked.indexOf("＿＿") === 0) ||
      (coarseClassE(w).adj && /(觉得|感到|感觉|认为)＿＿/.test(blanked)) ||
      /比＿＿/.test(blanked) ||
      (coarseClassE(w).adj && fc0.nextCh === "的") ||
      coarseClassE(w).prep ||
      (/(想|要|打算|希望|准备|计划|愿意|喜欢|决定)＿＿/.test(blanked) && /＿＿[。！？；，、\s]*$/.test(blanked.replace(/，[^，。]*$/, "。")))
    )) return null;
    return blanked;
  }
  var _clozePoolE = {};
  function clozePoolE(level, poolEx) {
    if (_clozePoolE[level]) return _clozePoolE[level];
    var out = [];
    poolEx.forEach(function (w) { var b = clozeFrameEligibleE(w); if (b) out.push({ w: w, blanked: b }); });
    _clozePoolE[level] = out;
    return out;
  }
  function genCloze(level, poolAll, poolEx, rng) {
    var elig = clozePoolE(level, poolEx);
    if (!elig.length) return null;
    for (var t = 0; t < 24; t++) {
      var ent = pickOne(elig, rng);
      var w = ent.w, blanked = ent.blanked;
      if (GLOSS_DENY_E[w.h]) continue; /* giải thích hiện gloss: từ gloss sai (槐树 "cây châu chấu") không làm đích điền khuyết */
      if (dehuaPossessiveE(w.h, blanked)) continue; /* 老师的话 sở hữu, không phải 的话 điều kiện */
      /* Nhiễu v2: ưu tiên từ HỢP KHUNG câu (điền vào nghe xuôi tai)
         nhưng sai nghĩa/logic + gần trường nghĩa với từ đích. */
      var wrongs = distractors(poolAll, function (x) { return x.h; }, normOpt, w.h, 3, rng, null, clozeRejectFn(w, blanked, w.example, null),
        { target: w, field: "h", blanked: blanked, level: level, poolKind: "all", rejectKey: "cloze", cacheSalt: "c0|" + hashStr(blanked) });
      if (wrongs.length < 3) continue;
      return finalize({
        section: "vocab", type: "cloze",
        stem: "Điền từ thích hợp vào chỗ trống:",
        sub: blanked, passage: null, passageTitle: "", speakText: null,
        explainHead: String(w.example),
        explainBody: String(w.examplePinyin) + " — " + String(w.exampleMeaning) +
          "\nTừ cần điền: " + String(w.h) + " (" + String(w.p) + ") — " + String(w.m),
        srcKey: "V" + level + "|" + w.h + "|" + w.p,
        sourceSentence: String(w.example), targetWord: String(w.h)
      }, String(w.h), wrongs, rng);
    }
    return null;
  }

  /* --- Sắp xếp từ thành câu (phần Viết) ---
     Tách câu ví dụ thành các mảnh bằng từ điển từ vựng cấp <= level
     (tham lam, dài nhất trước). Chỉ nhận câu tách được 4–8 mảnh
     (cấp 6+ tối đa 9 mảnh, câu dài hơn), không mảnh nào trùng
     nhau, và từ đích là một mảnh nguyên vẹn. */
  function segmentSentence(rawZh, dict, level) {
    var s = hanOnly(rawZh);
    var maxLen = Number(level) >= 6 ? 22 : 18;
    var maxChunks = Number(level) >= 6 ? 9 : 8;
    if (s.length < 8 || s.length > maxLen) return null;
    var chunks = [], i = 0;
    while (i < s.length) {
      var matched = null;
      for (var L = Math.min(5, s.length - i); L >= 2; L--) {
        var sub = s.substr(i, L);
        if (dict[sub]) { matched = sub; break; }
      }
      if (!matched) matched = s.substr(i, 1);
      chunks.push(matched);
      i += matched.length;
    }
    if (chunks.length < 4 || chunks.length > maxChunks) return null;
    var seen = {};
    for (var c = 0; c < chunks.length; c++) {
      if (seen[chunks[c]]) return null;
      seen[chunks[c]] = 1;
    }
    return chunks;
  }
  function makeOrderQuestion(base, chunks, rng) {
    var n = chunks.length;
    var order = shuffle(chunks.map(function (_, i) { return i; }), rng);
    var identity = order.every(function (v, i) { return v === i; });
    if (identity) { var t = order[0]; order[0] = order[1]; order[1] = t; }
    var options = order.map(function (ci) { return chunks[ci]; });
    var inv = new Array(n);
    order.forEach(function (ci, pos) { inv[ci] = pos; });
    base.options = options;
    base.chunks = chunks.slice();
    base.answerSeq = chunks.map(function (_, k) { return inv[k]; });
    base.correctText = chunks.join("");
    return base;
  }
  /* Câu sắp xếp theo MẪU KHÓA CỨNG (đợt 3, 2026-12-13): câu khai
     thác từ ngân hàng gần như không qua được chốt duy nhất (tiếng
     Trung hoán vị quá tự do) — đề thi thật dùng cấu trúc khóa sẵn
     把/被 + bổ ngữ kết quả, nên dựng câu theo mẫu:
       把: S把OVC了   被: O被SVC了
     (S người, O vật, V động từ cần chủ ngữ người, C bổ ngữ kết quả).
     Hoán vai chủ/tân thành câu vô lý, 把/被 không di chuyển được,
     bổ ngữ không tách khỏi động từ, 了 không nhảy lên trước bổ ngữ.
     Mọi câu mẫu vẫn qua orderRisky làm lưới an toàn cuối. */
  var ORDER_SUBJECTS_E = ["哥哥", "姐姐", "弟弟", "妹妹", "妈妈", "爸爸", "老师", "学生", "朋友", "孩子", "医生", "同学", "爷爷", "奶奶", "叔叔", "阿姨", "司机", "工人", "警察", "服务员", "运动员", "校长", "经理", "邻居", "客人", "护士", "农民", "商人", "作家", "演员", "歌手", "画家", "科学家", "工程师", "律师", "记者", "厨师", "老板", "同事", "班长"];
  var ORDER_COLLOC_E = [
    ["写", "完", ["作业", "信", "文章", "故事", "报告", "日记"]],
    ["改", "完", ["作业", "文章", "试卷"], ["老师"]],
    ["看", "完", ["书", "电影", "照片", "报纸", "杂志", "故事", "小说"]],
    ["读", "完", ["书", "报纸", "文章", "信", "小说"]],
    ["做", "好", ["饭", "菜", "蛋糕", "面包", "汤", "饺子"]],
    ["做", "完", ["作业", "工作", "饭", "菜"]],
    ["洗", "干净", ["衣服", "手", "车", "碗", "盘子", "鞋", "杯子"]],
    ["打扫", "干净", ["房间", "教室", "桌子", "办公室", "厨房", "院子"]],
    ["关", "上", ["门", "窗户", "灯", "电脑", "电视", "手机", "空调"]],
    ["打", "开", ["门", "窗户", "书", "电脑", "电视", "灯", "盒子", "包", "空调"]],
    ["吃", "完", ["饭", "蛋糕", "面包", "苹果", "菜", "面条", "饺子", "西瓜"]],
    ["喝", "完", ["水", "茶", "咖啡", "牛奶", "啤酒", "果汁", "汤"]],
    ["买", "好", ["票", "礼物", "衣服", "菜", "水果", "书", "药", "鞋"]],
    ["准备", "好", ["饭", "礼物", "东西", "行李", "材料", "菜"]],
    ["修", "好", ["车", "电脑", "手机", "椅子", "桌子", "空调", "电视", "自行车", "钟"]],
    ["完成", "", ["作业", "工作", "任务", "计划", "报告"]],
    ["听", "完", ["歌", "故事", "音乐", "新闻", "录音", "课"]],
    ["唱", "完", ["歌"]],
    ["画", "好", ["画", "图", "地图"]],
    ["收拾", "好", ["房间", "东西", "行李", "书包", "桌子", "衣服"]],
    ["整理", "好", ["房间", "文件", "资料", "书", "照片", "桌子"]],
    ["复习", "完", ["课文", "生词", "语法", "功课", "单词"], ["学生", "孩子", "哥哥", "姐姐", "弟弟", "妹妹", "同学", "朋友", "班长"]],
    ["背", "完", ["生词", "课文", "诗", "单词"], ["学生", "孩子", "哥哥", "姐姐", "弟弟", "妹妹", "同学", "朋友", "班长"]],
    ["擦", "干净", ["桌子", "玻璃", "黑板", "窗户", "鞋", "椅子"]],
    ["锁", "上", ["门", "窗户", "车", "抽屉"]],
    ["穿", "好", ["衣服", "鞋", "裙子", "大衣", "裤子"]],
    ["戴", "上", ["帽子", "眼镜", "手表", "口罩", "手套", "围巾"]],
    ["拿", "走", ["书", "钱", "东西", "行李", "伞", "包", "钥匙"]],
    ["卖", "掉", ["车", "房子", "书", "电脑", "手机"]],
    ["扔", "掉", ["垃圾", "东西"]],
    ["关", "掉", ["灯", "电脑", "电视", "空调", "手机", "收音机"]],
    ["检查", "完", ["作业", "身体", "行李", "文件"]],
    ["交", "上", ["作业", "报告", "材料", "钱", "试卷"], ["学生", "孩子", "哥哥", "姐姐", "弟弟", "妹妹", "同学", "朋友", "班长", "同事", "经理"]],
    ["寄", "走", ["信", "包裹", "礼物", "照片"]],
    ["借", "走", ["书", "钱", "车", "伞", "电脑", "字典"]],
    ["还", "上", ["钱", "书", "车", "伞", "字典"]],
    ["种", "好", ["花", "树", "菜", "草"]],
    ["浇", "完", ["花", "树", "菜", "草"]],
    ["扫", "干净", ["院子", "教室", "房间", "门口"]],
    ["拖", "干净", ["地板", "房间", "教室", "厨房"]],
    ["煮", "好", ["饭", "汤", "面条", "鸡蛋", "粥"]],
    ["炒", "好", ["菜", "鸡蛋", "饭"]],
    ["烤", "好", ["面包", "蛋糕", "肉", "鱼"]],
    ["剪", "掉", ["头发", "线", "纸"]],
    ["贴", "好", ["照片", "画", "邮票", "通知"]],
    ["挂", "上", ["画", "照片", "衣服", "地图", "钟"]],
    ["装", "好", ["电脑", "空调", "灯", "机器", "软件"]],
    ["拆", "掉", ["墙", "房子", "机器", "盒子"]],
    ["搬", "走", ["桌子", "椅子", "东西", "行李", "箱子"]],
    ["抬", "走", ["桌子", "箱子", "椅子", "机器"]]
  ];
  var ORDER_COMP_PY_E = { "完": "wán", "好": "hǎo", "上": "shàng", "开": "kāi", "掉": "diào", "走": "zǒu", "干净": "gānjìng" };
  /* Nghĩa tiếng Việt của mẫu sắp xếp: cụm đầu tiên của gloss ngân hàng
     nhiều khi là nghĩa khác vai (种 "loại", 背 "mang", 还 "vẫn", 经理
     "quản lý", 画 "vẽ" ở vai tân ngữ) — bảng sửa theo vai trong mẫu */
  var ORDER_VERB_GLOSS_E = { "种": "trồng", "背": "học thuộc", "还": "trả", "看": "xem", "抬": "khiêng", "剪": "cắt" };
  var ORDER_VERB_PY_E = { "种": "zhòng", "背": "bèi", "还": "huán" };
  var ORDER_VERBCOMP_GLOSS_E = { "打开": ["mở", 0], "关上": ["đóng", 0], "关掉": ["tắt", 0], "锁上": ["khóa", 0], "戴上": ["đeo", 0], "交上": ["nộp", 0], "拆掉": ["dỡ", 0], "拖干净": ["lau", 1] };
  var ORDER_SUBJ_GLOSS_E = { "经理": "giám đốc" };
  var ORDER_OBJ_GLOSS_E = { "画": "tranh", "包": "túi", "钟": "đồng hồ", "口罩": "khẩu trang", "文件": "tài liệu" };
  var ORDER_VERBOBJ_GLOSS_E = { "种菜": "rau", "浇菜": "rau" };
  function orderSlotEntry(h, level) {
    var list = byHanziE()[h] || [];
    for (var i = 0; i < list.length; i++) {
      if (Number(list[i].hsk) <= Number(level)) return list[i];
    }
    return null;
  }
  function genWriteOrderTemplate(level, rng) {
    var dict = segDict(level);
    for (var t = 0; t < 60; t++) {
      var coll = pickOne(ORDER_COLLOC_E, rng);
      if (!coll) continue;
      var vEntry = orderSlotEntry(coll[0], level);
      if (!vEntry) continue;
      var objH = pickOne(coll[2], rng);
      var oEntry = orderSlotEntry(objH, level);
      if (!oEntry) continue;
      var subjPool = coll[3] || ORDER_SUBJECTS_E;
      var subjH = pickOne(subjPool, rng);
      var sEntry = orderSlotEntry(subjH, level);
      if (!sEntry) continue;
      /* mẫu 被 bị tắt: mọi cặp người+vật đều ghép sở hữu trần được ở
         mức nào đó (经理鞋/工人玻璃) — câu 被 chỉ lấy từ ngân hàng
         khi tác nhân vô tri (门被风吹开了) qua cổng orderRisky */
      var bei = false;
      var sentence = bei
        ? objH + "被" + subjH + coll[0] + coll[1] + "了。"
        : subjH + "把" + objH + coll[0] + coll[1] + "了。";
      /* mảnh dựng trực tiếp theo mẫu, không qua bộ tách câu: bộ tách
         có thể cắt vắt ranh giới (做成|果汁 -> 做/成果/汁) */
      /* động từ + bổ ngữ kết quả gộp một mảnh: bổ ngữ tách riêng
         có thể trượt lên làm định ngữ (把好面包做了 / 把干净衣服洗了) */
      var chunks = bei
        ? [objH, "被", subjH, coll[0] + coll[1], "了"]
        : [subjH, "把" + objH, coll[0] + coll[1], "了"]; /* gộp 把+tân ngữ: mảnh chủ ngữ không trượt làm định ngữ được (把医生资料整理好了) */
      chunks = chunks.filter(function (c) { return c; });
      if (chunks.length < 4 || chunks.length > 8) continue;
      var seenChunk = {};
      var dupChunk = chunks.some(function (c) { if (seenChunk[c]) return true; seenChunk[c] = 1; return false; });
      if (dupChunk) continue;
      if (orderRisky(chunks, sentence)) continue;
      var compPy = ORDER_COMP_PY_E[coll[1]] || "";
      var vPy = ORDER_VERB_PY_E[coll[0]] || vEntry.p;
      var py = bei
        ? oEntry.p + " bèi " + sEntry.p + " " + vPy + (compPy ? " " + compPy : "") + " le"
        : sEntry.p + " bǎ " + oEntry.p + " " + vPy + (compPy ? " " + compPy : "") + " le";
      var vcFix = ORDER_VERBCOMP_GLOSS_E[coll[0] + coll[1]];
      var sGloss = ORDER_SUBJ_GLOSS_E[subjH] || String(sEntry.m || "").split(/[;,]/)[0].trim();
      var oGloss = ORDER_VERBOBJ_GLOSS_E[coll[0] + objH] || ORDER_OBJ_GLOSS_E[objH] || String(oEntry.m || "").split(/[;,]/)[0].trim();
      var vGloss = (vcFix && vcFix[0]) || ORDER_VERB_GLOSS_E[coll[0]] || String(vEntry.m || "").split(/[;,]/)[0].trim();
      var cGloss = (vcFix && !vcFix[1]) ? "" : coll[1] === "完" ? "xong" : coll[1] === "好" ? "xong" : coll[1] === "干净" ? "sạch" : coll[1] === "上" ? "lên" : coll[1] === "开" ? "ra" : coll[1] === "掉" ? "đi" : coll[1] === "走" ? "đi" : "";
      var meaning = bei
        ? oGloss + " đã được " + sGloss + " " + vGloss + (cGloss ? " " + cGloss : "") + "."
        : sGloss + " đã " + vGloss + (cGloss ? " " + cGloss : "") + " " + oGloss + ".";
      return makeOrderQuestion({
        section: "writing", type: "write-order",
        stem: "Sắp xếp các mảnh từ sau thành câu đúng:",
        sub: "", passage: null, passageTitle: "", speakText: null,
        explainHead: sentence,
        explainBody: py + " — " + meaning + "\nTừ trọng tâm: " + coll[0] + coll[1] + " (" + vPy + (compPy ? " " + compPy : "") + ")",
        srcKey: "W" + level + "|ordT|" + sentence,
        sourceSentence: sentence, targetWord: coll[0] + coll[1] /* động+bổ ngữ: ít trùng từ đích đã dùng trong đề hơn động từ trần */
      }, chunks, rng);
    }
    return null;
  }
  /* Bể câu sắp xếp khai thác được là TĨNH theo cấp: quét một lần,
     đệm lại (trước đây quét lại tối đa 160 câu cho mỗi lượt gọi) */
  var _orderPoolE = {};
  function orderPoolE(level, poolEx) {
    if (_orderPoolE[level]) return _orderPoolE[level];
    var dict = segDict(level);
    var valid = [];
    poolEx.forEach(function (w) {
      var chunks = segmentSentence(w.example, dict, level);
      if (!chunks) return;
      if (chunks.indexOf(String(w.h)) < 0) return;
      /* mảnh bắt đầu bằng chữ bổ ngữ kết quả ngay sau mảnh động từ:
         dấu hiệu cắt vắt ranh giới (做/成果/汁 từ 做成|果汁) */
      var straddle = false;
      for (var sci = 1; sci < chunks.length; sci++) {
        if (!/^[成完好上开掉走到住见懂会]/.test(chunks[sci])) continue;
        var pe = (byHanziE()[chunks[sci - 1]] || [])[0];
        var pv = !!(pe && coarseClassE(pe).verb);
        if (!pv) { for (var sp2 = 0; sp2 + 2 <= chunks[sci - 1].length; sp2++) { var pe2 = (byHanziE()[chunks[sci - 1].substr(sp2, 2)] || [])[0]; if (pe2 && coarseClassE(pe2).verb) { pv = true; break; } } }
        if (pv) { straddle = true; break; }
      }
      if (straddle) return;
      if (orderRisky(chunks, w.example)) return; /* chỉ giữ câu thứ tự bị khóa chặt (把/被 hoặc động từ cuối câu) */
      valid.push({ w: w, chunks: chunks });
    });
    _orderPoolE[level] = valid;
    return valid;
  }
  function genWriteOrder(level, poolAll, poolEx, rng) {
    /* mẫu khóa cứng trước (đa dạng câu), câu khai thác làm dự phòng */
    if (rng() < 0.8) {
      var tq = genWriteOrderTemplate(level, rng);
      if (tq) return tq;
    }
    /* Đợt 3 (2026-12-13): cấp cao ưu tiên câu dài nhiều mảnh + câu
       có cấu trúc 把/被 (dễ nhầm thứ tự) thay vì câu ngắn xếp theo
       ngữ pháp bề mặt. */
    var valid = orderPoolE(level, poolEx);
    if (!valid.length) return null;
    var chosen;
    if (Number(level) >= 5) {
      var scored = valid.slice().sort(function (a, b) {
        var sa = a.chunks.length + (/[把被]/.test(a.w.example) ? 1.5 : 0);
        var sb = b.chunks.length + (/[把被]/.test(b.w.example) ? 1.5 : 0);
        return sb - sa;
      });
      chosen = scored[Math.floor(rng() * Math.min(8, scored.length))];
    } else {
      chosen = pickOne(valid, rng);
    }
    var w2 = chosen.w;
    return makeOrderQuestion({
      section: "writing", type: "write-order",
      stem: "Sắp xếp các mảnh từ sau thành câu đúng:",
      sub: "", passage: null, passageTitle: "", speakText: null,
      explainHead: String(w2.example),
      explainBody: String(w2.examplePinyin) + " — " + String(w2.exampleMeaning) +
        "\nTừ trọng tâm: " + String(w2.h) + " (" + String(w2.p) + ") — " + String(w2.m),
      srcKey: "W" + level + "|ord|" + w2.h + "|" + w2.p,
      sourceSentence: String(w2.example), targetWord: String(w2.h)
    }, chosen.chunks, rng);
  }

  /* --- Câu hỏi từ một bài đọc (viết lại 2026-12-13, đợt 2) ---
     Chuẩn thi thật: đáp án đúng DIỄN ĐẠT LẠI (không chép nguyên
     văn), nhiễu mượn chữ trong bài nhưng sai đúng một chi tiết
     (số liệu / thời gian / phủ định / chủ thể / quan hệ nhân-quả),
     có câu suy luận nguyên nhân, ý chính và thái độ tác giả.
     Dạng "câu nào xuất hiện trong bài" (read-sentence, dò chữ
     thuần túy) đã bị xóa. Mọi bộ đáp án dạng câu qua CỔNG ĐỘ
     GIỐNG SIM_MAX = 0,70; câu đột biến không được là câu có thật
     trong corpus. Bài đọc hiển thị liền mạch (đợt 0).           */
  function cleanIndexOf(s, w) {
    var set = allWordHanziSet();
    var from = 0;
    while (true) {
      var idx = s.indexOf(w, from);
      if (idx < 0) return -1;
      var prev = idx > 0 ? s.charAt(idx - 1) : "";
      var next = idx + w.length < s.length ? s.charAt(idx + w.length) : "";
      var dirty = false;
      /* vắt qua ranh giới từ: chữ trước + chữ đầu của w, hoặc chữ
         cuối của w + chữ sau, tạo thành từ khác (腾出|自己 -> 出自;
         把|手掌 -> 把手; 车库|存车桩 -> 库存) */
      if (prev && set[prev + w.charAt(0)]) dirty = true;
      if (next && set[w.charAt(w.length - 1) + next]) dirty = true;
      var prev2 = idx > 1 ? s.substr(idx - 2, 2) : "";
      var next2 = idx + w.length + 1 < s.length ? s.substr(idx + w.length, 2) : "";
      var cands = [];
      if (prev) cands.push(prev + w);
      if (next) cands.push(w + next);
      if (prev && next) cands.push(prev + w + next);
      if (prev2) cands.push(prev2 + w); /* 知识+产权: ghép 2 chữ trước */
      if (next2) cands.push(w + next2);
      if (prev2 && next) cands.push(prev2 + w + next);
      if (prev && next2) cands.push(prev + w + next2);
      if (prev2 && next2) cands.push(prev2 + w + next2);
      for (var i = 0; i < cands.length; i++) {
        if (cands[i] !== w && set[cands[i]]) { dirty = true; break; }
      }
      if (!dirty) return idx;
      from = idx + 1;
    }
  }
  var ANTONYM_PAIRS = [["多", "少"], ["大", "小"], ["高", "低"], ["快", "慢"], ["早", "晚"], ["新", "旧"], ["长", "短"], ["远", "近"], ["冷", "热"]];
  /* Bổ ngữ kết quả/phương hướng thường đứng ngay sau động từ — vị
     trí thay từ mà ký tự ngay sau là một trong các chữ này thì rất
     dễ sinh câu sai ngữ pháp (vá 2026-11-24, lỗi "被讨论来"). */
  var COMPLEMENT_AFTER = "来去上下进出回过到完好住开掉着";
  /* Chỉ coi là DANH TỪ khi loại từ có "Danh từ" mà không lẫn
     "Động từ" (dữ liệu có nhiều loại tổ hợp "Danh từ / Động từ"
     — vị trí trong câu không chắc là danh từ nên loại ra). */
  function isNounWord(w) {
    var t = String((w && w.t) || "");
    if (!t) return false;
    if (t.indexOf("Động từ") >= 0 || t.indexOf("động từ") >= 0) return false;
    return t.indexOf("Danh từ") >= 0 || t.indexOf("danh từ") >= 0 || t === "n" || t === "名词";
  }
  var NEG_PATTERNS = [["不是", "是"], ["没有", "有"], ["不会", "会"], ["不能", "能"], ["不喜欢", "喜欢"], ["不想", "想"], ["不知道", "知道"]];
  var PRON_SWAPS = []; /* đổi 他/她 vẫn chỉ đúng người duy nhất trong bài, không làm mệnh đề sai */ /* 我->他: người kể ngôi 3 vẫn chỉ người viết, mệnh đề vẫn đúng */ /* 我们->他们 thường không sai (người được chỉ không đổi qua lời gián tiếp) */
  var DAYPARTS = ["上午", "中午", "下午", "晚上", "早上", "早晨", "夜里", "白天"];
  var DAYWORDS = ["今天", "明天", "昨天", "前天", "后天"];
  var WEEKDAY_CHARS = "一二三四五六日天";
  var CN_DIGITS = "一二三四五六七八九";
  function cnNumValE(tok) {
    var dg = { "一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9, "两": 2 };
    tok = String(tok || "");
    if (tok.length === 1) return tok === "十" ? 10 : (dg[tok] != null ? dg[tok] : null);
    if (tok.length === 2) {
      if (tok.charAt(0) === "十") return dg[tok.charAt(1)] != null ? 10 + dg[tok.charAt(1)] : null;
      if (tok.charAt(1) === "十") return dg[tok.charAt(0)] != null ? dg[tok.charAt(0)] * 10 : null;
      return null;
    }
    if (tok.length === 3 && tok.charAt(1) === "十") return (dg[tok.charAt(0)] != null && dg[tok.charAt(2)] != null) ? dg[tok.charAt(0)] * 10 + dg[tok.charAt(2)] : null;
    return null;
  }
  function mutateCnNumeral(tok) {
    if (!tok || tok.length > 3) return null;
    if (tok.length === 1) {
      if ("一二三四五六七八九十两".indexOf(tok) < 0) return null;
      var pool1 = "一两三四五六七八九十".split("").filter(function (c) { return c !== tok; }); /* trước lượng từ phải dùng 两 (二件/二种/二个 vỡ); 两->二 giữ nguyên giá trị nên cũng loại */
      return pool1;
    }
    var out = [];
    for (var i = 0; i < tok.length; i++) {
      var ch = tok.charAt(i);
      if (CN_DIGITS.indexOf(ch) >= 0) {
        for (var d = 0; d < CN_DIGITS.length; d++) {
          var c2 = CN_DIGITS.charAt(d);
          if (c2 !== ch) {
            var v = tok.slice(0, i) + c2 + tok.slice(i + 1);
            if (v.indexOf("一十") === 0) v = v.slice(1); /* 一十 -> 十, 一十三 -> 十三 */
            if (v !== tok && v.replace(/两/g, "二") !== tok.replace(/两/g, "二") && out.indexOf(v) < 0) out.push(v); /* 两<->二 không đổi giá trị số */
          }
        }
      }
    }
    return out.length ? out : null;
  }
  /* Sinh MỘT câu sai lệch từ câu s của bài: đổi đúng một chi tiết.
     Trả null nếu không đổi được câu nào qua cổng kiểm chứng. */
  var _passageNounsE = {};
  function mutateSentence(s, zh, sentSet, poolAll, rng) {
    /* khung thang đo/khả năng: tăng số vẫn giữ tính đúng
       (一个误解就可能->十个误解就可能; 未必是再多一件->二件) */
    var scalarFrameE = /可能|未必|不必|不用|无需|不一定|至少|至多|超过|不到|允许|许可|准许|最多|不超过|不多于|上限|就能|可以|能够|只要|无论|每当|如果|要是|假如|不是|没有|并非|不曾|从未|不再|没再|并不等于|不等于|每一个|避免|防止|以免|若|难以|无法|很难|不易|当[^。；]{0,40}才|一[个件种条项名位][^。；]{0,16}会|每[一二三四五六七八九十两]|一[分点][^。；]{0,24}就|多一[天次个][^。；]{0,20}就|(^|[，。；])一[件台个种条][^。；]{0,28}(我|就)|不[^。；]{0,16}第[一二三四五六七八九十]+次|没有[^。；]{0,16}第[一二三四五六七八九十]+次|不被|不受[^。；]{0,8}影响|不会被|不能被|不只|不仅|不光|不单|不但|(每天|每次|每回|长期)[^。；]{0,30}(少|多)[^。；，]{0,4}[一二三四五六七八九十两0-9]|(少|多)[^。；，]{0,4}[一二三四五六七八九十两0-9]+(条|个|次|件|本|张|天|分钟|小时|元|块|杯|碗|瓶|口|步|遍|趟)[^。；]{0,24}(就是|等于|相当于|意味着|长期|存钱|积累|省下|节约)|(年|个月|天|周|星期|小时|分钟|日|夜)[^。；]{0,30}(变少|变多|减少|增加|增多|变慢|变快|更少|更多|越来越少|越来越慢|越来越快)|(变少|变多|减少|增加|增多|变慢|变快)[^。；]{0,14}(年|个月|天|周|星期|小时|分钟)|(再等|再过|等|过)[^。；]{0,20}(就好|就行|就可以了|就够了|就够|就来得及|就没问题|就到了)|(分钟|小时|天|个月|年|秒|周|星期)[^。；]{0,8}(就好|就行|就够|就可以了)|(个月|天|年|周|星期|小时|分钟|日|夜)(以后|之后)[^。；]{0,28}(能|可以|基本|已经|渐渐|慢慢|习惯|适应|学会|掌握|分开|变好|好转|稳定|熟悉|熟练)|[一二三四五六七八九十两0-9]+(天|小时|分钟|周|个月|年)[^，。；]{0,4}不[^，。；]{0,10}(就会|便会|就|便)|[一二三四五六七八九十两0-9]+(天|个月|年|周|星期|小时|分钟|日|夜)[^，。；]{0,3}(都|也)?(没|没有|不曾|未曾)/.test(s); /* phủ định: 不是一条->不是三条 vẫn đúng; khung nguyên lý 若…就难以: 一种->二种 vẫn đúng */
    var strategies = shuffle([0, 1, 2, 3, 4, 5], rng);
    for (var si = 0; si < strategies.length; si++) {
      var cand = null;
      var st = strategies[si];
      if (st === 0 && !scalarFrameE) { /* số Ả Rập */
        var m = s.match(/\d+/);
        if (m) {
          var n = parseInt(m[0], 10);
          var alts = n > 1000 ? [n + 1, n - 1, n + 2, n + 5] : [n + 1, n - 1, n + 2, n + 10, n * 2, n + 3];
          alts = alts.filter(function (v) { return v > 0 && v !== n; });
          if (alts.length) cand = s.replace(m[0], String(pickOne(alts, rng)));
        }
      } else if (st === 1 && !scalarFrameE) { /* số Hán + đơn vị */
        var re = /[一二三四五六七八九十两]+(?=[点岁个本张件条只双把杯瓶碗块元角分秒天周月年号楼层路次遍课种样口家间辆班人])/g;
        var mm, toks = [];
        while ((mm = re.exec(s)) !== null) { if (mm[0] !== "十" || s.charAt(mm.index - 1) !== "十") toks.push({ t: mm[0], i: mm.index }); }
        toks = toks.filter(function (x) {
          if (x.t === "一" && "样下共".indexOf(s.charAt(x.i + 1)) >= 0) return false;
          if (s.slice(x.i + x.t.length, x.i + x.t.length + 2) === "点儿") return false; /* 一点儿 cụm cố định: 七点儿/十点儿 không tồn tại trong tiếng Trung */
          if (x.t === "一" && s.charAt(x.i + 1) === "天" && /[，。；：！？]/.test(s.charAt(x.i + 2)) && (x.i === 0 || s.charAt(x.i - 1) === "有" || /[，。；：！？“”]/.test(s.charAt(x.i - 1)))) return false; /* 有一天 kể chuyện là mốc cố định: 有六天 vỡ chức năng mốc thời gian */
          if (x.t === "一" && s.charAt(x.i + 1) === "点" && !/(钟|点半|点钟|上午|下午|晚上|早上|中午|凌晨|现在|几点)/.test(s.slice(Math.max(0, x.i - 4), x.i + 3))) return false; /* 一点 mức độ (举得更高一点): 十点 phá trạng ngữ mức độ; chỉ đổi khi là giờ giấc */
          if (x.i > 0 && s.charAt(x.i - 1) === "另") return false; /* 另一个 cụm cố định: 另十个 không thành cụm */
          if (x.t === "一" && x.i > 0 && "我他她你它".indexOf(s.charAt(x.i - 1)) >= 0 && /^个?人/.test(s.slice(x.i + 1, x.i + 3))) return false; /* chủ ngữ số ít + 一(个)人: đổi thành 九个人 vỡ hòa hợp (我九个人去) */
          if (x.t === "一" && /^(个|名|位)/.test(s.charAt(x.i + 1)) && /(他|她|我|你|它)是$/.test(s.slice(Math.max(0, x.i - 3), x.i))) return false; /* chủ ngữ số ít + 是+一(个)人: đổi thành 三个好人 vỡ hòa hợp (他是三个好人) */
          if (/^(一路|一直|一起|一向|一贯|一律|一再|一连|一气|一口|一心|一意|一手|一脚|一头|一脸|一身)/.test(s.slice(x.i, x.i + 2))) return false; /* cụm cố định 一路/一直/一起: 三路 vỡ cụm */
          if (/^(一肚子|一脑子|一嗓子|一脖子|一腰子|一肠子|一爪子|一蹄子|一样子|一面子|一里子|一日 子|一月子|一性子|一胆子|一法子|一路子|一圈子|一位子|一牌子|一章子|一印子|一格子|一架子|一箱子|一柜子|一篮子|一筐子|一袋子|一包子|一饺子|一丸子|一粽子|一影子)/.test(s.slice(x.i, x.i + 3))) return false;
          if (x.i > 0 && s.charAt(x.i - 1) === "同") return false; /* 同一条 cụm cố định: 同三条 vỡ cụm */
          var mc = s.charAt(x.i + x.t.length);
          if (mc && mc === s.charAt(x.i + x.t.length + 1)) return false; /* lượng từ lặp (一次次) */
          return true;
        });
        if (toks.length) {
          var tk = pickOne(toks, rng);
          var vars = mutateCnNumeral(tk.t);
          if (vars && /[种个]/.test(s.charAt(tk.i + tk.t.length))) vars = vars.filter(function (v) { return v !== "二"; }); /* 二种/二个 không chuẩn, phải 两种/两个 */
          if (vars && s.charAt(tk.i - 1) === "第") vars = vars.filter(function (v) { return v !== "两"; }); /* số thứ tự không dùng 两: 第两次 vỡ (phải 第二次) */
          if (vars && vars.length) cand = s.slice(0, tk.i) + pickOne(vars, rng) + s.slice(tk.i + tk.t.length);
        }
      } else if (st === 2) { /* thời gian: thứ / buổi / ngày */
        var wd = s.match(/(星期|周)([一二三四五六日天])/);
        if (wd) {
          var nd = WEEKDAY_CHARS.split("").filter(function (c) { return c !== wd[2] && !((wd[2] === "天" || wd[2] === "日") && (c === "天" || c === "日")); }); /* 星期天=星期日: đổi vẫn đúng */
          cand = s.replace(wd[0], wd[1] + pickOne(nd, rng));
        } else {
          var dp = (s.indexOf("点") >= 0 || /来得及|也完全|还可以|也行|没问题|赶得上/.test(s)) ? [] : DAYPARTS.filter(function (x) { return s.indexOf(x) >= 0; }); /* buổi học kéo dài chiều→21h: đổi buổi vẫn đúng nếu câu có giờ mốc; X也来得及: buổi sớm hơn càng đúng */
          if (dp.length) {
            var cur = pickOne(dp, rng);
            /* chỉ đổi sang buổi KHÔNG giao nhau (晚上->夜里 vẫn đúng) */
            var DISJOINT = { "上午": ["下午", "晚上"], "下午": ["上午", "晚上", "早上"], "晚上": ["早上", "上午", "下午"], "早上": ["晚上", "下午"], "早晨": ["晚上", "下午"], "夜里": ["早上", "上午"], "中午": ["晚上", "早上"], "白天": ["晚上"] };
            var altsD = DISJOINT[cur] || DAYPARTS.filter(function (x) { return x !== cur; });
            cand = s.replace(cur, pickOne(altsD, rng));
          } else {
            var dw = (/如果|要是|只要|无论|每当|假如/.test(s) || /(今天|明天|后天|今晚|明晚|今早|明早|本周|这周|本月|这个月)[^，。；]{0,4}不[^，。；]{0,10}(就会|便会|就|便)/.test(s)) ? [] : DAYWORDS.filter(function (x) { return s.indexOf(x) >= 0; }); /* khung điều kiện/nguyên lý chung + khung hạn-chót phủ định (今天不做就会拖垮后续: để tới 后天 không làm càng kéo sập — a-fortiori): đổi ngày vẫn đúng */
            if (dw.length) {
              var cur2 = pickOne(dw, rng);
              cand = s.replace(cur2, pickOne(DAYWORDS.filter(function (x) { return x !== cur2; }), rng));
            }
          }
        }
      } else if (st === 3) { /* phủ định / trái nghĩa */
        var done = false;
        for (var ni = 0; ni < NEG_PATTERNS.length && !done; ni++) {
          if (s.indexOf(NEG_PATTERNS[ni][0]) < 0) continue;
          var nidxE = s.indexOf(NEG_PATTERNS[ni][0]);
          /* khung phủ định…而是: bỏ phủ định ở vế trước để lại 而是 mồ
             côi (不是…而是, 没有先搜索，而是… -> 我有先搜索，而是… hỏng) */
          if (s.indexOf("而是") > nidxE) continue;
          if (nidxE > 0 && s.charAt(nidxE - 1) === NEG_PATTERNS[ni][1].charAt(0) && NEG_PATTERNS[ni][0].charAt(1) === NEG_PATTERNS[ni][1].charAt(0)) continue; /* X不X (会不会): bỏ 不 thành 会会 chữ hỏng */
          if (nidxE > 0 && (s.charAt(nidxE - 1) === "并" || s.charAt(nidxE - 1) === "而")) continue; /* 并不是->并是 / 而不是->而是 mồ côi: bỏ 不 sau 并/而 vỡ chữ (并是同一枚硬币) */
          if (NEG_PATTERNS[ni][0] === "没有" && /^.{1,2}(成|进|出|起|下|开|完|好|掉|住|满|到|见|懂|会)/.test(s.slice(nidxE + 2, nidxE + 5))) continue; /* 没有变成->有变成 / 没有掉进->有掉进: 有 + động từ + bổ ngữ kết quả vỡ ngữ pháp (有去/有看 trần vẫn giữ) */
          if (NEG_PATTERNS[ni][0] === "没有" && s.slice(nidxE, nidxE + 10).indexOf("把") >= 0) continue; /* 没有把...->有把... vỡ: 有 không đứng trước cấu trúc 把 (当局有把判断铸成铁板) */
          if (NEG_PATTERNS[ni][0] === "没有") { var _nvE = (byHanziE()[s.substr(nidxE + 2, 2)] || byHanziE()[s.charAt(nidxE + 2)] || [])[0]; if (_nvE && coarseClassE(_nvE).verb && !coarseClassE(_nvE).noun) continue; } /* 没有+động từ -> 有+động từ vỡ (有拆/有来): chỉ bỏ 没 khi sau là danh từ (有人/有事/有时间) */
          if (NEG_PATTERNS[ni][0] === "不是" && nidxE === 0) continue; /* 不是所有人都喜欢 -> 是所有人都喜欢: bỏ 不 đầu câu để lại mảnh thiếu chủ ngữ */
          var _negCand = s.replace(NEG_PATTERNS[ni][0], NEG_PATTERNS[ni][1]);
          if (/(会|能|可以)[^。；]{0,10}只(会|能|可以)/.test(_negCand)) continue; /* bỏ phủ định tạo tự mâu thuẫn (以前会做饭，只会吃 — dấu phẩy giữa hai vế) */
          var _negBadCop = false;
          _negCand.split(/[，。；！？、]/).forEach(function (_cl) {
            var _mCop = _cl.match(/^(但|但是|却|而|可是|可|不过)?是([^，。；]{1,6})$/);
            if (!_mCop || _mCop[2].indexOf("的") >= 0) return;
            var _copW = (byHanziE()[_mCop[2]] || [])[0];
            if (/^(全部|所有|一切|全体|整个)$/.test(_mCop[2]) || (_copW && coarseClassE(_copW).noun)) _negBadCop = true;
          });
          if (_negBadCop) continue; /* bỏ 不 để lại 是+danh từ trần đầu mệnh đề thiếu chủ ngữ (但不是全部->但是全部 vỡ ở v92#50; 是真的/是这样 vẫn giữ) */
          cand = _negCand; done = true;
        }
        if (!done && s.indexOf("喜欢") >= 0 && s.indexOf("不喜欢") < 0) { cand = s.replace("喜欢", "不喜欢"); done = true; }
        if (!done) {
          var ap = shuffle(ANTONYM_PAIRS, rng);
          for (var ai = 0; ai < ap.length && !done; ai++) {
            var ix = cleanIndexOf(s, ap[ai][0]);
            if (ix >= 0 && ap[ai][0].length === 1) {
              var bgA = hanziBigramsE();
              var pvA = ix > 0 ? s.charAt(ix - 1) : "", nxA = s.charAt(ix + 1);
              if ((pvA && bgA[pvA + ap[ai][0]]) || (nxA && bgA[ap[ai][0] + nxA])) continue; /* chữ nằm trong cụm ghép thường gặp (长大) dù ngân hàng không có từ đó */
            }
            if (ix >= 0) { cand = s.slice(0, ix) + ap[ai][1] + s.slice(ix + ap[ai][0].length); done = true; }
          }
        }
      } else if (st === 4) { /* đại từ chủ ngữ ở đầu câu/cụm */
        if (s.indexOf("“") < 0 && !/好朋友|朋友|关系|认识|结婚|合作|见面|聊天|相处|相爱|一起/.test(s) && !/我们|大家|他们|她们/.test(zh)) { /* quan hệ hai chiều (多了一个好朋友) hoặc chủ ngữ tập thể (我们很高兴): đổi 我->他 vẫn đúng */
          for (var pi = 0; pi < PRON_SWAPS.length && !cand; pi++) {
            var from = PRON_SWAPS[pi][0], to = PRON_SWAPS[pi][1];
            var at = -1, scan = 0;
            while (scan < s.length) {
              var f = s.indexOf(from, scan);
              if (f < 0) break;
              var pv = f > 0 ? s.charAt(f - 1) : "";
              if (s.charAt(f + from.length) === "们") { scan = f + 1; continue; } /* 我 trong 我们: đổi thành 他们 vẫn đúng người được chỉ */
              if (f === 0 || pv === "，" || pv === "：" || pv === "；" || pv === "。") { at = f; break; }
              scan = f + 1;
            }
            if (at >= 0) cand = s.slice(0, at) + to + s.slice(at + from.length);
          }
        }
      } else { /* đổi một DANH TỪ trong câu bằng danh từ khác CÙNG BÀI.
         VÁ NGỮ PHÁP 2026-11-24: bản cũ thay cả ĐỘNG từ — "留下" bị
         thay bằng "讨论/提醒" sinh câu sai ngữ pháp "被讨论来 /
         被提醒来" (động từ thay vào không gánh được bổ ngữ 来 theo
         sau). Nay chỉ thay danh từ <-> danh từ (isNounWord), CÙNG
         độ dài ký tự, và vị trí thay không đứng ngay trước bổ ngữ
         kết quả/phương hướng (COMPLEMENT_AFTER). */
        var inS = wordsInSentenceE(s, poolAll && poolAll.length ? Number(poolAll[0].hsk) : 0).filter(function (w) {
          return isNounWord(w) && cleanIndexOf(s, String(w.h)) >= 0 && !/^(所在|之处|之下|之上|之中|之内|之外|之间|之一|所)$/.test(String(w.h)); /* từ cấu trúc vị trí: 我所在城市 đổi 所在->电网 vỡ câu */
        });
        if (inS.length) {
          var w0 = pickOne(inS, rng);
          var zhKey = hashStr(zh);
          var passageNouns = _passageNounsE[zhKey];
          if (!passageNouns) {
            passageNouns = wordsInSentenceE(zh, poolAll && poolAll.length ? Number(poolAll[0].hsk) : 0).filter(isNounWord);
            _passageNounsE[zhKey] = passageNouns;
          }
          /* chỉ đổi danh từ cùng loại ngữ nghĩa: 心里 (nơi chốn) ->
             以前 (thời gian) vẫn thành câu đúng (把以前的担心都说了) */
          function nounTypeE(h) {
            if (isTimeWord(h)) return "time";
            if (/^(当初|此刻|此时|年终|岁末|年中|前年|后年|大前年|大后年|上周|本周|下周|上月|本月|下月|上个月|下个月|上星期|下星期|年初|年底|年末|月初|月末|周末|周一|周二|周三|周四|周五|周六|周日|星期一|星期二|星期三|星期四|星期五|星期六|星期日|星期天|礼拜一|礼拜二|礼拜三|礼拜四|礼拜五|礼拜六|礼拜天|礼拜日|元旦|春节|元宵|清明|端午|中秋|国庆|圣诞|新年|除夕|凌晨|傍晚|黄昏|清晨|深夜|半夜|午夜|正午|黎明|拂晓|破晓|日出|日落|春季|夏季|秋季|冬季|春夏|秋冬|星期|礼拜|周)$/.test(h)) return "time"; /* 前年/星期 bị xếp thing -> 前年书/星期里的电影 vỡ cụm */
            if (/^(全球|地球|月球|星球|房子|屋子|院子|园子|林子|村子|镇子|寨子|铺子|摊子|馆子|池子|家庭|家族|家乡|老家|大学|中学|小学|学府|学堂|学馆|学舍|学宫|学苑|学园|学区|银行|商行|车行|船行|货行|港口|门口|窗口|路口|街口|巷口|洞口|山口|河口|海口|湖口|江口|渡口|关口|隘口|卡口|出口|入口|进口|村口|镇口|城口|桥口|路上|车上|船上|飞机上|火车上|地铁上|公交车上|出租车上|摩托车上|自行车上|桌上|床上|墙上|地上|天上|海上|山上|桥上|楼上|房上|屋上|树上|花上|草上|木上|石上|金上|水上|火上|土上|风上|雷上|电上|光上|暗上|影上|梦上|幻上|虚上|实上|真上|假上|正上|邪上|善上|恶上|美上|丑上|好上|坏上|对上|错上|是上|非上|有上|无上|生上|死上|存上|亡上|兴上|衰上|盛上|败上|胜上|负上|赢上|输上|得上|失上|来上|去上|往上|返上|进上|退上|上上|下上|左上|右上|前上|后上|里上|外上|内上|中上|间上|旁上|边上|角上|顶上|底上|头上|尾上|首上|末上|始上|终上|初上|终上)$/.test(h)) return "place"; /* 全球/房子/大学/银行/港口/路上 không phải danh từ vật: 对批评的全球/白色的港口/足球我的箱子 vỡ */
            if (/^(桌子|椅子|帽子|鞋子|袜子|裤子|裙子|杯子|瓶子|盒子|盘子|筷子|勺子|刀子|镜子|梳子|刷子|剪子|绳子|钉子|锤子|锯子|斧子|梯子|棍子|鞭子|哨子|笛子|棋子|珠子|豆子|种子|叶子|果子|桃子|李子|杏子|枣子|栗子|柿子|橘子|柚子|点子|胡子|脑子|肚子|鼻子|脖子|嗓子|腰子|肠子|爪子|蹄子|样子|面子|里子|日子|月子|性子|胆子|法子|路子|圈子|位子|牌子|章子|印子|格子|架子|箱子|柜子|篮子|筐子|袋子|包子|饺子|丸子|粽子|影子)$/.test(h)) return "thing"; /* 子 chỉ vật (点子/胡子/桌子): 胡子就只能相信 vỡ nghĩa */
            if (/^(身体|媒体|气体|液体|固体|物体|尸体|字体|简体|繁体)$/.test(h)) return "thing";
            if (POSITION_SET[h] || /[里中外内边旁间处所场馆店院校站港城市镇村国省区街路桥楼房屋室厅园山河湖海岛林田厂]$/.test(h)) return "place"; /* nơi chốn xét trước người: 社区/小区/工厂 không bị gloss kéo thành người */
            if (personLikeE(h)) return "person"; /* thống nhất với personLikeE (ngoại lệ 子/机 + gloss): 狮子/担子/手机 không còn là "người" */
            return "thing";
          }
          var type0 = nounTypeE(String(w0.h));
          /* từ thay phải là từ NGOÀI bài: từ mượn trong bài có thể
             vẫn đúng (大小->办法: bài khen 办法 nên câu vẫn đúng);
             từ ngoài bài đưa chi tiết lạ vào -> sai rõ ràng */
          var syn0 = synRankE(w0);
          /* ABSTRACT_HEAD_E hoisted to file scope (round 108b) */ /* +nội dung văn bản + tổ chức + lượng/tiền: 一本信息/一本数字/一本规模 vỡ, 把政府放在桌子上 vỡ */
          var abs0 = !!ABSTRACT_HEAD_E[String(w0.h)]; /* khe trừu tượng (对批评的看法): từ thay phải trừu tượng cùng loại, 鲜花/全球 vỡ */
          var ORDINAL_TIME_E = { "最后":1, "最初":1, "首先":1, "其次":1, "然后":1, "后来":1, "以前":1, "以后":1, "现在":1, "过去":1, "将来":1, "未来":1, "从前":1, "当时":1, "那时":1, "这时":1, "同时":1, "最近":1, "平时":1, "平常":1, "日常":1, "之前":1, "之后":1, "先前":1, "日前":1, "近日":1, "近来":1, "目前":1, "如今":1, "这会儿":1 };
          var ordSlot = !!ORDINAL_TIME_E[String(w0.h)]; /* từ thời gian thứ tự/diễn ngôn: 最后->学期, 以前->节日 vỡ cụm */
          var GENERIC_NOUN_E = { "东西":1, "事情":1, "事":1, "问题":1, "情况":1, "方面":1, "地方":1, "人":1, "话":1, "办法":1, "方法":1, "方式":1, "原因":1, "结果":1, "过程":1, "内容":1, "形式":1, "活动":1, "工作":1, "生活":1, "社会":1, "世界":1, "时间":1, "关系":1, "影响":1, "作用":1, "意义":1, "价值":1, "水平":1, "程度":1, "状态":1, "条件":1, "环境":1, "系统":1, "结构":1, "功能":1, "特点":1, "特征":1, "性质":1, "类型":1, "种类":1, "部分":1, "时候":1, "玩意儿":1, "家伙":1, "方面":1 };
          var TIME_NEAR_E = { "以前|平时":1, "平时|以前":1, "以前|过去":1, "过去|以前":1, "平时|平常":1, "平常|平时":1, "现在|目前":1, "目前|现在":1, "现在|如今":1, "如今|现在":1, "今天|今日":1, "今日|今天":1, "明天|明日":1, "明日|明天":1, "昨天|昨日":1, "昨日|昨天":1, "晚上|夜里":1, "夜里|晚上":1, "早上|早晨":1, "早晨|早上":1, "以后|后来":1, "后来|以后":1, "以前|从前":1, "从前|以前":1, "从前|过去":1, "过去|从前":1, "当时|那时":1, "那时|当时":1, "最近|近来":1, "近来|最近":1, "今年|本年":1, "本年|今年":1, "明年|来年":1, "来年|明年":1, "去年|上年":1, "上年|去年":1, "以前|先前":1, "先前|以前":1, "以后|之后":1, "之后|以后":1, "以前|之前":1, "之前|以前":1 };
          var novelNouns = (poolAll || []).filter(function (w) {
            var h = String(w.h || "");
            if (GENERIC_NOUN_E[h]) return false; /* danh từ bao hàm (东西 thay 电影): câu thay vẫn đúng theo bài */
            if (/^(家人|亲人|长辈|晚辈|孩子|儿童|老人|年轻人|成年人|男人|女人|男孩|女孩|学生|同学|朋友|邻居|客人|顾客|观众|读者|听众|小朋友|小孩|小孩子|青少年|少年|青年|大人|娃娃|宝宝|伙伴|同伴|群众|居民|市民|师生|员工|大众|公众|众人|人们|小伙子|小姑娘)$/.test(h) && type0 === "person") return false; /* danh từ bao hàm người (爸爸->家人): câu thay vẫn đúng */
            if (type0 === "person" && semShareE(w, w0) >= 1) return false;
            if (TIME_NEAR_E[String(w0.h) + "|" + h]) return false; /* từ thời gian gần nghĩa (以前->平时): câu thay vẫn đúng */
            var MUT_NEAR_E = { "地方|情形":1, "情形|地方":1, "情况|情形":1, "情形|情况":1, "状况|情形":1, "情形|状况":1, "情况|状况":1, "状况|情况":1, "地方|场合":1, "场合|地方":1, "场合|情形":1, "情形|场合":1, "环境|情形":1, "情形|环境":1, "问题|情况":1, "情况|问题":1, "办法|方法":1, "方法|办法":1, "方式|方法":1, "方法|方式":1, "原因|理由":1, "理由|原因":1, "结果|后果":1, "后果|结果":1 };
            if (MUT_NEAR_E[String(w0.h) + "|" + h]) return false; /* cặp danh từ gần nghĩa (地方->情形): câu thay vẫn đúng theo bài */
            if (semShareE(w, w0) >= 2) return false; /* từ thay cùng trường nghĩa sâu với từ gốc: câu thay dễ vẫn đúng */
            var DAYW_E = { "今天":1, "明天":1, "昨天":1, "前天":1, "后天":1, "今日":1, "明日":1, "昨日":1 };
            var DAYP_E = { "上午":1, "中午":1, "下午":1, "晚上":1, "早上":1, "早晨":1, "夜里":1, "白天":1, "凌晨":1, "傍晚":1 };
            if ((DAYW_E[String(w0.h)] && DAYP_E[h]) || (DAYP_E[String(w0.h)] && DAYW_E[h])) return false; /* thu hẹp thời gian (今天->上午) giữ nguyên tính đúng của câu trạng thái */
            var VAGUE_TIME_E = { "最近":1, "近来":1, "近日":1, "日前":1, "现在":1, "目前":1, "如今":1, "这会儿":1, "平时":1, "平常":1, "日常":1 };
            if (!!VAGUE_TIME_E[h] !== !!VAGUE_TIME_E[String(w0.h)]) return false; /* từ thời gian mơ hồ (夏天->最近): câu thay vẫn đúng theo bài */
            var SEASON_E = { "春天":1, "夏天":1, "秋天":1, "冬天":1, "春季":1, "夏季":1, "秋季":1, "冬季":1 };
            if ((SEASON_E[String(w0.h)] && DAYP_E[h]) || (DAYP_E[String(w0.h)] && SEASON_E[h])) return false; /* mùa <-> buổi: thu hẹp thời gian giữ tính đúng */
            var GENERIC_T101 = { "以后":1, "将来":1, "今后":1, "未来":1, "之后":1, "后来":1, "过去":1, "以前":1, "从前":1, "之前":1, "先前":1 };
            if (GENERIC_T101[String(w0.h)] && (SEASON_E[h] || DAYP_E[h] || DAYW_E[h] || /^(今年|明年|去年|本月|下个月|上个月|这周|下周|上周|周末|星期[一二三四五六日天])$/.test(h))) return false; /* thu hẹp thời gian chung -> cụ thể vẫn đúng (以后我们都要多照顾妈妈 -> 春天) */
            if (syn0 && w.entry_id && syn0[String(w.entry_id)] != null && syn0[String(w.entry_id)] <= 8) return false; /* từ thay là đồng nghĩa gần (大小->号码) thì câu vẫn đúng */
            if (type0 === "thing" && !!ABSTRACT_HEAD_E[h] !== abs0) return false; /* trừu tượng đổi trừu tượng, cụ thể đổi cụ thể (看法->鲜花, 书->看法 đều vỡ) */
            if (ordSlot && !ORDINAL_TIME_E[h]) return false; /* 最后/以前 chỉ đổi trong nhóm thứ tự (最后->学期 vỡ) */
            if (!ordSlot && ORDINAL_TIME_E[h]) return false; /* từ thứ tự làm tân ngữ/bổ nghĩa vỡ (读最后 thiếu danh từ đầu ngữ) */
            return isNounWord(w) && h.length === String(w0.h).length && h !== String(w0.h) && zh.indexOf(h) < 0 && nounTypeE(h) === type0;
          });
          var inPassage = novelNouns.length ? novelNouns : passageNouns.filter(function (w) {
            var h = String(w.h || "");
            if (GENERIC_NOUN_E[h]) return false;
            var VAGUE_T93 = { "最近":1, "近来":1, "近日":1, "日前":1, "现在":1, "目前":1, "如今":1, "这会儿":1, "平时":1, "平常":1, "日常":1 };
            if (!!VAGUE_T93[h] !== !!VAGUE_T93[String(w0.h)]) return false; /* đường dự phòng mượn từ trong bài cũng phải qua cổng mơ hồ (现在->下午: bài có 下午六点回家 nên mệnh đề vẫn đúng) */
            var DAYP_T93 = { "上午":1, "中午":1, "下午":1, "晚上":1, "早上":1, "早晨":1, "夜里":1, "白天":1, "凌晨":1, "傍晚":1 };
            if (DAYP_T93[h] && new RegExp(h + "[一二三四五六七八九十]+点").test(zh)) return false; /* buổi được bài neo giờ (下午六点回家): đổi sang buổi đó vẫn đúng */
            if (TIME_NEAR_E[String(w0.h) + "|" + h]) return false;
            if (/^(以后|将来|今后|未来|之后|后来|过去|以前|从前|之前|先前)$/.test(String(w0.h)) && /^(春天|夏天|秋天|冬天|春季|夏季|秋季|冬季|上午|中午|下午|晚上|早上|早晨|夜里|白天|凌晨|傍晚|今天|明天|昨天|前天|后天|今年|明年|去年|本月|下个月|上个月|这周|下周|上周|周末|星期[一二三四五六日天])$/.test(h)) return false; /* thu hẹp thời gian chung ở đường dự phòng cũng giữ tính đúng */
            if (type0 === "thing" && !!ABSTRACT_HEAD_E[h] !== abs0) return false; /* đường dự phòng cũng qua cổng trừu tượng */
            if (ordSlot && !ORDINAL_TIME_E[h]) return false;
            if (!ordSlot && ORDINAL_TIME_E[h]) return false; /* đường dự phòng cũng chặn từ thứ tự ngoài khe thứ tự */
            return h.length === String(w0.h).length && h !== String(w0.h) && s.indexOf(h) < 0 && nounTypeE(h) === type0;
          });
          if (inPassage.length) {
            var ix2 = cleanIndexOf(s, String(w0.h));
            var candList = shuffle(inPassage.slice(), rng);
            for (var ci2 = 0; ci2 < candList.length && ci2 < 8 && !cand; ci2++) {
              var w2 = candList[ci2];
              if (ix2 < 0 || COMPLEMENT_AFTER.indexOf(s.charAt(ix2 + String(w0.h).length)) >= 0) break;
              var h2 = String(w2.h);
              var pv2 = ix2 > 0 ? s.charAt(ix2 - 1) : "", nx2 = s.charAt(ix2 + String(w0.h).length);
              var bg2 = hanziBigramsE();
              var okL2 = !/[\u4e00-\u9fff]/.test(pv2) || bg2[pv2 + h2.charAt(0)]; /* bigram biên trái phải có thật (我电网城市: 网城 không có) */
              var okR2 = !/[\u4e00-\u9fff]/.test(nx2) || bg2[h2.charAt(h2.length - 1) + nx2];
              var mwM2 = /[一二三四五六七八九十几每这那]([台辆架艘匹头棵朵粒颗滴幅篇首扇座栋间所家户名位本张条只件把瓶杯碗双对种项场次套副段节门句封份群批排队班层股丝阵顿回口面根块片枝株届期轮])([新旧大小好长短高低宽窄厚薄粗细圆方扁软硬轻重贵便宜漂亮好看干净整洁舒服暖和凉快结实耐用时髦流行买刚昨天前最更很非常特别比较十分相当尤其格外有点有些儿的色式型号款白黑红黄蓝绿紫粉灰棕金银]{0,6})$/.exec(s.slice(0, ix2));
              var okM2 = !mwM2 || (h2.length === 1 ? hanziBigramsE()[mwM2[1] + h2] : hanziTrigramsE()[mwM2[1] + h2.substr(0, 2)]); /* lượng từ chi phối cả cụm danh từ (那件白色的饺子 vỡ): cửa sổ định ngữ tới 6 ký tự gồm 色, đòi trigram lượng từ + danh từ có thật */
              var okC2 = !(mwM2 && /[白黑红黄蓝绿紫粉灰棕金银]/.test(mwM2[2] || "") && (ABSTRACT_HEAD_E[h2] || nounTypeE(h2) !== "thing")); /* định ngữ màu + trừu tượng/nơi chốn vỡ (白色的事件/长期/港口) */
              var clauseAfter2 = s.slice(ix2 + String(w0.h).length).split(/[，。；：！？]/)[0];
              var BODY108 = /^(身体|心里|心中|心头|头|眼睛|肚子|腿|手|脚|背|腰|胃|心|脑子|精神|心情|情绪|脸色|表情|呼吸|心跳|血压|体温|食欲|睡眠|记忆|体力|精力|嗓子|喉咙|肩膀|脖子|胳膊|手指|膝盖)$/; /* chỉ bộ phận mang được vị ngữ mệt/cảm xúc: 舌头/头发/牙齿疲倦 vỡ */
              var psychSlot2 = BODY108.test(String(w0.h)) || /(疲倦|着急|累|困|饿|渴|疼|晕|慌|难过|伤心|生气|害怕|紧张|开心|高兴|快乐|幸福|满意|舒服|担心|放心|激动|感动|兴奋|郁闷|烦躁|焦虑|恐惧|惊讶|吃惊|害羞|惭愧|后悔|羡慕|嫉妒|怀念|想念|思念|感激|感谢|佩服|欣赏|珍惜|骄傲|自豪|自卑|内疚|委屈|无奈|无聊|寂寞|孤独|安心|平静|压抑|轻松|愉快)/.test(clauseAfter2);
              var okP2 = !psychSlot2 || personLikeE(h2) || BODY108.test(h2); /* chủ ngữ thân thể/tâm lý + vị ngữ cảm xúc: nơi chốn không mệt/sốt ruột được (身体->门口, 心里->初中 vỡ) */
              var nextW2 = (byHanziE()[s.substr(ix2 + String(w0.h).length, 2)] || [])[0] || (byHanziE()[s.substr(ix2 + String(w0.h).length, 1)] || [])[0];
              var okT2 = !(nounTypeE(h2) === "time" && /[\u4e00-\u9fff]/.test(pv2) && /[\u4e00-\u9fff]/.test(nx2) && nx2 !== "的" && nextW2 && isNounWord(nextW2)); /* từ thời gian bổ nghĩa trần trong cụm danh từ không có 的 vỡ (有前年书); đầu mệnh đề làm trạng ngữ/chủ ngữ thì giữ */
              var prev2V = ix2 >= 2 ? s.slice(ix2 - 2, ix2) : "";
              var CHANGEV108 = /^(提高|降低|增加|减少|增强|减弱|改善|恶化|提升|下降|上升|增长|扩大|缩小|加强|削弱|加深|减轻|加重|缓解|加剧|促进|阻碍|推动|抑制|控制|限制|放宽|收紧|放松|缓和|激化|深化|优化)$/;
              var gradable2 = /^(质量|水平|成绩|分数|效率|认识|意识|能力|技能|素质|修养|觉悟|警惕|速度|温度|价格|产量|收入|效益|利润|标准|要求|门槛|档次|规格|等级|级别|层次|境界|品味|格调|声誉|知名度|影响力|竞争力|生产力|战斗力|凝聚力|执行力|领导力|创造力|想象力|记忆力|注意力|观察力|理解力|表达力|沟通力|协调力|组织力|管理力|决策力|判断力|分析力|概括力|逻辑力|推理力|计算力|阅读力|写作力|程度|数量|数目|金额|规模|范围|比例|比重|份额|含量|浓度|密度|强度|硬度|湿度|亮度|清晰度|准确度|精确度|灵敏度|满意度|幸福感|安全感|获得感|参与感|认同感|归属感|责任感|使命感|荣誉感|成就感)$/.test(h2);
              var strictV2 = /^(提高|降低|提升|下降|上升|增长)$/.test(prev2V) || /(提高|降低|提升|下降|上升|增长)/.test(clauseAfter2);
              var okV2 = !(CHANGEV108.test(prev2V) || /(提高|降低|增加|减少|增强|减弱|改善|恶化|提升|下降|上升|增长|扩大|缩小|加强|削弱|加深|减轻|加重|缓解|加剧|促进|阻碍|推动|抑制|控制|限制|放宽|收紧|放松|缓和|激化|深化|优化)/.test(clauseAfter2)) || gradable2 || (!strictV2 && hanziTrigramsE()[prev2V.charAt(1) + h2.substr(0, 2)]); /* động từ thay đổi chọn danh từ đo được: 生活想法却提高了/生活困难却提高了 vỡ collocation (提高想法/提高困难 không kết hợp; trigram chéo 高困难 không cứu được nhóm 提高) */
              var okN2 = !(/[\u4e00-\u9fff]/.test(nx2) && nx2 !== "的" && nextW2 && isNounWord(nextW2)) || hanziTrigramsE()[h2.slice(-2) + nx2]; /* bổ nghĩa trần trong cụm danh từ: cụm ghép phải có thật (手套书/理念书/本子书 vỡ dù bigram biên qua) */
              var clauseInit2 = ix2 === 0 || /[，。；：！？“”]/.test(pv2);
              var frameSlot2 = clauseInit2 && nextW2 && !ORDINAL_TIME_E[String(nextW2.h)] && (personLikeE(String(nextW2.h)) || isNounWord(nextW2)); /* chủ ngữ đứng trước hậu tố thứ tự (演出以前): không phải khe khung trạng ngữ */
              var okF2 = !frameSlot2 || nounTypeE(h2) === "place" || nounTypeE(h2) === "time" || /^(马上|立刻|立即|顿时|忽然|突然|渐渐|慢慢|悄悄|偷偷|默默|静静|轻轻|重重|深深|浅浅|远远|近近|高高|低低|长长|短短|宽宽|窄窄|粗粗|细细|圆圆|方方|扁扁|软软|硬硬)$/.test(h2); /* khe khung đầu mệnh đề (路上我的箱子): từ vật tạo hai chủ ngữ dính (足球我的箱子 vỡ) */
              var okL3 = s.slice(ix2 - 2, ix2) !== "里的" || (h2.length === 1 ? hanziBigramsE()["里" + h2] : hanziTrigramsE()["里" + h2.substr(0, 2)]); /* nội dung trong 里的 phải hợp chứa (电视里的小时/天气 vỡ) */
              var okC3 = s.slice(ix2 + String(w0.h).length, ix2 + String(w0.h).length + 2) !== "里的" || (nounTypeE(h2) !== "time" && !ABSTRACT_HEAD_E[h2]); /* khe chứa trước 里的: thời gian/trừu tượng không chứa được (星期里的电影 vỡ) */
              var beforeSlot2 = s.slice(Math.max(0, ix2 - 8), ix2);
              var QUANT_E2 = /^(大量|少量|许多|很多|众多|少数|多数|全部|所有|一切|任何|每个|每种|各种|各类|各式|各样|诸多|若干|一些|一点|一点儿|几分|几成|半数|大半|大部|大部分|绝大部分|绝大多数)$/;
              var DIRREG_E2 = /^(北方|南方|东方|西方|中方|前方|后方|上方|下方|左方|右方|内方|外方|对方|双方|单方|多方|各方|我方|敌方|友方|甲方|乙方|官方|军方|警方|校方|院方|地域|地带|地段|地盘|领地|领土|疆域|疆土|地界|边界|边境|边疆|内地|外地|本地|当地|异地|各地|全国|全省|全市|全县|全镇|全村|全世界|全中国|全地球|全宇宙|全天下|东边|西边|南边|北边|东面|西面|南面|北面|东头|西头|南头|北头|东部|西部|南部|北部|中部|东北|西北|东南|西南|华北|华南|华东|华西|华中|江南|江北|塞北|岭南|关外|关内|海外|国外|国内|城里|城外|乡下|农村|城市|郊区|市区|县城|乡镇|村庄|村子|镇子|寨子)$/;
              var DISEASE_E2 = /^(疾病|传染病|病毒|细菌|癌症|肿瘤|炎症|感染|中毒|病菌|病原体|病原|疫情|流感|感冒|肺炎|肝炎|胃炎|肠炎|咽炎|鼻炎|气管炎|支气管炎|关节炎|皮肤病|心脏病|糖尿病|高血压|低血压|贫血|过敏|哮喘|失眠|头痛|头疼|腹泻|便秘|发烧|咳嗽|伤口|创伤|骨折|扭伤|擦伤|烧伤|烫伤|冻伤|晒伤|咬伤|刺伤|刀伤|枪伤|内伤|外伤|重伤|轻伤|新伤|旧伤|伤病|伤残|残疾|残障|缺陷|病人|患者|伤员|病房|病床|病历|病症|症状|病因|病根|病灶|病变|病情|病况)$/;
              var EVENT_E2 = /^(运动会|会议|比赛|考试|活动|节目|演出|表演|竞赛|测验|测试|检查|调查|研究|讨论|座谈|讲座|报告|演讲|发言|讲话|致辞|开幕|闭幕|开幕式|闭幕式|颁奖|颁奖典礼|毕业典礼|开学典礼|婚礼|葬礼|典礼|仪式|庆典|晚会|舞会|聚会|派对|宴会|酒会|茶会|座谈会|研讨会|交流会|分享会|发布会|记者会|听证会|论证会|评审会|答辩会|开题会|结题会|验收会|鉴定会|评估会)$/;
              var holdSlot2 = /(拿|取|带|借|还|买|卖|送|递|交|扔|丢|捡|拾|抓|握|捏|拧|举|抬|扛|抱|扶|拉|推|拖|拽|扯|撕|剪|切|割|砍|劈|捅|刺|扎|戳|砸|摔)/.test(beforeSlot2);
              var checkSlot2 = /(检查|查看|查阅|查验|审查|审核)/.test(beforeSlot2);
              var WEATHER_E3 = /^(气温|温度|天气|气候|湿度|气压|风向|风速|雨量|雪量|日照|紫外线|能见度|温差|风|雨|雪|霜|露|雾|云|雷|电|冰雹|台风|暴雨|暴雪|寒潮|热浪|沙尘暴|龙卷风|海啸|泥石流|雪崩|干旱|洪水|洪灾|旱灾|水灾|火灾|地震|灾害|灾难|灾情|空气|空气质量|体感|四季|季节|春天|夏天|秋天|冬天|春季|夏季|秋季|冬季)$/;
              var okHold2 = !holdSlot2 || ((nounTypeE(h2) === "thing" && !ABSTRACT_HEAD_E[h2] && !EVENT_E2.test(h2) && !DISEASE_E2.test(h2) && !DIRREG_E2.test(h2) && !QUANT_E2.test(h2) && !WEATHER_E3.test(h2) && !ORDINAL_TIME_E[h2] && !/[率比度量额价力声感味影]$/.test(h2) && !/^(脚印|手印|指纹|指印|足迹|痕迹|印记|影子|倒影|背影|身影|人影|电影|电视剧|动画|视频|录像|录音|广播|新闻|广告|气味|味道|香味|臭味|声音|响声|笑声|哭声|歌声|掌声|雷声|风声|雨声|水声)$/.test(h2)) || (personLikeE(h2) && /(抱|扶|拉|推|拖|拽|扯|抓|带|送)/.test(beforeSlot2))); /* động từ cầm/nắm chỉ nhận vật hữu hình: 拿错传染病/拿错运动会 vỡ chọn lựa */
              var okCheck2 = !checkSlot2 || !(nounTypeE(h2) === "time" || ORDINAL_TIME_E[h2] || DIRREG_E2.test(h2) || QUANT_E2.test(h2) || /^(干旱|洪水|洪灾|旱灾|水灾|火灾|地震|台风|暴雨|暴雪|冰雹|霜冻|寒潮|热浪|沙尘暴|龙卷风|海啸|泥石流|雪崩|灾害|灾难|灾情)$/.test(h2)); /* động từ kiểm tra không nhận thời gian/khu vực/lượng từ: 检查地域/检查当初/检查大量 vỡ */
              var okO2 = okHold2 && okCheck2;
              var readSlot2 = /(读|阅读|朗读|背诵|默读|诵读|研读|通读|精读|细读|翻阅)[^，。；]{0,3}$/.test(beforeSlot2);
              var READABLE_E2 = /^(书|报|信|文章|小说|故事|课文|教材|词典|字典|杂志|报纸|新闻|消息|信息|资料|材料|数据|数字|名单|清单|目录|广告|标语|口号|诗歌|诗|散文|日记|笔记|记录|邮件|短信|留言|评论|法律|法规|规定|规则|制度|政策|文件|通知|公告|声明|报告|合同|协议|条约|章程|条例|办法|方案|计划|总结|论文|作文|课本|生词|单词|词语|句子|段落|章节|篇章|文字|汉字|拼音|符号|字母|内容|说明|介绍|简介|标题|题目|问题|答案|例子|例句|短文|短语|成语|谚语|歌词|台词|对白|对话|独白|旁白|字幕|封面|索引|附录|序言|前言|后记|正文|全文|原文|译文|版本|画册|图册|图集|地图|图表|表格|名册|课程表|时间表|菜单|菜谱|药方|处方|病历|档案|公文|证件|证书|文凭|执照|护照|签证|票据|发票|收据|借条|欠条|申请书|感谢信|推荐信|公开信|家书|遗书|遗嘱|请假条|成绩单|账单|订单|单据|凭证|证据|笔录|笔记本|日记本|备忘录|通讯录|名片|卡片|明信片|贺卡|请柬|启事|海报|传单|说明书|黑板报|墙报|日报|晚报|周报|月报|年报|年鉴|月刊|季刊|特刊|专栏|栏目|版面|频道)$/;
              var okR3 = !readSlot2 || READABLE_E2.test(h2) || /[书报刊信文章篇册卷志稿]$/.test(h2) || hanziTrigramsE()[beforeSlot2.slice(-1) + h2.substr(0, 2)]; /* động từ đọc chỉ nhận vật đọc được: 读物质/读田径 vỡ chọn lựa */
              var mediaCont2 = /(电视|电影|广播|收音机|报纸|杂志|手机|电脑|网络|网站|视频|录像|照片|图片|小说|新闻|广告|节目)里的$/.test(s.slice(Math.max(0, ix2 - 6), ix2));
              var MEDIA_OK_E2 = /^(新闻|消息|信息|内容|文章|文字|故事|节目|广告|画面|声音|音乐|歌曲|视频|照片|图片|电影|电视剧|动画|角色|情节|场景|风景|比赛|运动|体育|活动|表演|演出|舞蹈|游戏|动物|人物|风光|景色|主持人|演员|记者|嘉宾|观众|歌手|明星|运动员|选手|教练|裁判|英雄|建筑|街道|汽车|飞机|火车|轮船|山水|花草|树木|景物|景象|景致|风貌|风采|风情|风俗)$/;
              var MEDIA_BLOCK_E2 = /^(人力|物力|财力|精力|体力|脑力|智力|物质|田径|疾病|传染病|病毒|细菌|癌症|肿瘤|炎症|法规|天气|体质|体格|体重|身高|年龄|性别|民族|国籍|味道|气味|香味|臭味|口感|质感|触感|听感|观感|手感|香气|臭气|腥气)$/;
              var okM3 = !mediaCont2 || personLikeE(h2) || MEDIA_OK_E2.test(h2) || (!ABSTRACT_HEAD_E[h2] && !MEDIA_BLOCK_E2.test(h2) && !QUANT_E2.test(h2) && nounTypeE(h2) === "thing"); /* nội dung trong phương tiện truyền thông phải xem/nghe được: 电视里的人力/天气 vỡ */
              var prevW2 = (byHanziE()[s.slice(Math.max(0, ix2 - 2), ix2)] || [])[0] || (byHanziE()[pv2] || [])[0];
              var okO3 = ordSlot || !(prevW2 && coarseClassE(prevW2).verb) || (nounTypeE(h2) !== "time" && !ORDINAL_TIME_E[h2]); /* tân ngữ động từ nói chung không nhận từ thời gian/thứ tự (读明天/读最后 vỡ); khe thứ tự (演出以前->以后) đổi trong nhóm thứ tự là chủ đích */
              var POSITION_E3 = /^(旁边|前面|后面|上面|下面|左边|右边|中间|里边|外边|东边|西边|南边|北边|前边|后边|上边|下边|左面|右面|东面|西面|南面|北面|里面|外面|对面|斜对面|正对面|侧面|正面|背面|反面|底面|顶面|表面|上头|下头|里头|外头|前头|后头|左头|右头|东头|西头|南头|北头|上端|下端|前端|后端|左端|右端|东端|西端|南端|北端|上部|下部|前部|后部|左部|右部|东部|西部|南部|北部|中部|上侧|下侧|前侧|后侧|左侧|右侧|东侧|西侧|南侧|北侧|上层|下层|前层|后层|左层|右层|东层|西层|南层|北层|路上|路上|路上|路上|路上|路上|路上|路上|路上|路上|路上|路上|路上|路上|路上|路上|门口|大门|正门|后门|侧门|边门|小门|铁门|木门|玻璃门|旋转门|自动门|电动门|卷帘门|防盗门|防火门|安全门|逃生门|消防门|电梯门|车门|房门|校门|院门|厂门|店门|馆门|站门|港门|城门|国门|家门|山门|寺门|庙门|宫门|殿门|楼门|厅门|室门|屋门|洞门|窗门|帘门|纱门|网门|栅门|栏门|篱门|墙门|园门|场门)$/;
              var REASON_E3 = /^(理由|原因|目的|借口|动力|动机|缘故|原由|事由|情由|因由|来由|起因|诱因|动因|成因|病因|死因|败因|胜因|祸因|主因|次因|内因|外因|远因|近因)$/;
              var SOUND_E3 = /^(声音|响声|笑声|哭声|歌声|掌声|雷声|风声|雨声|水声|脚步声|敲门声|电话声|铃声|钟声|鼓声|琴声|笛声|哨声|炮声|枪声|爆炸声|轰鸣声|咆哮声|怒吼声|尖叫声|呐喊声|欢呼声|喝彩声|音量|音调|音色|音乐|歌曲|旋律|节奏|乐曲|曲子|调子|腔调|语调|声调|嗓音|噪音|杂音|回音|回声|动静|声响|音响|音效|音质|音高|音强|音长|音符|乐器|钢琴|小提琴|大提琴|吉他|笛子|箫|笙|琴|筝|琵琶|二胡|扬琴|古筝|古琴|编钟|鼓|锣|钹|铃|钟)$/;
              var TASTE_E3 = /^(味道|气味|香味|臭味|口感|滋味|风味|韵味|情味|趣味|意味|品味|回味|余味|辣味|甜味|酸味|苦味|咸味|鲜味|香气|臭气|腥气|汤|茶|酒|咖啡|牛奶|豆浆|粥|水|油|盐|糖|醋|酱油|辣椒|胡椒|花椒|八角|桂皮|香叶|葱|姜|蒜|香菜|芹菜|菠菜|白菜|萝卜|土豆|红薯|玉米|大米|面粉|面条|饺子|包子|馒头|面包|蛋糕|饼干|糖果|巧克力|冰淇淋|酸奶|奶酪|黄油|奶油|蜂蜜|果酱|花生酱|芝麻酱|辣椒酱|番茄酱|沙拉酱|蛋黄酱|芥末酱|咖喱酱|豆瓣酱|甜面酱|黄豆酱|香菇酱|牛肉酱|猪肉酱|鸡肉酱|鱼肉酱|虾酱|蟹酱|蚝油|生抽|老抽|料酒|白酒|红酒|啤酒|黄酒|米酒|果酒|葡萄酒|香槟|威士忌|白兰地|伏特加|朗姆酒|龙舌兰|金酒|清酒|烧酒)$/;
              var FOOD_E3 = /^(饭|菜|汤|面|饺子|包子|馒头|面包|蛋糕|饼干|糖果|巧克力|冰淇淋|酸奶|奶酪|黄油|奶油|蜂蜜|果酱|花生酱|芝麻酱|辣椒酱|番茄酱|沙拉酱|蛋黄酱|芥末酱|咖喱酱|豆瓣酱|甜面酱|黄豆酱|香菇酱|牛肉酱|猪肉酱|鸡肉酱|鱼肉酱|虾酱|蟹酱|蚝油|生抽|老抽|料酒|白酒|红酒|啤酒|黄酒|米酒|果酒|葡萄酒|香槟|威士忌|白兰地|伏特加|朗姆酒|龙舌兰|金酒|清酒|烧酒|茶|咖啡|牛奶|豆浆|粥|水|油|盐|糖|醋|酱油|辣椒|胡椒|花椒|八角|桂皮|香叶|葱|姜|蒜|香菜|芹菜|菠菜|白菜|萝卜|土豆|红薯|玉米|大米|面粉|面条|苹果|香蕉|西瓜|葡萄|桃子|梨|橙子|橘子|柠檬|草莓|蓝莓|樱桃|芒果|菠萝|椰子|榴莲|山竹|荔枝|龙眼|石榴|柿子|枣|栗子|核桃|花生|瓜子|杏仁|腰果|开心果|榛子|松子|莲子|百合|银耳|木耳|香菇|蘑菇|金针菇|平菇|草菇|鸡腿菇|杏鲍菇|茶树菇|猴头菇|竹荪|松茸|牛肝菌|羊肚菌|鸡枞菌|干巴菌|青头菌|奶浆菌|见手青)$/;
              var WORK_E3 = /^(作业|练习|功课|家务|试卷|题|实验|手工|饭|菜|汤|面|饺子|包子|馒头|面包|蛋糕|手术|检查|治疗|理疗|针灸|推拿|按摩|工作|活儿|事情|事|任务|项目|工程|业务|生意|买卖|交易|合作|谈判|会议|活动|节目|演出|表演|比赛|考试|测验|测试|调查|研究|讨论|座谈|讲座|报告|演讲|发言|讲话|致辞|开幕|闭幕|开幕式|闭幕式|颁奖|颁奖典礼|毕业典礼|开学典礼|婚礼|葬礼|典礼|仪式|庆典|晚会|舞会|聚会|派对|宴会|酒会|茶会|座谈会|研讨会|交流会|分享会|发布会|记者会|听证会|论证会|评审会|答辩会|开题会|结题会|验收会|鉴定会|评估会)$/;
              var TIME_SLOT_E3 = /^(学期|学年|假期|寒假|暑假|春假|秋假|冬假|夏假|周末|星期|礼拜|周|月份|季度|季节|春天|夏天|秋天|冬天|春季|夏季|秋季|冬季|今年|明年|去年|前年|后年|上周|本周|下周|上月|本月|下月|上个月|下个月|上星期|下星期|年初|年底|年末|月初|月末|元旦|春节|元宵|清明|端午|中秋|国庆|圣诞|新年|除夕|凌晨|傍晚|黄昏|清晨|深夜|半夜|午夜|正午|黎明|拂晓|破晓|日出|日落|今天|明天|昨天|前天|后天|今日|明日|昨日|上午|中午|下午|晚上|早上|早晨|夜里|白天|现在|过去|将来|未来|从前|当时|那时|这时|同时|最近|平时|平常|日常|之前|之后|先前|日前|近日|近来|目前|如今|这会儿|以后|以前|后来|最后|最初|首先|其次|然后)$/;
              var w0h3 = String(w0.h);
              var DURATION_E3 = /^(一会儿|一下|一夜|一天|一宿|一阵|一时|一刻|一瞬|一刹那|一瞬间|一转眼|一眨眼|一呼吸|一口气)$/;
              var NAME_E3 = /^(名字|名称|题目|标题|称呼|外号|笔名|艺名|学名|俗名|别名|全名|大名|小名|乳名|字号|牌号|编号|号码|名号|名目|名义|名分|名位|名次|名额)$/;
              var QUANTITY_E3 = /^(流量|数量|人数|金额|数目|数额|总量|总数|总额|总价|总和|总计|总共|产量|销量|车流量|人流量|客流量|访问量|点击量|下载量|阅读量|播放量|收视率|收听率|点击率|转化率|增长率|出生率|死亡率|失业率|就业率|入学率|升学率|合格率|通过率|成功率|失败率|错误率|准确率|覆盖率|普及率|使用率|利用率|占有率|市场份额|份额|比例|比重|占比|百分比|百分率|千分率|万分率)$/;
              var APPEARANCE_E3 = /^(样子|模样|样式|款式|型号|类型|种类|形式|形态|形状|状态|状况|情形|情况|局面|局势|态势|趋势|走势|动向|方向|方针|方略|方案|方法|办法|方式|手段|措施|对策|策略|战略|战术|计策|计谋|谋略|谋划|筹划|策划|规划|计划|打算|安排|部署|布局|结构|构造|构成|组成|成分|因素|要素|元素|因子)$/;
              var OPINION_E3 = /^(看法|意见|观点|想法|态度|评价|认识|理解|感受|感觉|印象|立场|主张|见解|论点|结论|判断|推断|推测|猜测|估计|记忆|想象|注意|兴趣)$/;
              var COUNTABLE_TIME_E3 = /^(周末|星期|礼拜|周|月份|季度|季节|学期|学年|假期|寒假|暑假|春假|秋假|冬假|夏假|星期天|星期日|礼拜天|礼拜日|周天|周日|月|星期|礼拜|周|月份|季度|季节|学期|学年|假期|寒假|暑假|春假|秋假|冬假|夏假)$/;
              var okCls3 = !(POSITION_E3.test(w0h3) && !POSITION_E3.test(h2)) && !(REASON_E3.test(w0h3) && !REASON_E3.test(h2)) && !(SOUND_E3.test(w0h3) && !SOUND_E3.test(h2)) && !(TASTE_E3.test(w0h3) && !TASTE_E3.test(h2)) && !(TIME_SLOT_E3.test(w0h3) && !TIME_SLOT_E3.test(h2) && !ORDINAL_TIME_E[h2]) && !(DURATION_E3.test(w0h3) && !DURATION_E3.test(h2)) && !(NAME_E3.test(w0h3) && !NAME_E3.test(h2)) && !(QUANTITY_E3.test(w0h3) && !QUANTITY_E3.test(h2)) && !(APPEARANCE_E3.test(w0h3) && !APPEARANCE_E3.test(h2)) && !(OPINION_E3.test(w0h3) && !OPINION_E3.test(h2)) && !((/(上个|下个|这个|那个|每个)$/.test(beforeSlot2)) && TIME_SLOT_E3.test(w0h3) && !COUNTABLE_TIME_E3.test(h2)); /* đổi danh từ phải giữ lớp ngữ nghĩa hẹp: 旁边->高中/理由->学分/声音->数学/味道->价钱/学期->机会/一会儿->公交车/名字->白天/流量->上旬/样子->茶叶/上个周末->上个后年/回家的路上->回家的机场 vỡ chọn lựa hoặc giữ nguyên tính đúng */
              var okS3 = !/(听|听见|听到)/.test(beforeSlot2) || SOUND_E3.test(h2) || /[声响]$/.test(h2); /* tân ngữ của 听 phải nghe được: 听现实 vỡ */
              var okS4 = !/好听/.test(clauseAfter2) || SOUND_E3.test(h2) || /[声响]$/.test(h2); /* chủ ngữ của 好听 phải là âm thanh: 课本也好听 vỡ */
              var okS5 = !/(好吃|好喝)/.test(clauseAfter2) || FOOD_E3.test(h2) || TASTE_E3.test(h2); /* chủ ngữ của 好吃/好喝 phải là đồ ăn/uống */
              var okS6 = !/好闻/.test(clauseAfter2) || TASTE_E3.test(h2) || /^(花|草|树|叶|香|气|味|风|雨|雪|霜|露|雾|云|烟|尘|土|泥|沙|石|木|林|森|山|河|湖|海|岛|田|园|场|馆|店|校|院|站|港|城|市|镇|村|国|省|区|街|路|桥|楼|房|屋|室|厅)$/.test(h2); /* chủ ngữ của 好闻 phải có mùi */
              var okMv3 = !/(走错|走对|走进|走出|走回|走来|走去|走上|走下|走过|走起|走开|走|去|到|来|回|进|出|跑|跳|爬|游|飞|赶|奔|冲|闯|逃|躲|藏|避|迎|送|接|陪|跟|随|追|超|越|过|起|开|坐|乘|骑|驾|驶|行)/.test(beforeSlot2.slice(-4)) || nounTypeE(h2) === "place" || /^(地方|地点|位置|方向|路|道路|街道|马路|公路|铁路|桥梁|隧道|车站|机场|码头|港口|学校|医院|商店|饭店|旅馆|公园|广场|市场|超市|银行|邮局|图书馆|博物馆|电影院|剧院|体育馆|游泳馆|健身房|教室|办公室|会议室|宿舍|食堂|厨房|客厅|卧室|书房|卫生间|浴室|阳台|花园|院子|楼下|楼上|门前|门后|窗前|窗后|桌前|桌后|床前|床后|墙前|墙后|树前|树后|花前|花后|草前|草后|山前|山后|河前|河后|湖前|湖后|海前|海后|桥前|桥后|楼前|楼后|房前|房后|屋前|屋后|城前|城后|镇前|镇后|村前|村后|国前|国后|省前|省后|区前|区后|街前|街后|路前|路后)$/.test(h2); /* tân ngữ động từ di chuyển phải là nơi chốn: 走错课文 vỡ */
              var okW3 = !/(做得|做完|做好|做错|做对|做快|做慢|做早|做晚|做坏|做新|做旧|做漂亮|做丑|做干净|做脏|做整齐|做乱)/.test(clauseAfter2) || WORK_E3.test(h2) || hanziTrigramsE()["做" + h2.substr(0, 2)]; /* chủ ngữ/tân ngữ của 做得 phải làm được: 音乐也做得很慢 vỡ */
              var MSG_E3 = /^(消息|邮件|短信|留言|评论|问题|疑问|提问|询问|咨询|请求|要求|申请|邀请|建议|意见|看法|观点|想法|主意|点子|办法|方案|计划|打算|安排|决定|选择|信|电话|通知|公告|声明|报告|文件|资料|信息|新闻|广告|标语|口号|诗歌|诗|散文|日记|笔记|记录|文章|小说|故事|课文|教材|词典|字典|杂志|报纸|内容|说明|介绍|简介|标题|题目|答案|例子|例句|短文|短语|成语|谚语|歌词|台词|对白|对话|独白|旁白|字幕|封面|索引|附录|序言|前言|后记|正文|全文|原文|译文|版本|画册|图册|图集|地图|图表|表格|名册|课程表|时间表|菜单|菜谱|药方|处方|病历|档案|公文|证件|证书|文凭|执照|护照|签证|票据|发票|收据|借条|欠条|申请书|感谢信|推荐信|公开信|家书|遗书|遗嘱|请假条|成绩单|账单|订单|单据|凭证|证据|笔录|笔记本|日记本|备忘录|通讯录|名片|卡片|明信片|贺卡|请柬|启事|海报|传单|说明书|黑板报|墙报|日报|晚报|周报|月报|年报|年鉴|月刊|季刊|特刊|专栏|栏目|版面|频道)$/;
              var okRp3 = !/(回复|答复|回答|回信|回电|回话)/.test(beforeSlot2) || MSG_E3.test(h2); /* tân ngữ của 回复 phải là tin nhắn/nội dung trả lời được: 回复同事的缺点/方向 vỡ */
              var okCmp3 = !/得多|得多|多了|得多/.test(clauseAfter2) || (coarseClassE(byHanziE()[h2] && byHanziE()[h2][0] || {}).adj && !coarseClassE(byHanziE()[h2] && byHanziE()[h2][0] || {}).noun && nounTypeE(h2) !== "place"); /* khung so sánh 比...得多 chỉ nhận tính từ thuần: 比上次体重/地下得多 vỡ */
              var okLv3 = !/离开/.test(clauseAfter2) || personLikeE(h2) || /^(时间|岁月|青春|童年|少年|青年|火车|汽车|飞机|轮船|船|车|航班|列车|地铁|公交车|出租车|摩托车|自行车|电动车|三轮车|卡车|货车|客车|校车|班车|专车|快车|慢车|特快|高铁|动车|普快|直达|直快)$/.test(h2); /* chủ thể của 离开 phải rời đi được: 中年并没有离开 vỡ */
              var HARM_E3 = /^(危险|风险|危害|威胁|危机|灾难|灾害|事故|故障|错误|问题|麻烦|困难|障碍|阻力|压力|负担|痛苦|悲伤|愤怒|恐惧|焦虑|紧张|疲劳|疾病|病毒|细菌|癌症|肿瘤|炎症|感染|中毒|过敏|受伤|死亡|战争|冲突|矛盾|纠纷|争端|争议|争论|争吵|打架|斗殴|犯罪)$/;
              var IMPROVABLE_E3 = /^(结果|情况|生活|健康|环境|条件|关系|质量|水平|成绩|效果|效率|速度|能力|技术|经济|社会|文化|教育|医疗|交通|治安|空气|水质|土壤|气候|天气|心情|状态|状况|形势|局面|局势|态势|趋势|走势|动向|方向|方针|方略|方案|方法|办法|方式|手段|措施|对策|策略|战略|战术|计策|计谋|谋略|谋划|筹划|策划|规划|计划|打算|安排|部署|布局|结构|构造|构成|组成|成分|因素|要素|元素|因子|局面|局势|态势|趋势|走势|动向|方向|方针|方略|方案|方法|办法|方式|手段|措施|对策|策略|战略|战术|计策|计谋|谋略|谋划|筹划|策划|规划|计划|打算|安排|部署|布局|结构|构造|构成|组成|成分|因素|要素|元素|因子)$/;
              var okImp3 = !/(更好|变好|好转|改善)/.test(clauseAfter2) || (IMPROVABLE_E3.test(h2) && !HARM_E3.test(h2)); /* chủ thể của 更好 phải cải thiện được: 危险/长度/密度往往会更好 vỡ */
              var PLAY_E3 = /^(篮球|足球|排球|乒乓球|羽毛球|网球|棒球|垒球|冰球|曲棍球|高尔夫球|台球|保龄球|橄榄球|手球|水球|球|游戏|牌|麻将|扑克|棋|围棋|象棋|国际象棋|跳棋|军棋|五子棋|黑白棋|飞行棋|电话|字|针|鼓|锣|钹|铃|钢琴|小提琴|大提琴|吉他|比赛|太极拳|拳|拳击|拳头)$/;
              var okPlay3 = !(/打$/.test(beforeSlot2) && PLAY_E3.test(w0h3)) || PLAY_E3.test(h2) || hanziTrigramsE()["打" + h2.substr(0, 2)]; /* vật thể của 打 phải chơi/đánh được: 打网上的时候 vỡ */
              var ROLE_E3 = /^(志愿者|义工|导游|翻译|主持人|裁判|教练|运动员|选手|明星|英雄|模范|榜样|表率|楷模|典范|标兵|先锋|骨干|精英|人才|专家|学者|教授|博士|硕士|学士|院士|院长|部长|局长|市长|省长|主席|总理|总统|国王|女王|王子|公主|皇帝|皇后|太子|太后|皇上|官|梦|鬼脸|动作|手势|表情|姿势|样子|模样)$/;
              var okDo3 = !/(做|当)$/.test(beforeSlot2) || ((personLikeE(h2) || WORK_E3.test(h2) || FOOD_E3.test(h2) || ROLE_E3.test(h2)) && !QUANTITY_E3.test(h2) && !/^(人民币|美元|欧元|日元|英镑|韩元|港币|台币|钱|现金|支票|信用卡|银行卡|存款|小孩儿|小孩|孩子|儿童|幼儿|婴儿|宝宝|男孩儿|女孩儿|男孩|女孩|小朋友)$/.test(h2)); /* vật thể của 做/当 phải là vai trò/công việc: 做人民币 vỡ (personLikeE dính token gloss "nhân" của nhân dân tệ) */
              var INTERRUPTIBLE_E3 = /^(想法|思路|话|谈话|会议|工作|睡眠|思考|发言|讲话|演讲|报告|讨论|座谈|讲座|致辞|活动|节目|演出|表演|比赛|考试|测验|测试|检查|调查|研究|学习|上课|开会|吃饭|睡觉|休息|运动|训练|练习|排练|彩排|直播|录制|拍摄|采访|访问|会谈|谈判|协商|咨询|治疗|手术|游戏|电影|音乐|歌曲|舞蹈|戏剧|相声|小品|综艺|纪录片|梦|美梦|好梦|噩梦|白日梦)$/;
              var okInt3 = !/(打断|中断|打扰)$/.test(beforeSlot2) || INTERRUPTIBLE_E3.test(h2) || hanziTrigramsE()["打断" + h2.substr(0, 2)] || hanziTrigramsE()["中断" + h2.substr(0, 2)] || hanziTrigramsE()["打扰" + h2.substr(0, 2)]; /* tân ngữ của 打断 phải gián đoạn được: 打断我的困难 vỡ */
              var SENDABLE_E3 = /^(工资|奖金|红包|礼物|包裹|快递|照片|视频|语音|位置|链接|朋友圈|微博|帖子|弹幕|配音|钱|现金|支票|信用卡|银行卡|存款|货物|商品|产品|样品|样本|标本|文件|资料|材料|数据|数字|名单|清单|目录|广告|标语|口号|诗歌|诗|散文|日记|笔记|记录|邮件|短信|留言|评论|法律|法规|规定|规则|制度|政策|通知|公告|声明|报告|合同|协议|条约|章程|条例|办法|方案|计划|总结|论文|作文|课本|生词|单词|词语|句子|段落|章节|篇章|文字|汉字|拼音|符号|字母|内容|说明|介绍|简介|标题|题目|问题|答案|例子|例句|短文|短语|成语|谚语|歌词|台词|对白|对话|独白|旁白|字幕|封面|索引|附录|序言|前言|后记|正文|全文|原文|译文|版本|画册|图册|图集|地图|图表|表格|名册|课程表|时间表|菜单|菜谱|药方|处方|病历|档案|公文|证件|证书|文凭|执照|护照|签证|票据|发票|收据|借条|欠条|申请书|感谢信|推荐信|公开信|家书|遗书|遗嘱|请假条|成绩单|账单|订单|单据|凭证|证据|笔录|笔记本|日记本|备忘录|通讯录|名片|卡片|明信片|贺卡|请柬|启事|海报|传单|说明书|黑板报|墙报|日报|晚报|周报|月报|年报|年鉴|月刊|季刊|特刊|专栏|栏目|版面|频道|消息|信息|新闻|信|电话|邀请|建议|意见|看法|观点|想法|主意|点子|打算|安排|决定|选择|疑问|提问|询问|咨询|请求|要求|申请)$/;
              var okSend3 = !/(发|发送|寄|邮寄|传)$/.test(beforeSlot2) || SENDABLE_E3.test(h2); /* tân ngữ của 发 phải gửi được: 发技术 vỡ (trigram 发事件 dính qua ranh giới từ 突发事件 nên bỏ fallback trigram) */
              var SPACE_E3 = /^(地方|位置|空间|空位|座位|房间|屋子|房子|院子|园子|林子|村子|镇子|寨子|铺子|摊子|馆子|池子|桌子|椅子|床|沙发|柜子|箱子|篮子|筐子|袋子|包|口袋|抽屉|架子|台子|柜台|窗口|门口|大门|正门|后门|侧门|边门|小门|铁门|木门|玻璃门|旋转门|自动门|电动门|卷帘门|防盗门|防火门|安全门|逃生门|消防门|电梯门|车门|房门|校门|院门|厂门|店门|馆门|站门|港门|城门|国门|家门|山门|寺门|庙门|宫门|殿门|楼门|厅门|室门|屋门|洞门|窗门|帘门|纱门|网门|栅门|栏门|篱门|墙门|园门|场门)$/;
              var okPlace3 = !((/(有|没有|没)$/.test(beforeSlot2)) && /^(放|在|坐|站|住|睡|躺|摆|搁)/.test(clauseAfter2)) || nounTypeE(h2) === "place" || SPACE_E3.test(h2); /* khung 有X放/有X在: X phải là chỗ chứa (烦有金子放/烦有表面放 vỡ) */
              var EST_E3 = /^(饭店|饭馆|餐馆|餐厅|食堂|小吃店|面馆|茶馆|咖啡馆|酒吧|商店|超市|市场|商场|百货|书店|药店|花店|服装店|鞋店|玩具店|文具店|五金店|电器店|家具店|珠宝店|眼镜店|理发店|美容店|洗衣店|修理店|打印店|照相馆|旅馆|酒店|宾馆|客栈|民宿|医院|诊所|学校|大学|学院|中学|小学|幼儿园|图书馆|博物馆|美术馆|展览馆|体育馆|游泳馆|健身房|电影院|剧院|戏院|音乐厅|歌剧院|公司|工厂|企业|银行|邮局|车站|机场|码头|港口|公园|广场|动物园|植物园|游乐园|寺庙|教堂|清真寺|道观|庵堂|祠堂|宗祠|家庙|祖庙|文庙|武庙|城隍庙|土地庙|娘娘庙|观音庙|关帝庙|岳王庙|孔庙)$/;
              var okEst3 = !/(这家|一家|那家|哪家|每家|各家)[^，。；]{0,4}$/.test(beforeSlot2) || EST_E3.test(h2) || /[店馆院校厂场站港]$/.test(h2); /* lượng từ 家 phải đi với cơ sở (kể cả 一家很好的X): 这家门口/一家很好的门口 vỡ */
              var GENERIC_PERSON_E3 = /^(女士|先生|女人|男人|大人|成人|青年|少年|中年|老年|幼年|壮年|晚年|暮年|童年|成年|男孩|女孩|男生|女生|小伙子|小姑娘|小朋友|男孩儿|女孩儿|小孩儿|小孩|孩子|儿童|幼儿|婴儿|宝宝)$/;
              var okCop3 = !/(是|就是|正是)$/.test(beforeSlot2) || !GENERIC_PERSON_E3.test(h2); /* 妈妈是女士 luôn đúng: người chung chung sau 是 tạo đáp án hai */
              var okTime3 = !((/(^|[，。；！？])$/.test(beforeSlot2)) && /^(已经)?(很)?(晚|早|黑|亮)(了|。|，|；|$)/.test(clauseAfter2)) || /^(外面|天|时间|时候|天色|夜色|天空|傍晚|夜晚|清晨|早晨|屋外|窗外|户外)$/.test(h2); /* chủ ngữ của 很晚/很早/天黑 phải là chủ ngữ thời gian: 外面已经很晚了->前面已经很晚了 vỡ ở v92#68 */
              var okB2 = !/(变成|变为|成为|化为|转为|转成)/.test(s.slice(Math.max(0, ix2 - 12), ix2)) || personLikeE(h2) || /^(职业|工作|习惯|爱好|目标|梦想|理想|追求|动力|依靠|支撑|支柱|后盾|保障|责任|义务|使命|任务|事业|前途|未来|希望|寄托|安慰|快乐|幸福|痛苦|负担|压力|烦恼|忧愁|悲伤|愤怒|恐惧|勇气|信心|耐心|本事|能力|水平|程度|记忆|想象|注意|兴趣|生活)$/.test(h2); /* tân ngữ 变成/成为 chỉ nhận người/vai trò sở hữu được: 变成我的长度/绿色/规则/自由/危险 vỡ */
              if (okL2 && okR2 && okM2 && okC2 && okP2 && okT2 && okV2 && okN2 && okF2 && okL3 && okC3 && okO2 && okO3 && okB2 && okR3 && okM3 && okCls3 && okS3 && okS4 && okS5 && okS6 && okMv3 && okW3 && okRp3 && okCmp3 && okLv3 && okImp3 && okPlay3 && okDo3 && okInt3 && okSend3 && okPlace3 && okEst3 && okCop3 && okTime3) cand = s.slice(0, ix2) + h2 + s.slice(ix2 + String(w0.h).length);
            }
          }
        }
      }
      if (!cand || cand === s) continue;
      var _qOpen = (cand.match(/[“「『]/g) || []).length, _qClose = (cand.match(/[”」』]/g) || []).length;
      if (_qOpen !== _qClose) continue; /* câu trích dẫn cụt ngoặc đóng (地图！缺”) hỏng */
      if (/(去|来)一次[。！？；]?$/.test(cand) && !/每/.test(cand)) continue; /* 固定去一次 thiếu khung tần suất/đích đến: câu cụt */
      var key = cand.replace(/\s+/g, "");
      if (sentSet[key]) continue;
      if (corpusSentenceSet()[key]) continue;
      return cand;
    }
    return null;
  }
  function passageLines(text) {
    return String(text || "").split("\n").map(function (x) { return x.trim(); }).filter(function (x) { return x.length; });
  }

  function passageQuestions(level, passage, poolAll, rng, otherPassages, opts) {
    var qs = [];
    var zh = String(passage.zh || "").replace(/靠透支撑/g, "靠透支支撑"); /* bài hsk5-29 thiếu chữ 支 (善意才不必靠透支撑着) — sửa ở tầng hiển thị, ngân hàng gốc chờ chủ web sửa */
    var title = String(passage.title || "");
    /* câu ngân hàng hỏng chữ đã biết (靠透支撑, đúng ra 靠透支支撑):
       bỏ khỏi mọi dạng câu hỏi theo bài cho tới khi ngân hàng được sửa */
    var sents = splitSentences(zh).filter(function (s) { return s.indexOf("靠透支撑") < 0; });
    var sentSet = {};
    sents.forEach(function (x) { sentSet[x.replace(/\s+/g, "")] = 1; });
    var caps = (opts && opts.deep) ? { verify: 3, fact: 2, mean: 2, cloze: 2, infer: 2, main: 1, att: 1 }
      : (opts && opts.blueprint) ? { verify: 2, fact: 1, mean: 1, cloze: 2, infer: 1, main: 1, att: 1 }
      : { verify: 2, fact: 1, mean: 1, cloze: 1, infer: 1, main: 1, att: 1 };
    function simOkWith(cand, chosen) {
      for (var i = 0; i < chosen.length; i++) if (optSimilarity(cand, chosen[i]) > SIM_MAX) return false;
      return true;
    }

    /* 1) Chọn câu ĐÚNG theo bài — đáp án đúng DIỄN ĐẠT LẠI bằng từ
       đồng nghĩa (không chép nguyên văn), nhiễu mượn chữ trong bài
       nhưng sai một chi tiết: (a) bản diễn đạt lại của chính câu
       đúng bị đổi một chi tiết, (b) câu khác trong bài bị làm sai
       một chi tiết đóng. Mọi phương án qua cổng độ giống từng cặp. */
    var verifyBases = shuffle(sents.filter(function (s) {
      return s.length >= 10 && s.length <= 62 && !isInterrogative(s);
    }), rng);
    var nVerify = 0;
    for (var vi = 0; vi < verifyBases.length && nVerify < caps.verify; vi++) {
      var base = verifyBases[vi];
      var correct = paraphraseSentenceE(base, poolAll, rng, sentSet);
      if (!correct) continue; /* không diễn đạt lại được thì bỏ câu này — đáp án chép nguyên văn là dò bài được ngay */
      var wrongs = null;
      for (var attV = 0; attV < 3 && !wrongs; attV++) {
        var candW = [], seenW = {};
        seenW[correct] = 1;
        /* (a) bẫy chi tiết trên chính câu đúng (đã diễn đạt lại) */
        for (var ma = 0; ma < 3 && candW.length < 1; ma++) {
          var mutA = mutateSentence(correct, zh, sentSet, poolAll, rng);
          if (mutA && !seenW[mutA] && simOkWith(mutA, [correct])) { seenW[mutA] = 1; candW.push(mutA); }
        }
        /* (b) câu khác trong bài bị làm sai một chi tiết */
        var srcPool = shuffle(sents.filter(function (s) {
          return s !== base && s.length >= 8 && s.length <= 62 && !isInterrogative(s);
        }), rng);
        for (var oi = 0; oi < srcPool.length && candW.length < 3; oi++) {
          var mut = mutateSentence(srcPool[oi], zh, sentSet, poolAll, rng);
          if (mut && !seenW[mut] && simOkWith(mut, [correct].concat(candW))) { seenW[mut] = 1; candW.push(mut); }
        }
        if (candW.length >= 3) wrongs = candW;
      }
      if (!wrongs) continue;
      qs.push(finalize({
        section: "reading", type: "read-verify",
        stem: "Câu nào sau đây ĐÚNG theo nội dung bài đọc?",
        sub: "", passage: zh, passageTitle: title, speakText: null,
        explainHead: "Câu đúng theo bài: " + correct + (correct !== base ? "\n(Câu gốc trong bài: " + base + ")" : ""),
        explainBody: "Đáp án đúng diễn đạt lại ý trong bài bằng từ đồng nghĩa. Ba câu còn lại đều mượn chữ trong bài nhưng sai một chi tiết (số liệu, thời gian, phủ định, chủ thể hoặc nội dung) — đối chiếu kỹ từng chi tiết nhé!",
        srcKey: "R" + level + "|" + passage.id + "|verify|" + hashStr(base)
      }, correct, wrongs, rng));
      nVerify++;
    }

    /* 2) SUY LUẬN nguyên nhân — kết quả: câu có 因为/由于/所以/因此.
       Đáp án đúng = vế nguyên nhân (diễn đạt lại); nhiễu: vế kết
       quả (bẫy lấy kết quả làm nguyên nhân), nguyên nhân bị đổi
       chi tiết, một vế khác trong bài. */
    var inferDone = 0;
    var causeCands = [];
    sents.forEach(function (s) {
      if (/^(若|如果|假如|要是|只要|无论|每当|假如)/.test(s)) return; /* câu điều kiện: nguyên nhân giả định (若因为不确定就无限期拖延), câu hỏi "vì sao" tiền giả định sự thật */
      if (/不是因为|没因为|并非因为|不因为/.test(s)) return; /* nguyên nhân bị phủ định: không trích */
      if (/而不是|并非/.test(s)) return; /* chuỗi nhân quả nhiều tầng: nguyên nhân thượng nguồn cũng bảo vệ được */
      var mA = s.match(/因为(.+?)[，,](?:所以)?(.+)/), mB = s.match(/由于(.+?)[，,](.+)/), mC = s.match(/^(.+?)[，,](?:所以|因此|于是)(.+)/);
      var m = mA || mB || mC;
      if (!m) return;
      /* dạng "X，因此Y": X phải là mệnh đề hữu hạn, không phải cụm
         danh từ chủ ngữ (科学不确定下的决策 là chủ thể, không phải
         nguyên nhân) — loại X kết thúc bằng 的+danh từ hoặc không có
         động từ ở vị trí vị ngữ */
      if (m === mC) {
        var causeC = m[1].trim();
        if (/的[^，。；]{1,5}$/.test(causeC)) return;
        var finiteVerb = wordsInSentenceE(causeC, 0).some(function (w) {
          if (!coarseClassE(w).verb) return false;
          var wi = causeC.indexOf(String(w.h));
          var after = wi >= 0 ? causeC.charAt(wi + String(w.h).length) : "";
          return after !== "的" && after !== "下";
        });
        if (!finiteVerb) return;
      }
      var cause = m[1].trim().replace(/^(可是|但是|不过|而且|然后|后来|最后|首先|其次|其实|当然|另外|同时|这时|当时)[，,]?/, "");
      var effect = m[2].trim().replace(/[。！？；]$/, "");
      /* vế nguyên nhân phải là mệnh đề có động từ, không phải cụm
         danh từ chủ ngữ (那封关于夜间模式的信 là chủ thể, không phải
         nguyên nhân — phương pháp mới là nguyên nhân) */
      var causeHasVerb = wordsInSentenceE(cause, 0).some(function (w) { return coarseClassE(w).verb; });
      if (cause.length >= 5 && cause.length <= 42 && effect.length >= 4 && effect.length <= 42 && causeHasVerb && !isInterrogative(s)) {
        if (/^(也|又|还|反而|却|同时|另外|而且|并且)/.test(effect)) return; /* vế sau là nguyên nhân song song/tương phản (因为A，反而B), không phải hệ quả của vế trước */
        /* mệnh đề chính đứng trước 因为 (X，因为A，B): A và B là hai
           lý do song song của X — chỉ nhận khi B mang dấu hiệu kết
           quả rõ (所以/因此/于是/就/便/才/只好) */
        if ((m === mA || m === mB) && (s.indexOf("因为") > 2 || s.indexOf("由于") > 2) && !/^(所以|因此|于是|就|便|才|只好|不得不)/.test(effect)) return;
        if (/也|又|还|而且|并且|同时/.test(effect)) return; /* vế kết quả gộp nhiều hệ quả: nguyên nhân của từng hệ quả con cũng bảo vệ được */
        if (/[，,；;]/.test(cause)) return; /* vế nguyên nhân nhiều mệnh đề: mệnh đề con nào cũng có thể là nguyên nhân thật (速度指标…, 复杂问题被引导去留言, 因此电话先挂断) */
        if (/所以|因此|于是/.test(effect)) return; /* chuỗi nhân quả hai tầng: vế giữa vừa là kết quả vừa là nguyên nhân */
        causeCands.push({ cause: cause, effect: effect, s: s });
      }
    });
    var shuffledCause = shuffle(causeCands, rng);
    for (var ci = 0; ci < shuffledCause.length && inferDone < caps.infer; ci++) {
      var cc = shuffledCause[ci];
      var correctC = paraphraseSentenceE(cc.cause, poolAll, rng, sentSet) || cc.cause;
      var cWrongs = [], cSeen = {};
      cSeen[correctC] = 1;
      function tryAddC(cand) {
        if (!cand || cSeen[cand] || cWrongs.length >= 3) return;
        if (!simOkWith(cand, [correctC].concat(cWrongs))) return;
        cSeen[cand] = 1; cWrongs.push(cand);
      }
      tryAddC(cc.effect);
      var mutC = mutateSentence(cc.cause + "。", zh, sentSet, poolAll, rng);
      if (mutC) tryAddC(mutC.replace(/[。！？；]$/, ""));
      var otherClauses = [];
      var _causeWords0 = {};
      wordsInSentenceE(cc.cause, 0).forEach(function (w) { _causeWords0[String(w.h || "")] = 1; });
      var _frameWords0 = {};
      var _effWords0 = {};
      wordsInSentenceE(cc.effect, 0).forEach(function (w) { var _eh = String(w.h || ""); if (_eh.length >= 2) _effWords0[_eh] = 1; });
      sents.forEach(function (fs) {
        if (wordsInSentenceE(fs, 0).some(function (w) { return _effWords0[String(w.h || "")]; })) {
          wordsInSentenceE(fs, 0).forEach(function (w) { var _fh = String(w.h || ""); if (_fh.length >= 2) _frameWords0[_fh] = 1; });
        }
      }); /* khung hệ quả tính một lần cho mỗi ứng viên nguyên nhân, không tính lại theo từng mệnh đề (chậm sinh đề) */
      var ccIdx = sents.indexOf(cc.s);
      var _chainText0 = cc.cause + cc.effect;
      var _actorToks0 = [];
      ["我", "他", "她", "你", "您", "我们", "你们", "他们", "她们", "对方", "自己", "大家"].forEach(function (p) { if (_chainText0.indexOf(p) >= 0) _actorToks0.push(p); });
      wordsInSentenceE(cc.cause, 0).concat(wordsInSentenceE(cc.effect, 0)).forEach(function (w) { var _ah = String(w.h || ""); if (_ah.length >= 2 && personLikeE(_ah) && _actorToks0.indexOf(_ah) < 0) _actorToks0.push(_ah); });
      sents.forEach(function (s, sIdx2) {
        if (s === cc.s) return;
        if (Math.abs(sIdx2 - ccIdx) < 2) return; /* câu kề thường nằm trong cùng chuỗi nhân quả (凑钱买土 -> 变绿) */
        if (sIdx2 < ccIdx && _actorToks0.some(function (tok) { return s.indexOf(tok) >= 0; })) return; /* câu trước câu nhân quả nhắc cùng nhân vật chuỗi: nguyên nhân thượng nguồn kể chuyện (没有找借口 -> 愿意听对方解释) dù không trùng từ nội dung */
        s.split(/[，,；;]/).forEach(function (cl) {
          var t = cl.trim().replace(/[。！？]$/, "").replace(/[”」』】》〉]+$/, "").replace(/^[“「『【《〈]+/, ""); /* mệnh đề cắt từ câu trích dẫn mang theo ngoặc kép đóng mồ côi (期满复核”) */
          /* mệnh đề nhiễu không được tự nó mang tính nguyên nhân
             (我不太会拒绝 cũng là nguyên nhân thật của 怕别人失望) */
          var _causeOv = wordsInSentenceE(t, 0).filter(function (w) { return _causeWords0[String(w.h || "")]; }).length;
          var _frameOv = wordsInSentenceE(t, 0).filter(function (w) { return _frameWords0[String(w.h || "")]; }).length;
          if (_causeOv >= 1 && _frameOv >= 1) return; /* mệnh đề vừa chạm nguyên nhân vừa nằm trong khung hệ quả là nguyên nhân thượng nguồn (星期天是妹妹的生日 -> 买生日礼物 -> 买彩色笔): bảo vệ được */
          if (t.length >= 5 && t.length <= 42 && _causeOv < 2 && !/说[：:]/.test(t) && !(/[“「]/.test(t) && !/[”」]/.test(t)) && !/因为|由于|怕|担心|害怕|为了|不想|不愿意|不会|不能|不敢|只好|不得不|所以|因此|于是|想|打算|准备|计划|决定|希望|指标|考核|绩效|压力|规定|制度|政策|要求|导致|造成|引起|迫使|不得不|只能|只好/.test(t)) otherClauses.push(t); /* vế chứa tác nhân nhân quả (指标量的是速度) là nguyên nhân thượng nguồn bảo vệ được; vế trích dẫn (妈妈说："她喜欢画画) giữ nguyên nội dung nguyên nhân */
        });
      });
      var shuffledClauses = shuffle(otherClauses, rng);
      for (var ocl = 0; ocl < shuffledClauses.length && cWrongs.length < 3; ocl++) tryAddC(shuffledClauses[ocl]);
      if (cWrongs.length < 3) continue;
      qs.push(finalize({
        section: "reading", type: "read-infer",
        stem: "Theo bài đọc, vì sao lại có việc sau đây?",
        sub: "「" + cc.effect + "」", passage: zh, passageTitle: title, speakText: null,
        explainHead: "Câu gốc trong bài: " + cc.s,
        explainBody: "Nguyên nhân đúng: " + cc.cause + ". Các phương án còn lại là kết quả, chi tiết bị đổi, hoặc ý khác trong bài — phải hiểu quan hệ nguyên nhân — kết quả mới chọn được.",
        srcKey: "R" + level + "|" + passage.id + "|infer|" + hashStr(cc.s)
      }, correctC, cWrongs, rng));
      inferDone++;
    }

    /* 2b) SUY LUẬN dạng "điều nào ĐÚNG": đáp án đúng là một câu
       trong bài được diễn đạt lại; nhiễu là CHÍNH câu đó bị đổi một
       chi tiết (phủ định / số / chủ thể / thời gian / danh từ) —
       mượn nguyên văn phong của bài nhưng sai đúng một điểm, người
       quét bài không phân biệt được. */
    if (inferDone < caps.infer) {
      var stmtCands = shuffle(sents.filter(function (s) {
        return s.length >= 10 && s.length <= 48 && !isInterrogative(s) && !/[「」“”]/.test(s);
      }), rng);
      for (var sti = 0; sti < stmtCands.length && inferDone < caps.infer; sti++) {
        var stmt = stmtCands[sti];
        var correctS = paraphraseSentenceE(stmt, poolAll, rng, sentSet);
        if (!correctS) continue;
        var sWrongs = [], sSeen = {};
        sSeen[correctS] = 1;
        for (var smi = 0; smi < 10 && sWrongs.length < 3; smi++) {
          var mutS = mutateSentence(stmt, zh, sentSet, poolAll, rng);
          if (!mutS || sSeen[mutS]) continue;
          if (!simOkWith(mutS, [correctS].concat(sWrongs))) continue;
          sSeen[mutS] = 1;
          sWrongs.push(mutS);
        }
        if (sWrongs.length < 3) continue;
        qs.push(finalize({
          section: "reading", type: "read-infer",
          stem: "Theo bài đọc, điều nào sau đây ĐÚNG?",
          sub: null, passage: zh, passageTitle: title, speakText: null,
          explainHead: "Câu gốc trong bài: " + stmt,
          explainBody: "Đáp án đúng diễn đạt lại câu gốc. Các phương án còn lại mượn lời của bài nhưng sai đúng một chi tiết (phủ định, số, người, thời gian...) — phải đối chiếu từng ý với bài mới chọn được.",
          srcKey: "R" + level + "|" + passage.id + "|inferB|" + hashStr(stmt)
        }, correctS, sWrongs, rng));
        inferDone++;
      }
    }

    /* 3) Ý CHÍNH: câu tiếng Việt bao quát nhất (độ phủ từ khóa của
       cả bài, nằm ở đầu/cuối bài) là đáp án đúng; nhiễu là các chi
       tiết đúng nhưng phụ ở giữa bài. Chỉ sinh khi câu ý chính
       vượt trội rõ ràng về độ phủ — tránh câu hỏi tranh cãi được. */
    var zhLines0 = passageLines(passage.zh), viLines0 = passageLines(passage.vi);
    if (Number(level) >= 3 && caps.main > 0 && zhLines0.length >= 10 && zhLines0.length === viLines0.length) {
      var lineToks = viLines0.map(function (v) { return meaningTokensE(v); });
      var dfLine = {};
      lineToks.forEach(function (toks) {
        var seen = {};
        toks.forEach(function (t) { if (!seen[t]) { seen[t] = 1; dfLine[t] = (dfLine[t] || 0) + 1; } });
      });
      var lineScore = lineToks.map(function (toks) {
        var s = 0, seen = {};
        toks.forEach(function (t) { if (!seen[t] && dfLine[t] >= 2) { seen[t] = 1; s += Math.log(1 + viLines0.length / dfLine[t]); } });
        return s;
      });
      /* ý chính chỉ lấy ở hai câu KẾT bài (câu mở đầu thường là
         tình huống/nhận thức sai mà bài sẽ lật lại) */
      var edgeIdx = [viLines0.length - 2, viLines0.length - 1].filter(function (i) {
        return i >= 0 && !/[“”「」]/.test(viLines0[i]) && !/^(Bố|Mẹ|Cô giáo|Thầy|Bạn|Anh|Chị|Em|Tôi|Cô|Chú|Bác)[^:]{0,12}(nói|hỏi|đáp|cười nói|bảo):/.test(viLines0[i]);
      });
      var mainIdx = -1, mainScore = -1;
      edgeIdx.forEach(function (i) { if (lineScore[i] > mainScore) { mainScore = lineScore[i]; mainIdx = i; } });
      /* dòng ý chính phải phủ từ khóa CAO NHẤT toàn bài: giai thoại
         kết bài (mở lại bản ghi âm) phủ thấp hơn dòng luận điểm lặp
         lại suốt bài (kiên trì luyện tập) — không phải cao nhất thì
         ý chính thật không nằm ở cuối bài, bỏ câu hỏi */
      var maxScoreAll = Math.max.apply(null, lineScore.concat([0]));
      var secondScoreAll = 0;
      lineScore.forEach(function (sc2, li3) { if (li3 !== mainIdx && sc2 > secondScoreAll) secondScoreAll = sc2; });
      /* dòng giai thoại cụ thể (三年前录音/那天/有一次) không phải ý
         chính dù phủ từ khóa cao */
      var mainAnecdote = /[一二三四五六七八九十0-9]+年前|录音|那天|当时|昨天|上次|有一次|后来|最后一次/.test(zhLines0[mainIdx] || "");
      var detailIdx = [];
      for (var di = 2; di < viLines0.length - 2; di++) detailIdx.push(di);
      detailIdx.sort(function (a, b) { return lineScore[a] - lineScore[b]; });
      var mWrongs = [], mSeen = {};
      mSeen[normOpt(viLines0[mainIdx])] = 1;
      for (var dmi = 0; dmi < detailIdx.length && mWrongs.length < 3; dmi++) {
        var dIdx = detailIdx[dmi];
        if (lineScore[dIdx] * 1.6 >= mainScore) continue; /* chi tiết phủ gần bằng ý chính: bỏ qua, tránh tranh cãi */
        var dv = viLines0[dIdx];
        if (mSeen[normOpt(dv)] || dv.length < 12) continue;
        if (!simOkWith(dv, [viLines0[mainIdx]].concat(mWrongs))) continue;
        mSeen[normOpt(dv)] = 1; mWrongs.push(dv);
      }
      var lastZh = zhLines0[mainIdx] || "";
      var stanceOk = /我觉得|我认为|应该|重要|其实/.test(lastZh) && !/谢谢|再见|祝你|祝大家|希望|打算|下次|明天见/.test(lastZh);
      if (mainIdx >= 0 && mainScore >= 3.0 && mainScore >= maxScoreAll && mainScore >= secondScoreAll * 1.25 && !mainAnecdote && stanceOk && mWrongs.length >= 3) {
        qs.push(finalize({
          section: "reading", type: "read-main",
          stem: "Câu nào sau đây nêu đúng Ý CHÍNH của bài đọc?",
          sub: "", passage: zh, passageTitle: title, speakText: null,
          explainHead: "Ý chính của bài 「" + title + "」: " + viLines0[mainIdx],
          explainBody: "Các phương án còn lại đều là chi tiết đúng trong bài nhưng chỉ là ý phụ — ý chính là câu bao quát toàn bộ bài đọc.",
          srcKey: "R" + level + "|" + passage.id + "|main"
        }, viLines0[mainIdx], mWrongs, rng));
      }
    }

    /* 4) THÁI ĐỘ / Ý KIẾN người viết: câu có dấu hiệu quan điểm
       (觉得/认为/希望/应该/重要/其实/没想到/相信/同意/反对/支持/
       满意/担心), không nằm trong lời thoại. Nhiễu: quan điểm ở
       bài khác, chi tiết trong bài bị đổi một điểm. */
    if (Number(level) >= 2 && caps.att > 0) {
      /* dấu hiệu lập trường phải là ngôi thứ nhất hoặc mệnh lệnh
         chuẩn mực: 支持/同意/希望 dùng như danh từ (支持体系) không
         phải thái độ tác giả */
      var ATT_RE = /我觉得|我认为|我希望|我相信|我同意|我反对|我支持|我现在|我个人|在我看来|区别在于|关键是|重要的是|说到底|应该|必须|重要|其实|没想到|值得|不应该/;
      var attCands = sents.filter(function (s, sIdx) {
        if (!ATT_RE.test(s) || s.length < 8 || s.length > 52 || isInterrogative(s) || s.indexOf("“") >= 0 || s.indexOf("”") >= 0) return false;
        /* câu thuật lại quan tâm của người thứ ba (家长更关心...) không
           phải thái độ của tác giả */
        if (/(父母|家长|妈妈|爸爸|老师|朋友|学生|孩子|他|她|他们|她们|大家|人们|有人|爷爷|奶奶|哥哥|姐姐|弟弟|妹妹|医生|邻居|同事|老板|经理|校长|专家|学者)[^，。；]{0,16}(觉得|认为|希望|担心|关心|关注|相信|同意|反对|说|表示)/.test(s)) return false;
        return sIdx >= Math.floor(sents.length * 2 / 3);
      });
      var otherAtt = [];
      (otherPassages || []).forEach(function (p) {
        splitSentences(p.zh).forEach(function (s) {
          if (ATT_RE.test(s) && s.length >= 8 && s.length <= 52 && s.indexOf("“") < 0 && !/(父母|家长|妈妈|爸爸|老师|朋友|学生|孩子|他|她|他们|她们|大家|人们|有人)[^，。；]{0,16}(觉得|认为|希望|担心|关心|关注|相信|同意|反对|说|表示)/.test(s)) otherAtt.push(s);
        });
      });
      var shuffledAtt = shuffle(attCands, rng);
      var attDone = 0;
      for (var ai2 = 0; ai2 < shuffledAtt.length && attDone < caps.att; ai2++) {
        var attS = shuffledAtt[ai2];
        var correctA = paraphraseSentenceE(attS, poolAll, rng, sentSet);
        if (!correctA) continue; /* thái độ cũng phải diễn đạt lại, không chép nguyên văn */
        var aWrongs = [], aSeen = {};
        aSeen[correctA] = 1;
        function tryAddA(cand, fromOther) {
          if (!cand || aSeen[cand] || aWrongs.length >= 3) return;
          if (/(去|来)一次[。！？；]?$/.test(cand) && !/每/.test(cand)) return; /* quan điểm bài khác cụt khung tần suất (固定去一次) */
          var _qaO = (cand.match(/[“「『]/g) || []).length, _qaC = (cand.match(/[”」』]/g) || []).length;
          if (_qaO !== _qaC) return; /* câu cụt ngoặc trích dẫn */
          /* quan điểm bài khác nhưng trùng >=2 từ nội dung với bài
             này (两种方式能配合 ~ 两者结合): thực chất đúng với bài */
          if (fromOther) {
            var cws = wordsInSentenceE(cand, 0).filter(function (x) { return String(x.h || "").length >= 2; });
            var overlap = 0;
            cws.forEach(function (x) { if (zh.indexOf(String(x.h)) >= 0) overlap++; });
            if (overlap >= 2) return;
            var candHan87 = hanOnly(cand), bgShared87 = 0, bgSeen87 = {};
            for (var bgi87 = 0; bgi87 + 1 < candHan87.length; bgi87++) { var bg87 = candHan87.substr(bgi87, 2); if (!bgSeen87[bg87] && zh.indexOf(bg87) >= 0) { bgSeen87[bg87] = 1; bgShared87++; } }
            if (bgShared87 >= 3) return; /* trùng >=3 bigram với bài (关系从一件小事开始): thực chất đúng với bài */
          }
          /* quan điểm bài khác nhưng cùng phán xét tích cực/tiêu cực
             với đáp án (老师说得很对 ~ 这句话很对): học viên cãi được */
          var POS_A = /对|正确|有道理|重要|有用|值得|应该|必须|希望|支持|同意|好|一起|互相|共同|同时|配合|结合|补上|理解|尊重|包容|接受|倾听|分享|合作|看见|温暖|温馨|幸福|快乐|高兴|开心|感动|感谢|满意|舒服|安心|放心|亲切|友好|和谐|美好|愉快|轻松|骄傲|自豪|珍惜|怀念|想念|甜蜜|自在|佩服|欣赏|感到|觉得|认为/; /* +từ cảm xúc/lập trường: 我感到这栋楼比以前温暖 được bài nâng đỡ (让我的生活更温暖了) */
          var NEG_A = /不对|错误|反对|不应该|没用|不好/;
          if (fromOther) {
            var STANCE_GROUPS_A = [["互相", "一起", "共同", "同时", "配合", "结合", "补上", "合作", "分享"], ["理解", "尊重", "包容", "接受", "倾听", "看见", "体谅"], ["重要", "有用", "值得", "应该", "必须", "需要"], ["支持", "同意", "赞成"], ["反对", "不对", "错误", "不应该"], ["希望", "相信", "愿意"], ["关系", "小事", "积累", "渐渐", "一点点", "邻居", "帮忙"], ["隐私", "同意", "拒绝", "点击", "授权", "习惯"], ["当回事", "被当成", "说服", "信任", "限制条件", "复制品", "被骗", "公众", "结论"], ["被骗", "信任", "当回事", "说服", "限制", "结论", "理解", "尊重"], ["温暖", "温馨", "幸福", "快乐", "高兴", "开心", "感动", "感谢", "满意", "舒服", "安心", "放心", "亲切", "友好", "和谐", "美好", "愉快", "轻松", "骄傲", "自豪", "珍惜", "怀念", "想念", "甜蜜", "自在", "佩服", "欣赏"]]; /* +nhóm cảm xúc: nhiễu chứa 温暖 mà bài cũng kết bằng 温暖 là thực chất đúng với bài */
            for (var sg = 0; sg < STANCE_GROUPS_A.length; sg++) {
              var inCand = STANCE_GROUPS_A[sg].some(function (w) { return cand.indexOf(w) >= 0; });
              var inZh = STANCE_GROUPS_A[sg].some(function (w) { return zh.indexOf(w) >= 0; });
              if (inCand && inZh) return; /* cùng nhóm lập trường với bài (互相补上 ~ 一起看/同时被看见): thực chất đúng với bài */
            }
          }
          if ((POS_A.test(correctA) && POS_A.test(cand)) || (NEG_A.test(correctA) && NEG_A.test(cand))) return;
          if (!simOkWith(cand, [correctA].concat(aWrongs))) return;
          aSeen[cand] = 1; aWrongs.push(cand);
        }
        var shuffledOtherAtt = shuffle(otherAtt, rng);
        for (var oa = 0; oa < shuffledOtherAtt.length && aWrongs.length < 2; oa++) {
          tryAddA(paraphraseSentenceE(shuffledOtherAtt[oa], poolAll, rng, sentSet) || shuffledOtherAtt[oa], true);
        }
        var mutPool = shuffle(sents.filter(function (s) { return s !== attS && s.length >= 8 && s.length <= 52 && !isInterrogative(s) && !ATT_RE.test(s); }), rng); /* câu quan điểm khác trong bài: đổi chi tiết hiếm khi làm sai */
        for (var mp = 0; mp < mutPool.length && aWrongs.length < 3; mp++) {
          var mutA2 = mutateSentence(mutPool[mp], zh, sentSet, poolAll, rng);
          if (mutA2) tryAddA(mutA2);
        }
        if (aWrongs.length < 3) continue;
        qs.push(finalize({
          section: "reading", type: "read-attitude",
          stem: "Thái độ / ý kiến của người viết được thể hiện qua bài đọc là gì?",
          sub: "", passage: zh, passageTitle: title, speakText: null,
          explainHead: "Câu thể hiện quan điểm trong bài: " + attS,
          explainBody: "Đáp án đúng diễn đạt lại quan điểm đó. Các phương án còn lại là quan điểm ở bài khác hoặc chi tiết bị đổi — không phải thái độ của người viết trong bài này.",
          srcKey: "R" + level + "|" + passage.id + "|att|" + hashStr(attS)
        }, correctA, aWrongs, rng));
        attDone++;
      }
    }

    /* 5) Điền THÔNG TIN đúng theo bài (số / thứ / buổi / mốc thời gian) */
    var factDone = 0;
    var factSents = shuffle(sents.filter(function (s) { return s.length >= 8 && s.length <= 62; }), rng);
    for (var fi2 = 0; fi2 < factSents.length && factDone < caps.fact; fi2++) {
      var fs = factSents[fi2];
      var slots = [];
      var dm;
      var digitRe = /\d+/g;
      while ((dm = digitRe.exec(fs)) !== null) {
        (function (tok, idx) {
          var n = parseInt(tok, 10);
          var alts = n > 1000 ? [n + 1, n - 1, n + 2, n + 5] : [n + 1, n - 1, n + 2, n + 10, n * 2, n + 3];
          slots.push({ i: idx, t: tok, vars: alts.filter(function (v) { return v > 0 && v !== n; }).map(String) });
        })(dm[0], dm.index);
      }
      var wdRe = /(星期|周)([一二三四五六日天])/g;
      while ((dm = wdRe.exec(fs)) !== null) {
        (function (tok, idx, dayCh) {
          slots.push({ i: idx, t: tok, vars: WEEKDAY_CHARS.split("").filter(function (c) { return c !== dayCh; }).map(function (c) { return tok.slice(0, tok.length - 1) + c; }).filter(function (v) { return WEEKDAY_GROUP_E[v] !== WEEKDAY_GROUP_E[tok]; }) }); /* 周天=周日 cùng một ngày: không làm nhiễu */
        })(dm[0], dm.index, dm[2]);
      }
      var FACT_DISJOINT = { "上午": ["下午", "晚上"], "下午": ["上午", "晚上", "早上"], "晚上": ["早上", "上午", "下午"], "早上": ["晚上", "下午"], "早晨": ["晚上", "下午"], "夜里": ["早上", "上午"], "中午": ["晚上", "早上"], "白天": ["晚上"] };
      DAYPARTS.concat(DAYWORDS).forEach(function (tw) {
        var ix = fs.indexOf(tw);
        if (ix >= 0 && DAYWORDS.indexOf(tw) >= 0 && (/如果|要是|只要|无论|每当|假如/.test(fs) || /(今天|明天|后天|今晚|明晚|今早|明早|本周|这周|本月|这个月)[^，。；]{0,4}不[^，。；]{0,10}(就会|便会|就|便)/.test(fs))) ix = -1; /* nguyên lý chung + khung hạn-chót phủ định (今天不做就会拖垮 -> 后天 vẫn đúng a-fortiori): ngày nào cũng đúng */
        if (ix >= 0 && DAYPARTS.indexOf(tw) >= 0 && /来得及|也完全|还可以|也行|没问题|赶得上/.test(fs)) ix = -1; /* X也来得及: đổi sang buổi sớm hơn vẫn đúng (晚上回复来得及→下午) */
        if (ix >= 0) {
          var fam = DAYPARTS.indexOf(tw) >= 0 ? DAYPARTS : DAYWORDS;
          var vars = FACT_DISJOINT[tw] || fam.filter(function (x) { return x !== tw; });
          if (/[六七八九十]点|十一点|十二点/.test(fs)) vars = vars.filter(function (x) { return !((tw === "下午" && x === "晚上") || (tw === "晚上" && x === "下午")); }); /* 下午八点=晚上八点=20:00 */
          slots.push({ i: ix, t: tw, vars: vars });
        }
      });
      var numRe = /[一二三四五六七八九十两]+(?=[点岁个本张件条只双把杯瓶碗块元角分秒天周月年号楼层路次遍课种样口家间辆班人])/g;
      while ((dm = numRe.exec(fs)) !== null) {
        if (dm[0] === "十" && fs.charAt(dm.index - 1) === "十") continue;
        if (dm[0] === "一" && "样下共".indexOf(fs.charAt(dm.index + 1)) >= 0) continue;
        if (fs.slice(dm.index + dm[0].length, dm.index + dm[0].length + 2) === "点儿") continue; /* 一点儿 cụm cố định ở read-fact cũng không đổi số */
        if (/^(一路|一直|一起|一向|一贯|一律|一再|一连|一气|一口|一心|一意|一手|一脚|一头|一脸|一身)/.test(fs.slice(dm.index, dm.index + 2))) continue; /* cụm cố định 一路 ở read-fact cũng không đổi số */
        if (/^(一肚子|一脑子|一嗓子|一脖子|一腰子|一肠子|一爪子|一蹄子|一样子|一面子|一里子|一日 子|一月子|一性子|一胆子|一法子|一路子|一圈子|一位子|一牌子|一章子|一印子|一格子|一架子|一箱子|一柜子|一篮子|一筐子|一袋子|一包子|一饺子|一丸子|一粽子|一影子)/.test(fs.slice(dm.index, dm.index + 3))) continue;
        if (dm.index > 0 && fs.charAt(dm.index - 1) === "同") continue; /* 同一条 cụm cố định ở read-fact cũng không đổi số */
        if (dm[0] === "一" && /^(个|名|位)/.test(fs.charAt(dm.index + 1)) && /(他|她|我|你|它)是$/.test(fs.slice(Math.max(0, dm.index - 3), dm.index))) continue; /* chủ ngữ số ít + 是+一(个)人 ở read-fact cũng không đổi số */
        (function (tok, idx) {
          if (/不只|不仅|不光|不单|不但/.test(fs)) return; /* khung nguyên lý 不只…也…: đổi số vẫn đúng (一次->七次) */
          if (/不再|没再/.test(fs)) return; /* khung phủ định thói quen: không mở 3 ứng dụng nữa thì 10 cũng đúng (我不再同时打开三个 -> 十个) */
          if (/(再等|再过|等|过)[^。；]{0,20}(就好|就行|就可以了|就够了|就够|就来得及|就没问题|就到了)/.test(fs)) return; /* khung đủ-thời-gian đơn điệu: chờ 20 phút đủ thì 40 phút cũng đủ (再等二十分钟就好) */
          if (/(年|个月|天|周|星期|小时|分钟|日|夜)[^。；]{0,30}(变少|变多|减少|增加|增多|变慢|变快|更少|更多|越来越少|越来越慢|越来越快)/.test(fs)) return; /* khung tỷ lệ đơn điệu: đổi đơn vị thời gian giữ nguyên chiều thay đổi (一年看的书变少了 -> 十年 vẫn đúng) */
          if (/(每天|每次|每回|长期)[^。；]{0,30}(少|多)[^。；，]{0,4}[一二三四五六七八九十两0-9]|(少|多)[^。；，]{0,4}[一二三四五六七八九十两0-9]+(条|个|次|件|本|张|天|分钟|小时|元|块|杯|碗|瓶|口|步|遍|趟)[^。；]{0,24}(就是|等于|相当于|意味着|长期|存钱|积累|省下|节约)/.test(fs)) return; /* nguyên lý a-fortiori 少N: giảm nhiều hơn càng đúng (每天少转一条…存钱 -> 三条 vẫn đúng) */
          if (/(个月|天|年|周|星期|小时|分钟|日|夜)(以后|之后)[^。；]{0,28}(能|可以|基本|已经|渐渐|慢慢|习惯|适应|学会|掌握|分开|变好|好转|稳定|熟悉|熟练)/.test(fs)) return; /* trạng thái đạt được sau X tháng bao hàm tháng lớn hơn (两个月以后基本能分开 -> 三/四个月 vẫn đúng) */
          if (/[一二三四五六七八九十两0-9]+(天|小时|分钟|周|个月|年)[^，。；]{0,4}不[^，。；]{0,10}(就会|便会|就|便)/.test(fs)) return; /* khung hạn-chót phủ định theo thời lượng (三天不做就会拖垮 -> 五天 vẫn đúng a-fortiori) */
          var vars = mutateCnNumeral(tok);
          if (vars && /[种个]/.test(fs.charAt(idx + tok.length))) vars = vars.filter(function (v) { return v !== "二"; }); /* 二种/二个 không chuẩn ở read-fact */
          if (vars && fs.charAt(idx - 1) === "第") vars = vars.filter(function (v) { return v !== "两"; }); /* số thứ tự không dùng 两 ở read-fact */
          if (vars && /允许|许可|准许|获准|至多|最多|不超过|不多于|上限/.test(fs)) { var tv100 = cnNumValE(tok); vars = vars.filter(function (v) { var vv = cnNumValE(v); return vv != null && tv100 != null && vv > tv100; }); } /* khung cho phép/trần: số nhỏ hơn vẫn trong phạm vi cho phép (允许每周两天 -> 一天 vẫn đúng), chỉ số lớn hơn mới sai */
          if (vars && /[一二三四五六七八九十两0-9]+(天|个月|年|周|星期|小时|分钟|日|夜)[^，。；]{0,3}(都|也)?(没|没有|不曾|未曾)/.test(fs)) { var tv102 = cnNumValE(tok); vars = vars.filter(function (v) { var vv = cnNumValE(v); return vv != null && tv102 != null && vv > tv102; }); } /* thời lượng phủ định: hai ngày không nhắn thì một ngày cũng không nhắn — chỉ số lớn hơn mới sai (我两天都没主动发消息 -> 一天 vẫn đúng) */
          if (vars && /不到|不足|未满|未到|少于|低于/.test(fs.slice(Math.max(0, idx - 4), idx))) { var tv103 = cnNumValE(tok); vars = vars.filter(function (v) { var vv = cnNumValE(v); return vv != null && tv103 != null && vv < tv103; }); } /* trần phủ định: 不到三个月 -> 七/十个月 vẫn đúng (chưa tới 3 tháng thì cũng chưa tới 7), chỉ số nhỏ hơn mới sai */
          if (vars && /至少|最少|不少于|不低于|超过|多于|高于/.test(fs.slice(Math.max(0, idx - 4), idx))) { var tv103b = cnNumValE(tok); vars = vars.filter(function (v) { var vv = cnNumValE(v); return vv != null && tv103b != null && vv > tv103b; }); } /* sàn: 至少三天 -> hai ngày cũng đúng (ít nhất 3 thì cũng ít nhất 2), chỉ số lớn hơn mới sai */
          if (vars && vars.length >= 3) slots.push({ i: idx, t: tok, vars: vars });
        })(dm[0], dm.index);
      }
      slots = slots.filter(function (sl) { return countOcc(zh, sl.t) === 1; });
      if (!slots.length) continue;
      var slot = pickOne(slots, rng);
      var blankedF = fs.slice(0, slot.i) + "＿＿" + fs.slice(slot.i + slot.t.length);
      var fwrongs = [], seenF = {};
      /* nhiễu ưu tiên giá trị XUẤT HIỆN Ở NƠI KHÁC trong bài — người
         quét bài sẽ thấy nhiều phương án "có trong bài" và buộc phải
         đọc đúng câu chứa thông tin. */
      var varsAll = slot.vars.slice();
      if (/^\d+$/.test(slot.t)) {
        var pdm, pdRe = /\d+/g;
        while ((pdm = pdRe.exec(zh)) !== null) {
          if (pdm[0] !== slot.t && varsAll.indexOf(pdm[0]) < 0) varsAll.push(pdm[0]);
        }
      }
      var inPassVars = varsAll.filter(function (v) { return zh.indexOf(v) >= 0; });
      var outPassVars = varsAll.filter(function (v) { return zh.indexOf(v) < 0; });
      var shuffledVars = shuffle(inPassVars, rng).concat(shuffle(outPassVars, rng));
      for (var vj = 0; vj < shuffledVars.length && fwrongs.length < 3; vj++) {
        var v = shuffledVars[vj];
        if (seenF[v]) continue;
        var filled = fs.slice(0, slot.i) + v + fs.slice(slot.i + slot.t.length);
        if (sentSet[filled.replace(/\s+/g, "")]) continue;
        /* giờ mốc cuối/đầu: bài nói 看到九点 thì 晚上九点看电视
           vẫn đúng tại mốc 9 giờ — nhiễu bị bài suy ra */
        if (fs.charAt(slot.i + slot.t.length) === "点" && new RegExp("(看到|看到|一直到|直到|到|从)" + v + "点").test(zh)) continue;
        seenF[v] = 1;
        fwrongs.push(v);
      }
      if (fwrongs.length < 3) continue;
      qs.push(finalize({
        section: "reading", type: "read-fact",
        stem: "Điền thông tin ĐÚNG theo bài đọc vào chỗ trống trong câu sau:",
        sub: blankedF, passage: zh, passageTitle: title, speakText: null,
        explainHead: fs,
        explainBody: "Thông tin đúng trong bài: " + slot.t + " — hãy tìm lại câu này trong bài đọc để đối chiếu.",
        srcKey: "R" + level + "|" + passage.id + "|fact|" + hashStr(fs + "|" + slot.t),
        sourceSentence: fs, targetWord: slot.t
      }, slot.t, fwrongs, rng));
      factDone++;
    }

    /* 6) Nghĩa của một câu trong bài — nhiễu là bản dịch GIỐNG NHẤT
       của các câu khác cùng bài (xếp hạng độ giống tiếng Việt),
       không còn lấy câu kề bên một cách máy móc. */
    var zhLines = passageLines(passage.zh), viLines = passageLines(passage.vi);
    if (zhLines.length >= 4 && zhLines.length === viLines.length) {
      var viCount = {};
      viLines.forEach(function (v) { var k = normOpt(v); viCount[k] = (viCount[k] || 0) + 1; });
      var meanCands = [];
      zhLines.forEach(function (zl, idx) {
        if (zl.length < 10 || zl.length > 48) return;
        if (splitSentences(zl).length !== 1) return;
        if (viLines[idx].length < 8) return;
        if (viCount[normOpt(viLines[idx])] !== 1) return;
        meanCands.push(idx);
      });
      var nMean = 0;
      var shuffledMean = shuffle(meanCands, rng);
      for (var mi = 0; mi < shuffledMean.length && nMean < caps.mean; mi++) {
        var li2 = shuffledMean[mi];
        var correctVi = viLines[li2];
        if (zhLines[li2].indexOf("高架桥") >= 0) correctVi = correctVi.replace(/đường cao tốc|cao tốc/g, "cầu vượt"); /* sửa dịch sai trong dữ liệu đọc: 高架桥 là cầu vượt, không phải 高速公路 cao tốc */
        var candIdx = [];
        viLines.forEach(function (v, j) { if (j !== li2) candIdx.push(j); });
        candIdx.sort(function (a, b) {
          var da = textDiceE(viLines[a], correctVi) - Math.abs(a - li2) * 0.01;
          var db = textDiceE(viLines[b], correctVi) - Math.abs(b - li2) * 0.01;
          return db - da;
        });
        var mwrongs = [], seenM = {};
        var targetHan87 = hanOnly(zhLines[li2]);
        for (var cj = 0; cj < candIdx.length && mwrongs.length < 3; cj++) {
          var candHan87b = hanOnly(zhLines[candIdx[cj]]), bgSh87 = 0, bgSn87 = {};
          for (var bgi87b = 0; bgi87b + 1 < candHan87b.length; bgi87b++) { var bg87b = candHan87b.substr(bgi87b, 2); if (!bgSn87[bg87b] && targetHan87.indexOf(bg87b) >= 0) { bgSn87[bg87b] = 1; bgSh87++; } }
          if (bgSh87 >= 3) continue; /* câu khác diễn đạt cùng một ý (只重复昨天 ~ 被过去决定): nghĩa của nó cũng đúng cho câu đích */
          var v2 = viLines[candIdx[cj]];
          var k2 = normOpt(v2);
          if (k2 === normOpt(correctVi) || seenM[k2]) continue;
          if (!simOkWith(v2, [correctVi].concat(mwrongs))) continue;
          seenM[k2] = 1; mwrongs.push(v2);
        }
        if (mwrongs.length < 3) continue;
        qs.push(finalize({
          section: "reading", type: "read-sentmean",
          stem: "Trong bài đọc có câu: 「" + zhLines[li2] + "」 Câu này có nghĩa là gì?",
          sub: "", passage: zh, passageTitle: title, speakText: null,
          explainHead: zhLines[li2],
          explainBody: "Nghĩa đúng: " + correctVi + "\nCác lựa chọn còn lại là nghĩa của những câu khác trong cùng bài — đọc kỹ từng chi tiết nhé!",
          srcKey: "R" + level + "|" + passage.id + "|mean|" + li2,
          sourceSentence: zhLines[li2]
        }, correctVi, mwrongs, rng));
        nMean++;
      }
    }

    /* 7) Sắp xếp thứ tự câu trong đoạn (chỉ bản blueprint) */
    if (opts && opts.order) {
      var win = null;
      for (var wi = 0; wi + 3 < sents.length && !win; wi++) {
        var cand = sents.slice(wi, wi + 4);
        var okWin = cand.every(function (x) { return x.length >= 6 && x.length <= 42; });
        var dupCheck = {};
        cand.forEach(function (x) { dupCheck[x] = (dupCheck[x] || 0) + 1; });
        if (okWin && Object.keys(dupCheck).length === 4) win = cand;
      }
      if (win) {
        qs.push(makeOrderQuestion({
          section: "reading", type: "read-order",
          stem: "Sắp xếp 4 câu sau theo đúng thứ tự trong bài đọc:",
          sub: "", passage: zh, passageTitle: title, speakText: null,
          explainHead: "Thứ tự đúng trong bài:",
          explainBody: win.join("\n"),
          srcKey: "R" + level + "|" + passage.id + "|ord"
        }, win, rng));
      }
    }

    /* 8) Điền từ vào đoạn (kiểu 选词填空 của đề thật): khoét từ trong
       câu trích bài, nhiễu hợp khung + gần trường nghĩa (v2). */
    var clozeDone = 0;
    var shuffledSents = shuffle(sents, rng);
    for (var si = 0; si < shuffledSents.length && clozeDone < caps.cloze; si++) {
      var s = shuffledSents[si];
      var inSent = poolAll.filter(function (w) { return String(w.h || "").length >= 2 && s.indexOf(String(w.h)) >= 0; });
      if (!inSent.length) inSent = poolAll.filter(function (w) { return String(w.h || "").length >= 1 && s.indexOf(String(w.h)) >= 0; });
      if (!inSent.length) continue;
      var candWords = shuffle(inSent, rng);
      for (var cwi = 0; cwi < candWords.length && clozeDone < caps.cloze; cwi++) {
        var cw = candWords[cwi];
        if (GLOSS_DENY_E[cw.h]) continue; /* giải thích hiện gloss của từ đích (脉络 lọt ở read-cloze: chỉ write-cloze có cổng này) */
        var blanked = blankOutSmart(s, cw.h);
        if (!blanked) continue;
        if (cleanIndexOf(s, cw.h) < 0) continue; /* từ đích vắt qua ranh giới từ khác (车库|存车桩 -> 库存) */
        if (dehuaPossessiveE(cw.h, blanked)) continue; /* 老师的话 sở hữu, không phải 的话 điều kiện */
        if (fusedClauseE(s, cw.h)) continue; /* hai mệnh đề dính thiếu dấu phẩy trong câu trích bài */
        if (coarseClassE(cw).adj && s.indexOf("又" + cw.h + "又") >= 0) continue; /* khung 又X又Y trong đoạn văn cũng mở (笨重/娇气) */
        if (contentConstraintCountE(s, cw.h) < (coarseClassE(cw).noun ? 3 : ((coarseClassE(cw).verb && (/＿＿[。！？；，、\s]*$/.test(blanked) || blanked.indexOf("＿＿") === 0 || /[。；，]＿＿/.test(blanked) || /＿＿[了过]/.test(blanked) || /(想|要|打算|希望|准备|计划|愿意|喜欢|决定)＿＿/.test(blanked))) || (coarseClassE(cw).adj && /(非常|很|太|更|最|比较|特别|真|挺|也|都|还|十分|极其|相当|格外|分外|尤其)＿＿/.test(blanked)) ? 3 : 1))) continue; /* khe danh từ cần ngữ cảnh khóa (我去商店买＿＿: 东西/水果) */
      if (/不是＿＿[^。]*而是/.test(blanked)) continue; /* khung 不是X而是: X đối lập nào cũng điền được */
        if (!passageClozePinE(cw, s, blanked)) continue; /* khung đoạn văn phải ghim đích hai phía/đồng nghĩa như clozeFrameEligibleE */
        var cwrongs = distractors(poolAll, function (x) { return x.h; }, normOpt, cw.h, 3, rng, null, clozeRejectFn(cw, blanked, s, zh),
          { target: cw, field: "h", blanked: blanked, level: level, poolKind: "all", rejectKey: "cloze", passageZh: zh, cacheSalt: "cp|" + passage.id + "|" + hashStr(blanked) });
        if (cwrongs.length < 3) continue;
        qs.push(finalize({
          section: "reading", type: "read-cloze",
          stem: "Điền từ thích hợp vào chỗ trống trong câu trích từ bài đọc:",
          sub: blanked, passage: zh, passageTitle: title, speakText: null,
          explainHead: s,
          explainBody: "Từ cần điền: " + String(cw.h) + " (" + String(cw.p) + ") — " + String(cw.m),
          srcKey: "R" + level + "|" + passage.id + "|cloze|" + cw.h,
          sourceSentence: s, targetWord: String(cw.h)
        }, String(cw.h), cwrongs, rng));
        clozeDone++;
      }
    }
    return shuffle(qs, rng);
  }

  function passageClozePinE(cw, s, blanked) {
    var ccE = contentConstraintCountE(s, cw.h);
    if (ccE < 5) return false;
    var posT = String(s).indexOf(String(cw.h || ""));
    var adjT = wordAdjE()[String(cw.h || "")];
    var pinL = false, pinR = false;
    if (adjT && posT >= 0) {
      var pCh = posT > 0 ? s.charAt(posT - 1) : "";
      var nCh = s.charAt(posT + String(cw.h || "").length);
      pinL = !!(pCh && adjT.L[pCh]); pinR = !!(nCh && adjT.R[nCh]);
    }
    var synT = synRankE(cw);
    var tToks = meaningTokensE(String(cw.m || ""));
    var synLink = false, glossLink = false;
    wordsInSentenceE(String(s || ""), 0).forEach(function (x) {
      if (String(x.h || "") === String(cw.h || "")) return;
      if (synT && x.entry_id && synT[String(x.entry_id)] != null) synLink = true;
      if (meaningTokensE(String(x.m || "")).some(function (t) { return tToks.indexOf(t) >= 0; })) glossLink = true;
    });
    var frameLink = synLink || glossLink;
    if (!((pinL && pinR) || ((pinL || pinR) && frameLink) || (synLink && ccE >= 7))) return false;
    var cls = coarseClassE(cw);
    if (cls.noun && (blanked.indexOf("＿＿") === 0 || /[。；，]＿＿/.test(blanked)) && !(synLink && ccE >= 7)) return false; /* chủ ngữ đầu mệnh đề trong đoạn văn mở (思绪慢慢飘到) */
    if (/＿＿的[。！？；，、\s]*$/.test(blanked) && !(synLink && ccE >= 7)) return false;
    if (/[0-9一二两三四五六七八九十]+(个)?(月|天|年|周|星期|小时|分钟|日|夜)＿＿后/.test(blanked) && !(synLink && ccE >= 7)) return false;
    var nextW = (byHanziE()[String(s).substr(posT + String(cw.h || "").length, 2)] || [])[0] || (byHanziE()[String(s).substr(posT + String(cw.h || "").length, 1)] || [])[0];
    if ((cls.noun || cls.adj) && nextW && coarseClassE(nextW).adj && !(synLink && ccE >= 7)) return false;
    return true;
  }

  function genWritingPassageCloze(level, poolAll, passages, rng) {
    if (!passages.length) return null;
    for (var t = 0; t < 16; t++) {
      var p = pickOne(passages, rng);
      var pzh = String(p.zh || "").replace(/靠透支撑/g, "靠透支支撑"); /* sửa chữ thiếu 支 của hsk5-29 ở tầng hiển thị */
      var sents = splitSentences(pzh).filter(function (s) { return s.length >= 12; });
      if (!sents.length) continue;
      var s = pickOne(sents, rng);
      var inSent = poolAll.filter(function (w) { return String(w.h || "").length >= 2 && s.indexOf(String(w.h)) >= 0; });
      if (!inSent.length) continue;
      var cw = pickOne(inSent, rng);
      if (GLOSS_DENY_E[cw.h]) continue; /* giải thích hiện gloss của từ đích */
      var blanked = blankOutSmart(s, cw.h);
      if (!blanked) continue;
      if (cleanIndexOf(s, cw.h) < 0) continue; /* ranh giới từ sạch */
      if (dehuaPossessiveE(cw.h, blanked)) continue; /* 老师的话 sở hữu, không phải 的话 điều kiện */
      if (fusedClauseE(s, cw.h)) continue; /* hai mệnh đề dính thiếu dấu phẩy trong câu trích bài */
        if (coarseClassE(cw).adj && s.indexOf("又" + cw.h + "又") >= 0) continue; /* khung 又X又Y mở (笨重/娇气) */
      if (contentConstraintCountE(s, cw.h) < (coarseClassE(cw).noun ? 3 : ((coarseClassE(cw).verb && (/＿＿[。！？；，、\s]*$/.test(blanked) || blanked.indexOf("＿＿") === 0 || /[。；，]＿＿/.test(blanked) || /＿＿[了过]/.test(blanked) || /(想|要|打算|希望|准备|计划|愿意|喜欢|决定)＿＿/.test(blanked))) || (coarseClassE(cw).adj && /(非常|很|太|更|最|比较|特别|真|挺|也|都|还|十分|极其|相当|格外|分外|尤其)＿＿/.test(blanked)) ? 3 : 1))) continue;
      if (/不是＿＿[^。]*而是/.test(blanked)) continue; /* khung 不是X而是: X đối lập nào cũng điền được */
        if (!passageClozePinE(cw, s, blanked)) continue; /* khung đoạn văn phải ghim đích hai phía/đồng nghĩa như clozeFrameEligibleE */
      var wrongs = distractors(poolAll, function (x) { return x.h; }, normOpt, cw.h, 3, rng, null, clozeRejectFn(cw, blanked, s, pzh),
        { target: cw, field: "h", blanked: blanked, level: level, poolKind: "all", rejectKey: "cloze", passageZh: pzh, cacheSalt: "cw|" + p.id + "|" + hashStr(blanked) });
      if (wrongs.length < 3) continue;
      return finalize({
        section: "writing", type: "write-cloze",
        stem: "Điền từ thích hợp vào chỗ trống trong câu trích từ bài đọc (điền khuyết nâng cao):",
        sub: blanked, passage: pzh, passageTitle: String(p.title || ""), speakText: null,
        explainHead: s,
        explainBody: "Từ cần điền: " + String(cw.h) + " (" + String(cw.p) + ") — " + String(cw.m),
        srcKey: "W" + level + "|pcloze|" + p.id + "|" + cw.h,
        sourceSentence: s, targetWord: String(cw.h)
      }, String(cw.h), wrongs, rng);
    }
    return null;
  }

  function fallbackPassage(level, poolEx, rng) {
    /* Khi kho bài đọc không sẵn sàng: ghép 3–4 câu ví dụ dài thành
       "đoạn văn luyện tập" để phần Đọc vẫn sinh được câu hỏi. */
    var longs = poolEx.filter(function (w) { return hanOnly(w.example).length >= 10; });
    if (longs.length < 4) return null;
    var chosen = shuffle(longs, rng).slice(0, 4);
    return {
      id: "fallback-" + level, level: level, title: "Đoạn văn luyện tập (ghép từ câu ví dụ)",
      zh: chosen.map(function (w) { return String(w.example); }).join(""),
      fallback: true
    };
  }

  /* ---------------- Blueprint đề thật + chế độ thi ----------------
     sec: [khóa phần, số câu, số giây] theo thứ tự đề thật.
     thang: tổng điểm tối đa; dat: mốc đạt. Mỗi phần quy thang 100. */
  var BLUEPRINT = {
    1: { sec: [["listen", 20, 780], ["reading", 20, 1020]], scale: 200, pass: 120 },
    2: { sec: [["listen", 35, 1500], ["reading", 25, 1320]], scale: 200, pass: 120 },
    3: { sec: [["listen", 40, 2100], ["reading", 30, 1800], ["writing", 10, 900]], scale: 300, pass: 180 },
    4: { sec: [["listen", 45, 1800], ["reading", 40, 2400], ["writing", 15, 1500]], scale: 300, pass: 180 },
    5: { sec: [["listen", 45, 1800], ["reading", 45, 2700], ["writing", 10, 2400]], scale: 300, pass: 180 },
    6: { sec: [["listen", 50, 2100], ["reading", 50, 3000], ["writing", 10, 2700]], scale: 300, pass: 180, writingSub: true }
  };
  var SIM_BLUEPRINT = { sec: [["listen", 20, 1500], ["reading", 20, 1800], ["writing", 10, 1200]], scale: 300, pass: 180, simulated: true };
  function blueprintFor(level) {
    return BLUEPRINT[Number(level)] || SIM_BLUEPRINT;
  }
  function reducedCounts(bp) {
    var totalQ = bp.sec.reduce(function (a, s) { return a + s[1]; }, 0);
    var f = 20 / totalQ;
    return bp.sec.map(function (s) { return Math.max(2, Math.round(s[1] * f)); });
  }
  /* ÁP CHUẨN 2026-11-24: chia số câu theo tỉ lệ (vd 40/30/30) bằng
     phương pháp phần dư lớn nhất — tổng luôn đúng số câu của phần,
     mỗi dạng lệch tỉ lệ lý tưởng chưa tới 1 câu. */
  function quotaCounts(total, weights) {
    var raw = weights.map(function (w) { return total * w; });
    var out = raw.map(function (v) { return Math.floor(v); });
    var left = total - out.reduce(function (a, b) { return a + b; }, 0);
    var order = raw.map(function (v, i) { return { i: i, frac: v - Math.floor(v) }; })
      .sort(function (a, b) { return (b.frac - a.frac) || (a.i - b.i); });
    for (var k = 0; k < left; k++) out[order[k % order.length].i]++;
    return out;
  }
  var SIZE_SPEC = {
    mini: { total: 10, listen: 3, vocab: 4, reading: 3, passages: 1, seconds: 600, label: "Mini · 10 câu · 10 phút" },
    standard: { total: 20, listen: 6, vocab: 8, reading: 6, passages: 2, seconds: 1500, label: "Chuẩn · 20 câu · 25 phút" }
  };
  var MODE_LABEL = {
    full: "Thi thật mô phỏng",
    reduced: "Thi rút gọn",
    catalog: "Đề thư viện (rút gọn)",
    mini: "Luyện nhanh Mini",
    standard: "Luyện nhanh Chuẩn"
  };

  /* ---------------- Sinh đề kiểu v1 (Mini / Chuẩn) ---------------- */
  function generateLegacyExam(level, sizeKey, rng) {
    var spec = SIZE_SPEC[sizeKey] || SIZE_SPEC.mini;
    var poolAll = wordsOfLevel(level);
    var poolEx = exampleWordsOfLevel(level);
    var used = {};
    var questions = [];
    function fresh(q) {
      if (!q) return false;
      if (used[q.srcKey]) return false;
      used[q.srcKey] = 1;
      return true;
    }
    function safeGen(fn) { try { return fn(); } catch (e) { return null; } } /* VÁ 2026-11-24 */
    var listenMakers = [genListenMeaning, genListenSentence];
    var li = 0, guard = 0;
    while (li < spec.listen && guard++ < 80) {
      var q = safeGen(function () { return listenMakers[li % 2](level, poolEx, rng); });
      if (fresh(q)) { questions.push(q); li++; }
    }
    var vocabMakers = [genVocabMeaning, genCloze, genVocabPinyin];
    var order = shuffle([0, 1, 2], rng);
    var vi2 = 0; guard = 0;
    while (vi2 < spec.vocab && guard++ < 120) {
      var mk = vocabMakers[order[vi2 % 3]];
      var q2 = safeGen(function () {
        return mk === genCloze ? genCloze(level, poolAll, poolEx, rng)
          : mk === genVocabPinyin ? genVocabPinyin(level, poolAll, rng)
          : genVocabMeaning(level, poolAll, rng);
      });
      if (fresh(q2)) { questions.push(q2); vi2++; }
    }
    var passages = passagesOfLevel(level);
    var chosenPassages = shuffle(passages, rng).slice(0, spec.passages);
    if (!chosenPassages.length) {
      var fb = fallbackPassage(level, poolEx, rng);
      if (fb) chosenPassages = [fb];
    }
    var ri = 0;
    for (var pi = 0; pi < chosenPassages.length && ri < spec.reading; pi++) {
      var others = passages.filter(function (p) { return p !== chosenPassages[pi]; });
      var pqs = safeGen(function () { return passageQuestions(level, chosenPassages[pi], poolAll, rng, others, null); }) || [];
      for (var qi = 0; qi < pqs.length && ri < spec.reading; qi++) {
        if (fresh(pqs[qi])) { questions.push(pqs[qi]); ri++; }
      }
    }
    guard = 0;
    while (questions.length < spec.total && guard++ < 200) {
      var q3 = safeGen(function () { return genVocabMeaning(level, poolAll, rng); });
      if (fresh(q3)) questions.push(q3);
    }
    var plan = [
      { key: "listen", count: spec.listen, seconds: 0 },
      { key: "vocab", count: spec.vocab, seconds: 0 },
      { key: "reading", count: spec.reading, seconds: 0 }
    ];
    return {
      level: Number(level), mode: sizeKey, sizeKey: sizeKey, spec: spec,
      questions: questions, total: questions.length,
      seconds: spec.seconds, sectionPlan: plan,
      scaleMax: 300, passMark: 180,
      passagesUsed: chosenPassages.map(function (p) { return p.id; }),
      generatedAt: Date.now()
    };
  }

  /* VÁ 2026-11-24: bọc an toàn cho passageQuestions — một bài đọc lỗi
     chỉ làm đề thiếu vài câu, không giết cả lượt sinh đề. */
  function passageQuestionsSafe(level, passage, poolAll, rng, otherPassages, opts) {
    try { return passageQuestions(level, passage, poolAll, rng, otherPassages, opts) || []; }
    catch (e) { return []; }
  }

  /* ÁP CHUẨN 2026-11-24 — trích TỪ ĐÍCH của một câu hỏi để khử
     trùng từ vựng XUYÊN SUỐT cả đề (mỗi từ tối đa 1 lần/đề):
       · targetWord của sắp xếp/điền khuyết (trừ read-fact: đích là
         thông tin số/thời gian trong bài, không phải từ vựng);
       · srcKey của các generator nghe/từ vựng/viết;
       · với dạng mà ĐÁP ÁN LÀ TỪ (nghĩa->từ, điền khuyết): cả 4 lựa
         chọn đều tính là "đã xuất hiện" — từ đã làm nhiễu thì không
         quay lại làm từ đích ở câu khác. */
  var WORD_OPTION_TYPES = { "read-meaning-word": 1, "cloze": 1, "read-cloze": 1, "read-fill": 1, "write-cloze": 1 };
  function questionTargetWords(q) {
    var out = [], seen = {};
    function add(x) {
      x = String(x == null ? "" : x).trim();
      if (x && !seen[x]) { seen[x] = 1; out.push(x); }
    }
    if (!q) return out;
    if (q.targetWord && q.type !== "read-fact") add(q.targetWord);
    var p = String(q.srcKey || "").split("|");
    if (p[1] === "dlg") { add(p[2]); add(p[3]); }
    else if (p[1] === "ord" || p[1] === "wm" || p[1] === "wp" || p[1] === "mw") add(p[2]);
    else if (p[1] === "pcloze") add(p[3]);
    else if (/^[LVW]\d+$/.test(p[0] || "") && p[1] && ["verify", "fact", "mean", "sent"].indexOf(p[1]) < 0) add(p[1]);
    if (WORD_OPTION_TYPES[q.type] && Array.isArray(q.options)) q.options.forEach(add);
    return out;
  }

  /* ---------------- Sinh đề theo blueprint ---------------- */
  function generateBlueprintExam(level, mode, rng, opts) {
    opts = opts || {};
    var bp = blueprintFor(level);
    var counts = mode === "full" ? bp.sec.map(function (s) { return s[1]; }) : reducedCounts(bp);
    var poolAll = wordsOfLevel(level);
    var poolEx = exampleWordsOfLevel(level);
    var passages = passagesOfLevel(level);
    var used = {}, usedTyped = {}, usedWords = {};
    var questions = [];
    var passagesUsed = [];
    function fresh(q, relax) {
      if (!q) return false;
      /* ÁP CHUẨN 2026-11-24: khử trùng TỪ ĐÍCH là tuyệt đối — kể cả
         lượt "relax" nới trùng nguồn cũng không được để một từ làm
         từ đích (hoặc làm lựa chọn-từ) lần thứ hai trong cùng đề. */
      var ws = questionTargetWords(q);
      for (var wi2 = 0; wi2 < ws.length; wi2++) if (usedWords[ws[wi2]]) return false;
      if (!relax && used[q.srcKey]) return false;
      if (relax && usedTyped[q.srcKey + "#" + q.type]) return false;
      used[q.srcKey] = 1;
      usedTyped[q.srcKey + "#" + q.type] = 1;
      ws.forEach(function (w) { usedWords[w] = 1; });
      return true;
    }
    function takeTo(dest, maker, relax) {
      var q = null;
      try { q = maker(); } catch (e) { q = null; } /* VÁ 2026-11-24: một dạng câu lỗi chỉ làm đề mỏng đi, không giết cả đề */
      if (fresh(q, relax)) { dest.push(q); return true; }
      return false;
    }
    function take(maker, relax) { return takeTo(questions, maker, relax); }
    /* Lượt cuối giữ đủ số câu theo chuẩn: chỉ còn cấm trùng
       nguồn+loại; từ đích được phép lặp lại một lần thay vì để
       đề thiếu câu (lệch chuẩn/scale). */
    function takeLastResort(maker) {
      var q = null;
      try { q = maker(); } catch (e) { q = null; }
      if (!q || usedTyped[q.srcKey + "#" + q.type]) return false;
      used[q.srcKey] = 1;
      usedTyped[q.srcKey + "#" + q.type] = 1;
      questionTargetWords(q).forEach(function (w) { usedWords[w] = 1; });
      questions.push(q);
      return true;
    }
    /* Điền đúng quota một dạng câu: lượt 1 giữ trùng nguồn nghiêm,
       lượt 2 nới trùng nguồn (nhưng không nới trùng từ đích). */
    function fillQuota(dest, wantForType, maker) {
      var n = 0, guard = 0, cap = Math.max(120, wantForType * 100);
      while (n < wantForType && guard++ < cap) { if (takeTo(dest, maker, false)) n++; }
      guard = 0;
      while (n < wantForType && guard++ < cap) { if (takeTo(dest, maker, true)) n++; }
      return n;
    }
    /* Xen kẽ các danh sách dạng câu theo vòng tròn để trong một
       phần, các dạng không bị dồn thành từng khối dài. */
    function interleave(lists) {
      var out = [], idx = lists.map(function () { return 0; }), left = true;
      while (left) {
        left = false;
        lists.forEach(function (list, li3) {
          if (idx[li3] < list.length) { out.push(list[idx[li3]++]); left = true; }
        });
      }
      return out;
    }
    var plan = [];
    bp.sec.forEach(function (sDef, sIdx) {
      var key = sDef[0], want = counts[sIdx];
      var before = questions.length;
      var guard;
      if (key === "listen") {
        /* Nghe: cấp 1-2 giữ trộn 40/30/30 (nghe từ chọn nghĩa ·
           nghe câu chọn nghĩa · nghe từ chọn cách đọc). Từ HSK3
           thêm HỘI THOẠI 2 lượt với bẫy chi tiết (đợt 3, 2026-12-13)
           như đề thật: từ chọn nghĩa 25% · câu chọn nghĩa 25% ·
           từ chọn cách đọc 20% · hội thoại 30%. */
        if (Number(level) >= 3) {
          var lq3 = quotaCounts(want, [0.25, 0.25, 0.2, 0.3]);
          var lWM3 = [], lSM3 = [], lWP3 = [], lDlg3 = [];
          fillQuota(lWM3, lq3[0], function () { return genListenWordMeaning(level, poolAll, rng); });
          fillQuota(lSM3, lq3[1], function () { return genListenMeaning(level, poolEx, rng); });
          fillQuota(lWP3, lq3[2], function () { return genListenWordPinyin(level, poolAll, rng); });
          fillQuota(lDlg3, lq3[3], function () { return genListenDialogue(level, poolEx, rng); });
          interleave([lDlg3, lSM3, lWM3, lWP3]).forEach(function (q) { questions.push(q); });
        } else {
          var lq = quotaCounts(want, [0.4, 0.3, 0.3]);
          var lWordMeaning = [], lSentenceMeaning = [], lWordPinyin = [];
          fillQuota(lWordMeaning, lq[0], function () { return genListenWordMeaning(level, poolAll, rng); });
          fillQuota(lSentenceMeaning, lq[1], function () { return genListenMeaning(level, poolEx, rng); });
          fillQuota(lWordPinyin, lq[2], function () { return genListenWordPinyin(level, poolAll, rng); });
          interleave([lWordMeaning, lSentenceMeaning, lWordPinyin]).forEach(function (q) { questions.push(q); });
        }
      } else if (key === "reading") {
        /* ĐỢT 2 (2026-12-13) — Đọc hiểu ĐOẠN VĂN vào blueprint theo
           tỉ lệ đề thật (kiểm định 12/12: phần Đọc cũ 100% câu mức
           từ, đề thật HSK4-6 đọc hiểu đoạn chiếm hơn nửa): tỉ lệ
           câu theo bài đọc HSK1-2: 40% · HSK3: 50% · HSK4-9: 60%
           (đọc hiểu diễn đạt lại, suy luận, ý chính, thái độ, điền
           từ vào đoạn, sắp xếp câu từ HSK4). Phần mức từ còn lại
           nghiêng về điền từ vào câu như dạng 选词填空. Thiếu câu
           bài đọc thì điền bù bằng câu mức từ. */
        var pShare = Number(level) <= 2 ? 0.4 : Number(level) === 3 ? 0.5 : 0.6;
        var pWant = Math.round(want * pShare);
        var pList = [];
        var shuffledPassages = shuffle(passages, rng);
        for (var ppi = 0; ppi < shuffledPassages.length && pList.length < pWant; ppi++) {
          var psg = shuffledPassages[ppi];
          var othersP = passages.filter(function (p) { return p !== psg; });
          var pqs = passageQuestionsSafe(level, psg, poolAll, rng, othersP, { blueprint: true, order: Number(level) >= 4, deep: Number(level) >= 5 });
          var addedP = 0;
          for (var pqi = 0; pqi < pqs.length && pList.length < pWant && addedP < 5; pqi++) {
            if (fresh(pqs[pqi], false)) { pList.push(pqs[pqi]); addedP++; }
          }
          if (addedP > 0) passagesUsed.push(psg.id);
        }
        var wordWantTotal = want - pList.length;
        var rq = Number(level) >= 4 ? quotaCounts(wordWantTotal, [0.2, 0.2, 0.6]) : quotaCounts(wordWantTotal, [0.3, 0.3, 0.4]);
        var rWordMeaning = [], rMeaningWord = [], rFill = [];
        fillQuota(rWordMeaning, rq[0], function () { return genReadWordMeaning(level, poolAll, rng); });
        fillQuota(rMeaningWord, rq[1], function () { return genMeaningWord(level, poolAll, rng); });
        fillQuota(rFill, rq[2], function () { return genReadFill(level, poolAll, poolEx, rng); });
        interleave([pList, rFill, rMeaningWord, rWordMeaning]).forEach(function (q) { questions.push(q); });
        /* Bù câu mức từ khi một dạng cạn từ đích tươi (HSK1-2 bể từ
           nhỏ): giữ đủ số câu phần Đọc theo chuẩn. */
        var topMakers = [
          function () { return genReadFill(level, poolAll, poolEx, rng); },
          function () { return genReadWordMeaning(level, poolAll, rng); },
          function () { return genMeaningWord(level, poolAll, rng); }
        ];
        var topGuard = 0;
        while (questions.length - before < want && topGuard++ < want * 200) {
          take(topMakers[topGuard % topMakers.length], true);
        }
        topGuard = 0;
        while (questions.length - before < want && topGuard++ < want * 200) {
          takeLastResort(topMakers[topGuard % topMakers.length]);
        }
      } else if (key === "writing") {
        var wi = 0; guard = 0;
        /* ÁP CHUẨN 2026-11-24: phần Viết mọi cấp 3–6 (và mô phỏng
           7–9) xen kẽ sắp xếp từ + điền khuyết từ bài đọc — hai dạng
           viết chấm tự động được. Riêng HSK6 đó là dạng THAY THẾ bài
           luận (cờ writingSub + ghi chú UI); HSK3–5 cũng ghi chú ở
           trang chủ khu thi là dạng thay thế chấm tự động. */
        var usePassageCloze = true;
        while (wi < want && guard++ < want * 60) {
          var mkW = (usePassageCloze && wi % 2 === 1)
            ? function () { return genWritingPassageCloze(level, poolAll, passages, rng); }
            : function () { return genWriteOrder(level, poolAll, poolEx, rng); };
          if (take(mkW, false)) wi++;
        }
        guard = 0;
        while (wi < want && guard++ < want * 60) {
          var mkW2 = (usePassageCloze && wi % 2 === 1)
            ? function () { return genWritingPassageCloze(level, poolAll, passages, rng); }
            : function () { return genWriteOrder(level, poolAll, poolEx, rng); };
          if (take(mkW2, true)) wi++;
        }
        /* Câu sắp xếp khóa chặt khan hiếm ở cấp thấp (ít 把/被):
           bù phần Viết còn thiếu bằng điền khuyết đoạn văn để đề
           giữ đủ số câu theo chuẩn, không nới cổng một-đáp-án. */
        guard = 0;
        while (wi < want && guard++ < want * 300) {
          var mkFb = (guard % 2 === 0)
            ? function () { return genWritingPassageCloze(level, poolAll, passages, rng); }
            : function () {
                var q = genCloze(level, poolAll, poolEx, rng);
                if (q) { q.type = "write-cloze"; q.section = "writing"; } /* giữ srcKey gốc của genCloze: cùng một câu ví dụ không xuất hiện hai lần trong một đề */
                return q;
              };
          if (take(mkFb, true)) wi++;
        }
        guard = 0;
        while (wi < want && guard++ < want * 300) {
          var mkLr = (guard % 3 === 0)
            ? function () { return genWriteOrder(level, poolAll, poolEx, rng); }
            : (guard % 3 === 1)
              ? function () { return genWritingPassageCloze(level, poolAll, passages, rng); }
              : function () {
                  var q = genCloze(level, poolAll, poolEx, rng);
                  if (q) { q.type = "write-cloze"; q.section = "writing"; }
                  return q;
                };
          if (takeLastResort(mkLr)) wi++;
        }
      }
      var got = questions.length - before;
      plan.push({ key: key, count: got, seconds: sDef[2] });
    });
    var totalSeconds = mode === "full"
      ? bp.sec.reduce(function (a, s) { return a + s[2]; }, 0)
      : Math.round(bp.sec.reduce(function (a, s) { return a + s[2]; }, 0) *
          (questions.length / Math.max(1, bp.sec.reduce(function (a, s) { return a + s[1]; }, 0))));
    return {
      level: Number(level), mode: mode, sizeKey: mode, spec: null,
      questions: questions, total: questions.length,
      seconds: totalSeconds, sectionPlan: plan,
      scaleMax: bp.scale, passMark: bp.pass,
      simulated: !!bp.simulated, writingSub: !!bp.writingSub,
      passagesUsed: passagesUsed,
      generatedAt: Date.now()
    };
  }

  /* Lưới quét cuối của CỔNG ĐỘ GIỐNG (2026-11-24): các generator
     dạng câu đã tự kiểm lúc sinh; lớp này chặn nốt mọi đường lọt —
     câu nào thuộc dạng đáp án-câu mà bộ đáp án vẫn có cặp giống
     nhau quá SIM_MAX thì loại khỏi đề (đề mỏng đi một câu còn hơn
     để lọt câu lỗi giống nhau như chủ web đã bắt được). */
  var SENT_OPTION_TYPES = { "read-verify": 1, "read-sentmean": 1, "read-sentence": 1, "listen-sentence": 1, "read-infer": 1, "read-main": 1, "read-attitude": 1 };
  /* ÁP CHUẨN 2026-11-24 — kiểm chứng máy móc LUẬT VÀNG cho câu
     điền khuyết ở tầng quét cuối: thử điền CẢ 4 lựa chọn vào chỗ
     trống bằng chính cổng lúc sinh (clozeRejectFn: câu điền ra có
     thật trong corpus / nhiễu cùng lớp đóng trong khung không ghim
     đều bị coi là "cũng đúng"). Câu nào có một lựa chọn nhiễu vẫn
     điền đúng thì bị loại khỏi đề. */
  var CLOZE_SWEEP_TYPES = { "cloze": 1, "read-cloze": 1, "read-fill": 1, "write-cloze": 1 };
  function clozeOptionsUnique(q) {
    if (!q || !Array.isArray(q.options) || !q.targetWord || !q.sub || !q.sourceSentence) return true;
    var tEntS = (byHanziE()[q.targetWord] || [])[0] || { h: q.targetWord };
    var reject = clozeRejectFn(tEntS, q.sub, q.sourceSentence, q.passage || null);
    for (var i = 0; i < q.options.length; i++) {
      var opt = String(q.options[i]);
      if (opt === String(q.correctText)) continue;
      if (reject((byHanziE()[opt] || [])[0] || { h: opt })) return false;
    }
    return true;
  }
  function questionPassesSweep(q) {
    if (!q) return false;
    if (CLOZE_SWEEP_TYPES[q.type] && !clozeOptionsUnique(q)) return false;
    if (SENT_OPTION_TYPES[q.type] && Array.isArray(q.options) && q.options.length === 4 && optionsTooSimilar(q.options)) return false;
    return true;
  }
  /* Bù câu sau lượt quét an toàn: câu bị quét loại thì sinh câu
     thay thế cùng phần, qua đúng cổng quét đó — đề không được
     thiếu câu so với chuẩn vì lưới an toàn. */
  function topUpAfterSweep(exam, level, rng, wantCounts, bp) {
    var poolAll = wordsOfLevel(level), poolEx = exampleWordsOfLevel(level), passages = passagesOfLevel(level);
    var usedT = {}, usedW = {};
    exam.questions.forEach(function (q) {
      usedT[q.srcKey + "#" + q.type] = 1;
      questionTargetWords(q).forEach(function (w) { usedW[w] = 1; });
    });
    bp.sec.forEach(function (sDef, si) {
      var key = sDef[0], want = wantCounts[si];
      var makers = key === "listen"
        ? [function () { return genListenMeaning(level, poolAll, rng); },
           function () { return genListenDialogue(level, poolAll, rng); },
           function () { return genListenWordMeaning(level, poolAll, rng); },
           function () { return genListenWordPinyin(level, poolAll, rng); }]
        : key === "reading"
          ? [function () { return genReadFill(level, poolAll, poolEx, rng); },
             function () { return genReadWordMeaning(level, poolAll, rng); },
             function () { return genMeaningWord(level, poolAll, rng); }]
          : [function () { return genWriteOrder(level, poolAll, poolEx, rng); },
             function () { return genWritingPassageCloze(level, poolAll, passages, rng); },
             function () {
               var q = genCloze(level, poolAll, poolEx, rng);
               if (q) { q.type = "write-cloze"; q.section = "writing"; }
               return q;
             }];
      function secCount() { return exam.questions.filter(function (q) { return q.section === key; }).length; }
      var guard = 0;
      while (secCount() < want && guard++ < want * 400) {
        var relaxW = guard > want * 200;
        var q = null;
        try { q = makers[guard % makers.length](); } catch (e) { q = null; }
        if (!q || usedT[q.srcKey + "#" + q.type]) continue;
        if (!relaxW && questionTargetWords(q).some(function (w) { return usedW[w]; })) continue;
        if (!questionPassesSweep(q)) continue;
        usedT[q.srcKey + "#" + q.type] = 1;
        questionTargetWords(q).forEach(function (w) { usedW[w] = 1; });
        var insertAt = exam.questions.length;
        for (var i = exam.questions.length - 1; i >= 0; i--) {
          if (exam.questions[i].section === key) { insertAt = i + 1; break; }
        }
        exam.questions.splice(insertAt, 0, q);
      }
    });
    exam.total = exam.questions.length;
    if (Array.isArray(exam.sectionPlan)) {
      exam.sectionPlan.forEach(function (p) {
        p.count = exam.questions.filter(function (q) { return q.section === p.key; }).length;
      });
    }
    return exam;
  }
  function sweepSimilarOptions(exam) {
    if (!exam || !Array.isArray(exam.questions)) return exam;
    var kept = exam.questions.filter(function (q) {
      if (!q) return false;
      if (CLOZE_SWEEP_TYPES[q.type] && !clozeOptionsUnique(q)) return false;
      if (!SENT_OPTION_TYPES[q.type]) return true;
      if (!Array.isArray(q.options) || q.options.length !== 4) return true;
      return !optionsTooSimilar(q.options);
    });
    if (kept.length !== exam.questions.length) {
      exam.questions = kept;
      exam.total = kept.length;
    }
    return exam;
  }

  /* ÁP CHUẨN 2026-11-24 — rải đều vị trí đáp án đúng A/B/C/D trên
     toàn đề: số câu có đáp án ở mỗi vị trí chênh nhau tối đa 1.
     Chỉ hoán đổi vị trí của đáp án đúng với một lựa chọn khác trong
     cùng câu (giữ nguyên bộ đáp án + correctText), câu sắp xếp
     không có vị trí đáp án nên bỏ qua. */
  function balanceAnswerPositions(exam, rng) {
    if (!exam || !Array.isArray(exam.questions)) return exam;
    var mcqs = exam.questions.filter(function (q) {
      return q && Array.isArray(q.options) && q.options.length === 4 &&
        typeof q.answer === "number" && q.correctText != null && q.options[q.answer] === q.correctText;
    });
    if (!mcqs.length) return exam;
    var positions = mcqs.map(function (_, i) { return i % 4; });
    positions = shuffle(positions, rng);
    mcqs.forEach(function (q, idx) {
      var want = positions[idx];
      if (q.answer === want) return;
      var correct = q.options[q.answer];
      q.options[q.answer] = q.options[want];
      q.options[want] = correct;
      q.answer = want;
    });
    return exam;
  }

  function generateExam(level, modeKey, rng, opts) {
    rng = rng || Math.random;
    try {
      if (modeKey === "mini" || modeKey === "standard") {
        return balanceAnswerPositions(sweepSimilarOptions(generateLegacyExam(level, modeKey, rng)), rng);
      }
      /* ÁP CHUẨN 2026-11-24 — checklist phát hành trong chính bộ
         sinh: đề blueprint thiếu câu so với khuôn hoặc validateExam
         có lỗi thì BỎ bản đó và sinh lại (tối đa 6 lượt, RNG chạy
         tiếp nên mỗi lượt là một đề khác). Hết lượt mà vẫn thiếu:
         trả bản đầy nhất để tầng gọi báo rõ + khôi phục nút theo vá
         chống kẹt, không ném lỗi ra ngoài. */
      var bpMode = modeKey === "full" ? "full" : "reduced";
      var bp = blueprintFor(level);
      var wantCounts = bpMode === "full" ? bp.sec.map(function (s) { return s[1]; }) : reducedCounts(bp);
      var wantTotal = wantCounts.reduce(function (a, b) { return a + b; }, 0);
      var best = null;
      for (var attempt = 0; attempt < 6; attempt++) {
        var cand = topUpAfterSweep(sweepSimilarOptions(generateBlueprintExam(level, bpMode, rng, opts)), level, rng, wantCounts, bp);
        if (!best || cand.total > best.total) best = cand;
        if (cand.total >= wantTotal && validateExam(cand).length === 0) { best = cand; break; }
      }
      return balanceAnswerPositions(best, rng);
    } catch (e) {
      /* VÁ 2026-11-24: lưới an toàn cuối — sinh đề không bao giờ ném lỗi
         ra ngoài; trả đề rỗng để tầng gọi (startExam/startCatalog) báo
         rõ ràng và khôi phục nút, thay vì kẹt "Đang chuẩn bị…" mãi. */
      return {
        level: Number(level), mode: modeKey, sizeKey: modeKey, spec: null,
        questions: [], total: 0, seconds: 0, sectionPlan: [],
        scaleMax: 300, passMark: 180, passagesUsed: [],
        generatedAt: Date.now(), genError: String(e && e.message || e)
      };
    }
  }

  /* ---------------- Chấm điểm kiểu Study4 ---------------- */
  function isOrderType(q) { return q && (q.type === "write-order" || q.type === "read-order"); }
  function isCorrectAnswer(q, a) {
    if (!q) return false;
    if (isOrderType(q)) {
      if (!Array.isArray(a) || !Array.isArray(q.answerSeq)) return false;
      if (a.length !== q.answerSeq.length) return false;
      for (var i = 0; i < a.length; i++) if (a[i] !== q.answerSeq[i]) return false;
      return true;
    }
    return a === q.answer;
  }
  function isAnswered(q, a) {
    if (isOrderType(q)) return Array.isArray(a) && a.length === (q.options || []).length;
    return typeof a === "number" && a >= 0;
  }
  function computeScore(exam, answers) {
    var per = {};
    (exam.sectionPlan || []).forEach(function (p) { per[p.key] = { n: 0, ok: 0, score: null }; });
    exam.questions.forEach(function (q, i) {
      if (!per[q.section]) per[q.section] = { n: 0, ok: 0, score: null };
      per[q.section].n++;
      if (isCorrectAnswer(q, answers[i])) per[q.section].ok++;
    });
    var totalScore = 0, weakest = null, weakestScore = Infinity;
    Object.keys(per).forEach(function (k) {
      var s = per[k];
      s.score = s.n ? Math.round(100 * s.ok / s.n) : null;
      if (s.score != null) {
        totalScore += s.score;
        if (s.score < weakestScore) { weakestScore = s.score; weakest = k; }
      }
    });
    var scaleMax = exam.scaleMax || 300;
    var passMark = exam.passMark || Math.round(scaleMax * 0.6);
    var pct = scaleMax ? Math.round(1000 * totalScore / scaleMax) / 10 : 0;
    var passed = totalScore >= passMark;
    var verdict;
    if (pct >= 85) {
      verdict = { tier: "ready", text: "🏆 Mức sẵn sàng: ĐIỂM SỐ NÀY ĐỦ TỰ TIN ĐĂNG KÝ THI THẬT. Hãy giữ nhịp ôn tập và làm thêm đề thư viện để ổn định phong độ." };
    } else if (passed) {
      verdict = { tier: "pass", text: "💪 Mức sẵn sàng: ĐÃ ĐẠT MỐC ĐIỂM QUA MÔN (" + passMark + "/" + scaleMax + "). Để chắc chắn hơn khi thi thật, hãy ôn thêm phần yếu nhất: " + sectionName(weakest) + "." };
    } else {
      verdict = { tier: "fail", text: "🌱 Mức sẵn sàng: CHƯA ĐẠT MỐC " + passMark + "/" + scaleMax + ". Cần ôn kỹ phần yếu nhất: " + sectionName(weakest) + " trước khi đăng ký thi thật." };
    }
    return {
      perSection: per, totalScore: totalScore, scaleMax: scaleMax,
      passMark: passMark, passed: passed, pct: pct,
      weakest: weakest, verdict: verdict
    };
  }
  var SECTION_LABEL = {
    listen: "🎧 Nghe hiểu", vocab: "📚 Từ vựng & ngữ pháp",
    reading: "📖 Đọc hiểu", writing: "✍️ Viết"
  };
  function sectionName(key) { return SECTION_LABEL[key] || key || "—"; }

  /* ---------------- Kiểm chứng đề ---------------- */
  function validateExam(exam) {
    var errs = [];
    if (!exam || !Array.isArray(exam.questions)) return ["no questions"];
    exam.questions.forEach(function (q, i) {
      var tag = "Q" + (i + 1) + "(" + q.type + ")";
      if (!String(q.stem || "").trim()) errs.push(tag + ": empty stem");
      if (isOrderType(q)) {
        var m = (q.options || []).length;
        if (m < 4 || m > 9) errs.push(tag + ": order options " + m);
        var seenO = {};
        (q.options || []).forEach(function (o) { seenO[normOpt(o)] = (seenO[normOpt(o)] || 0) + 1; });
        if (Object.keys(seenO).length !== m) errs.push(tag + ": duplicate order chunks");
        if (!Array.isArray(q.answerSeq) || q.answerSeq.length !== m) { errs.push(tag + ": bad answerSeq"); return; }
        var perm = q.answerSeq.slice().sort(function (a, b) { return a - b; });
        for (var pi2 = 0; pi2 < m; pi2++) if (perm[pi2] !== pi2) { errs.push(tag + ": answerSeq not permutation"); break; }
        var rebuilt = q.answerSeq.map(function (oi) { return q.options[oi]; }).join("");
        if (rebuilt !== q.correctText) errs.push(tag + ": answerSeq rebuild != correctText");
        if (Array.isArray(q.chunks) && q.chunks.join("") !== q.correctText) errs.push(tag + ": chunks != correctText");
        return;
      }
      if (!Array.isArray(q.options) || q.options.length !== 4) { errs.push(tag + ": options!=4"); return; }
      var seen = {};
      q.options.forEach(function (o) { seen[normOpt(o)] = (seen[normOpt(o)] || 0) + 1; });
      if (Object.keys(seen).length !== 4) errs.push(tag + ": duplicate options");
      if (typeof q.answer !== "number" || q.answer < 0 || q.answer > 3) errs.push(tag + ": bad answer idx");
      else if (q.options[q.answer] !== q.correctText) errs.push(tag + ": answer!=correctText");
      if (q.section === "listen" && !String(q.speakText || "").trim()) errs.push(tag + ": listen without speakText");
      if ((q.type === "cloze" || q.type === "read-cloze" || q.type === "read-fill" || q.type === "write-cloze")) {
        if (!q.sourceSentence || String(q.sourceSentence).indexOf(q.targetWord) < 0) errs.push(tag + ": cloze source lacks target");
        if (!q.sub || q.sub.indexOf("＿＿") < 0) errs.push(tag + ": cloze not blanked");
      }
    });
    return errs;
  }

  /* ---------------- Ngân hàng đề (Phần 3) ----------------
     40 đề/cấp, sinh xác định: seed = hash(testId + lượt thử).
     Dựng tăng dần Đề 1 -> Đề N trong bộ nhớ phiên: sổ ledger ghi
     nguồn câu hỏi (srcKey -> các dạng đã dùng) + số lần dùng từng
     bài đọc của các đề trước; mỗi đề mới thử tối đa 5 hạt giống,
     chọn bản có độ trùng nguồn thấp nhất (trùng nguyên dạng tính 1,
     trùng nguồn nhưng khác dạng tính 0,4). */
  var CATALOG_PER_LEVEL = 40;
  var CATALOG_ATTEMPTS = 5;
  var catalogCache = {};
  function testIdOf(level, n) { return "HSK" + Number(level) + "-D" + n; }
  function catalogSeed(level, n, attempt) {
    return hashStr("TTC-CATALOG|" + level + "|" + n + "|" + attempt);
  }
  function overlapOf(exam, ledger) {
    if (!exam || !exam.total) return 1;
    var wsum = 0;
    exam.questions.forEach(function (q) {
      var types = ledger[q.srcKey];
      if (types) wsum += types[q.type] ? 1 : 0.4;
    });
    return wsum / exam.total;
  }
  function buildCatalogUpTo(level, n) {
    level = Number(level);
    var c = catalogCache[level];
    if (!c) {
      c = catalogCache[level] = { tests: [], ledger: {}, passageUse: {} };
    }
    while (c.tests.length < n) {
      var idx = c.tests.length + 1;
      var passages = passagesOfLevel(level);
      var prefer = passages.slice().sort(function (a, b) {
        var ca = c.passageUse[a.id] || 0, cb = c.passageUse[b.id] || 0;
        if (ca !== cb) return ca - cb;
        return String(a.id) < String(b.id) ? -1 : 1;
      });
      var best = null, bestOv = Infinity, bestSeed = 0;
      for (var att = 0; att < CATALOG_ATTEMPTS; att++) {
        var seed = catalogSeed(level, idx, att);
        var cand = generateExam(level, "reduced", mulberry32(seed), { preferPassages: prefer });
        if (!cand || !cand.questions || !cand.questions.length) continue; /* VÁ 2026-11-24: bỏ qua bản sinh rỗng/lỗi, thử hạt giống khác */
        var ov = overlapOf(cand, c.ledger);
        if (ov < bestOv) { bestOv = ov; best = cand; bestSeed = seed; }
        if (ov === 0 || (att >= 1 && ov <= 0.12)) break; /* đủ tốt — ưu tiên tốc độ mở đề */
      }
      if (!best) return null; /* VÁ 2026-11-24: mọi lần thử đều rỗng -> để tầng gọi báo + khôi phục nút */
      best.mode = "catalog";
      best.testId = testIdOf(level, idx);
      best.seed = bestSeed;
      best.overlapIn = Math.round(bestOv * 1000) / 1000;
      best.questions.forEach(function (q) {
        if (!c.ledger[q.srcKey]) c.ledger[q.srcKey] = {};
        c.ledger[q.srcKey][q.type] = 1;
      });
      (best.passagesUsed || []).forEach(function (pid) {
        c.passageUse[pid] = (c.passageUse[pid] || 0) + 1;
      });
      c.tests.push(best);
    }
    return c.tests[n - 1];
  }
  function catalogBestMap() {
    var map = {};
    loadHistory().forEach(function (h) {
      if (!h || !h.testId) return;
      var cur = map[h.testId];
      if (!cur || (typeof h.totalScore === "number" && h.totalScore > (cur.totalScore || -1))) map[h.testId] = h;
    });
    return map;
  }

  /* ---------------- TTS (mẫu speakHub của trang) ----------------
     speakText có thể chứa nhiều lượt nói cách nhau bằng "\n"
     (hội thoại) — đọc nối tiếp bằng hàng đợi utterance. */
  function speak(text) {
    if (!text || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var parts = String(text).split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (!parts.length) parts = [String(text)];
      parts.forEach(function (p) {
        var u = new SpeechSynthesisUtterance(p);
        u.lang = "zh-CN";
        u.rate = typeof window.selectedRate === "number" ? window.selectedRate : 0.9;
        u.pitch = 1; u.volume = 1;
        window.speechSynthesis.speak(u);
      });
    } catch (e) {}
  }
  function stopSpeak() {
    if ("speechSynthesis" in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  }

  /* ---------------- CSS riêng của khu thi + bảng điểm ---------------- */
  var CSS = [
    "#ttcExamOverlay{position:fixed;inset:0;z-index:1000200;background:rgba(15,23,42,.62);display:none;align-items:flex-start;justify-content:center;padding:12px;overflow:auto}",
    "#ttcExamOverlay.open{display:flex}",
    "#ttcScoreBoardOverlay{position:fixed;inset:0;z-index:1000201;background:rgba(15,23,42,.62);display:none;align-items:flex-start;justify-content:center;padding:12px;overflow:auto}",
    "#ttcScoreBoardOverlay.open{display:flex}",
    ".ttc-exam-card{width:min(980px,98vw)}",
    ".ttc-exam-note{background:#fff7ed;border:1px solid #E3E8EF;color:#9a3412;border-radius:12px;padding:10px 12px;font-size:14px;line-height:1.5}",
    ".ttc-exam-free{background:#F7F8FA;border:1px solid #E3E8EF;color:#16283F;border-radius:12px;padding:10px 12px;font-size:14px;line-height:1.5}",
    ".ttc-exam-levels{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}",
    ".ttc-exam-level{border:2px solid #e2e8f0;background:#fff;border-radius:14px;padding:10px 14px;font-size:15px;font-weight:600;cursor:pointer;color:#172033}",
    ".ttc-exam-level small{display:block;font-weight:500;color:#64748b;font-size:12px;margin-top:2px}",
    ".ttc-exam-level.on{border-color:#16283F;background:#16283F;color:#fff}",
    ".ttc-exam-level.on small{color:#cbd5e1}",
    ".ttc-exam-sizes{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 14px}",
    ".ttc-exam-size{border:2px solid #e2e8f0;background:#fff;border-radius:999px;padding:8px 16px;font-weight:600;cursor:pointer;color:#172033}",
    ".ttc-exam-size.on{border-color:#16283F;background:#16283F;color:#fff}",
    ".ttc-exam-modedesc{font-size:13.5px;color:#475569;margin:-6px 0 12px;line-height:1.55}",
    ".ttc-exam-start{background:#F97316;color:#fff;border:none;border-radius:14px;padding:13px 26px;font-size:17px;font-weight:700;cursor:pointer}",
    ".ttc-exam-start:disabled{opacity:.5;cursor:wait}",
    ".ttc-exam-hist{margin-top:18px}",
    ".ttc-exam-hist h3{margin:0 0 8px;font-size:16px;color:#172033}",
    ".ttc-exam-hist-item{display:flex;justify-content:space-between;gap:10px;padding:8px 10px;border:1px solid #eef1f5;border-radius:10px;margin-bottom:6px;font-size:14px;color:#334155;background:#fbfcfe}",
    ".ttc-exam-lib{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;margin:10px 0 4px}",
    ".ttc-exam-libcell{border:2px solid #e2e8f0;background:#fff;border-radius:13px;padding:9px 8px;cursor:pointer;color:#172033;font-weight:700;font-size:14.5px;text-align:center;line-height:1.35}",
    ".ttc-exam-libcell small{display:block;font-weight:600;font-size:12px;color:#64748b;margin-top:2px}",
    ".ttc-exam-libcell.done{border-color:#E3E8EF;background:#F7F8FA}",
    ".ttc-exam-libcell.pass{border-color:#16a34a;background:#f0fdf4}",
    ".ttc-exam-libcell small b{color:#16283F}",
    ".ttc-exam-topbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px}",
    ".ttc-exam-timer{font-weight:800;font-size:18px;color:#172033;background:#f1f5f9;border-radius:10px;padding:6px 12px}",
    ".ttc-exam-timer.low{color:#b91c1c;background:#fef2f2}",
    ".ttc-exam-progress{flex:1;min-width:140px;height:10px;background:#eef1f5;border-radius:99px;overflow:hidden}",
    ".ttc-exam-progress i{display:block;height:100%;background:#F97316;border-radius:99px;transition:width .25s}",
    ".ttc-exam-section{font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#16283F}",
    ".ttc-exam-passage{background:#F7F8FA;border:1px solid #E3E8EF;border-radius:14px;padding:12px 14px;font-size:17px;line-height:1.9;color:#172033;margin:10px 0;white-space:pre-line}",
    ".ttc-exam-stem{font-size:18px;font-weight:600;color:#172033;line-height:1.6;margin:10px 0 4px}",
    ".ttc-exam-sub{font-size:19px;color:#172033;line-height:1.8;margin:6px 0;white-space:pre-wrap}",
    ".ttc-exam-listenbtn{background:#F97316;color:#fff;border:none;border-radius:999px;padding:12px 22px;font-size:16px;font-weight:700;cursor:pointer;margin:10px 0}",
    ".ttc-exam-opts{display:grid;gap:9px;margin-top:12px}",
    ".ttc-exam-opt{text-align:left;border:2px solid #e2e8f0;background:#fff;border-radius:13px;padding:12px 14px;font-size:16px;cursor:pointer;color:#172033;line-height:1.55}",
    ".ttc-exam-opt:hover{border-color:#cbd5e1}",
    ".ttc-exam-opt.sel{border-color:#E3E8EF;background:#F7F8FA}",
    ".ttc-exam-opt .ttc-exam-letter{display:inline-block;min-width:26px;font-weight:800;color:#16283F}",
    ".ttc-exam-ord-answer{min-height:52px;border:2px dashed #E3E8EF;background:#F7F8FA;border-radius:13px;padding:8px;display:flex;flex-wrap:wrap;gap:7px;align-items:center;margin-top:10px}",
    ".ttc-exam-ord-answer:empty:before{content:'Bấm các mảnh từ bên dưới để xếp thành câu…';color:#64748b;font-size:14px}",
    ".ttc-exam-ord-pool{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}",
    ".ttc-exam-ord-pool.long,.ttc-exam-ord-answer.long{display:grid;gap:7px}",
    ".ttc-exam-chip{border:2px solid #e2e8f0;background:#fff;border-radius:11px;padding:9px 13px;font-size:16.5px;cursor:pointer;color:#172033;line-height:1.5;text-align:left}",
    ".ttc-exam-chip:hover{border-color:#E3E8EF}",
    ".ttc-exam-chip.in-answer{border-color:#E3E8EF;background:#F7F8FA;font-weight:600}",
    ".ttc-exam-ord-reset{margin-top:10px}",
    ".ttc-exam-nav{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;align-items:center}",
    ".ttc-exam-btn{border:1px solid #e2e8f0;background:#f8fafc;border-radius:11px;padding:10px 16px;font-weight:600;cursor:pointer;color:#172033}",
    ".ttc-exam-btn.primary{background:#F97316;color:#fff;border-color:#E3E8EF}",
    ".ttc-exam-btn.armed{background:#F97316;color:#fff;border-color:#E3E8EF}",
    ".ttc-exam-grid{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px}",
    ".ttc-exam-gcell{width:38px;height:38px;border-radius:10px;border:2px solid #e2e8f0;background:#fff;font-weight:700;cursor:pointer;color:#475569}",
    ".ttc-exam-gcell.done{background:#F7F8FA;border-color:#E3E8EF;color:#16283F}",
    ".ttc-exam-gcell.cur{border-color:#E3E8EF;color:#16283F}",
    ".ttc-exam-score{font-size:44px;font-weight:800;color:#172033;line-height:1.1}",
    ".ttc-exam-total{font-size:21px;font-weight:800;color:#172033}",
    ".ttc-exam-passbadge{display:inline-block;font-weight:800;border-radius:99px;padding:5px 16px;font-size:15px;margin-top:8px}",
    ".ttc-exam-passbadge.ok{background:#dcfce7;color:#166534}",
    ".ttc-exam-passbadge.bad{background:#fee2e2;color:#991b1b}",
    ".ttc-exam-secbar{display:flex;align-items:center;gap:10px;margin:7px 0;font-size:14.5px;color:#334155}",
    ".ttc-exam-secbar .nm{flex:0 0 168px;font-weight:600}",
    ".ttc-exam-secbar .bar{flex:1;height:12px;background:#eef1f5;border-radius:99px;overflow:hidden}",
    ".ttc-exam-secbar .bar i{display:block;height:100%;background:#F97316;border-radius:99px}",
    ".ttc-exam-secbar .val{flex:0 0 118px;text-align:right;font-weight:700;color:#172033}",
    ".ttc-exam-verdict{border-radius:13px;padding:12px 14px;font-size:15px;line-height:1.6;margin-top:14px;text-align:left}",
    ".ttc-exam-verdict.ready{background:#f0fdf4;border:1px solid #bbf7d0;color:#14532d}",
    ".ttc-exam-verdict.pass{background:#fffbeb;border:1px solid #fde68a;color:#78350f}",
    ".ttc-exam-verdict.fail{background:#fef2f2;border:1px solid #fecaca;color:#7f1d1d}",
    ".ttc-exam-reviewq{border:1px solid #eef1f5;border-radius:14px;padding:13px 14px;margin-bottom:12px;background:#fbfcfe}",
    ".ttc-exam-reviewq .ttc-exam-opt{cursor:default}",
    ".ttc-exam-opt.right{border-color:#16a34a;background:#f0fdf4}",
    ".ttc-exam-opt.wrong{border-color:#dc2626;background:#fef2f2}",
    ".ttc-exam-explain{background:#F7F8FA;border:1px solid #E3E8EF;border-radius:11px;padding:10px 12px;margin-top:10px;font-size:15px;line-height:1.65;color:#16283F;white-space:pre-wrap}",
    ".ttc-exam-tag{display:inline-block;font-size:12px;font-weight:700;border-radius:99px;padding:2px 9px;margin-left:8px;vertical-align:middle}",
    ".ttc-exam-tag.ok{background:#dcfce7;color:#166534}",
    ".ttc-exam-tag.bad{background:#fee2e2;color:#991b1b}",
    ".ttc-exam-tag.skip{background:#e2e8f0;color:#475569}",
    ".ttc-sb-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:9px;margin:12px 0}",
    ".ttc-sb-stat{border:1px solid #eef1f5;background:#fbfcfe;border-radius:13px;padding:11px 12px}",
    ".ttc-sb-stat b{display:block;font-size:20px;color:#172033;line-height:1.25}",
    ".ttc-sb-stat span{font-size:13px;color:#64748b}",
    ".ttc-sb-table{display:grid;gap:7px;margin-top:8px}",
    ".ttc-sb-row{display:grid;grid-template-columns:118px 52px 1.25fr .62fr .62fr .62fr .62fr .8fr 74px 86px;gap:7px;align-items:center;border:1px solid #eef1f5;border-radius:11px;padding:8px 10px;font-size:13.5px;color:#334155;background:#fbfcfe}",
    ".ttc-sb-row.head{background:#f1f5f9;font-weight:700;color:#172033;border-color:#e2e8f0}",
    ".ttc-sb-row .ctr{text-align:center}",
    ".ttc-sb-badge{display:inline-block;font-weight:800;border-radius:99px;padding:2px 10px;font-size:12.5px}",
    ".ttc-sb-badge.ok{background:#dcfce7;color:#166534}",
    ".ttc-sb-badge.bad{background:#fee2e2;color:#991b1b}",
    ".ttc-sb-badge.na{background:#e2e8f0;color:#475569}",
    ".ttc-sb-view{border:1px solid #E3E8EF;background:#F7F8FA;color:#16283F;border-radius:9px;padding:6px 8px;font-weight:700;cursor:pointer;font-size:13px}",
    ".ttc-cb-wrap{margin-top:22px;border-top:2px dashed #e2e8f0;padding-top:16px}",
    ".ttc-cb-chips{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0 12px}",
    ".ttc-cb-chip{border:1.5px solid #e2e8f0;background:#fff;color:#334155;border-radius:99px;padding:6px 13px;font-weight:800;font-size:13.5px;cursor:pointer;min-height:36px}",
    ".ttc-cb-chip.on{background:#F97316;border-color:#E3E8EF;color:#fff}",
    ".ttc-cb-table{display:grid;gap:7px}",
    ".ttc-cb-row{display:grid;grid-template-columns:64px 1fr .72fr .62fr .62fr;gap:7px;align-items:center;border:1px solid #eef1f5;border-radius:11px;padding:8px 10px;font-size:13.5px;color:#334155;background:#fbfcfe}",
    ".ttc-cb-row.head{background:#f1f5f9;font-weight:700;color:#172033;border-color:#e2e8f0}",
    ".ttc-cb-row .ctr{text-align:center}",
    ".ttc-cb-row.top1{border-color:#E3E8EF;background:#F7F8FA}",
    ".ttc-cb-row.top2{border-color:#e5e7eb;background:#f8fafc}",
    ".ttc-cb-row.top3{border-color:#E3E8EF;background:#fff7ed}",
    ".ttc-cb-more{display:block;margin:12px auto 2px;border:1px solid #E3E8EF;background:#F7F8FA;color:#16283F;border-radius:11px;padding:10px 22px;font-weight:800;cursor:pointer;font-size:14px;min-height:44px}",
    "@media (max-width:860px){.ttc-cb-row{grid-template-columns:52px 1fr .7fr .58fr .58fr;font-size:12.5px}}",
    "@media (max-width:860px){.ttc-sb-row{grid-template-columns:96px 44px 1fr .6fr .6fr .6fr .6fr .78fr 64px 78px;font-size:12.5px}}",
    "/* Panel Luyện thi: thẻ hero gradient riêng, đứng TRÊN thẻ Trình độ & kỹ năng ở cột giữa. Đợt 3: panel + thẻ kỹ năng nằm trong .ttc-exam-midstack (1 item lưới flex cột ở cột 2/hàng 1, gap 18px) để thẻ kỹ năng sát ngay dưới panel, hết phụ thuộc chiều cao cột trái; mobile stack tan (display:contents) cho 2 thẻ về đúng grid-area exam/level. */",
    "#otter2-home #otter2ExamPanel{position:relative;overflow:hidden;border:1px solid #e7e9ee;background:#fff;box-shadow:0 14px 34px rgba(23,25,40,.07);color:#16283F}",
    "#otter2ExamPanel::before{content:'';position:absolute;inset:0;background:none;pointer-events:none}",
    "#otter2ExamPanel::after{content:'考';position:absolute;right:10px;bottom:-48px;font-size:150px;font-weight:900;line-height:1;color:rgba(22,40,63,.06);pointer-events:none}",
    "html[data-theme='night'] #otter2-home #otter2ExamPanel{background:#111827}",
    ".ttc-exam-panel-in{position:relative;z-index:1}",
    ".ttc-exam-panel-head{display:flex;align-items:center;gap:12px}",
    ".ttc-exam-panel-trophy{flex:none;width:54px;height:54px;border-radius:50%;display:grid;place-items:center;font-size:29px;line-height:1;background:#fff7ed;border:1.5px solid #E3E8EF;box-shadow:0 8px 20px rgba(22,40,63,.12)}",
    ".ttc-exam-panel-title{margin:0;font-size:21px;font-weight:900;letter-spacing:.01em;line-height:1.2;color:#16283F;text-shadow:none}",
    ".ttc-exam-panel-free{margin-left:auto;flex:none;background:#F7F8FA;color:#451a03;font-size:12.5px;font-weight:900;padding:7px 14px;border-radius:999px;letter-spacing:.07em;box-shadow:0 6px 16px rgba(22,40,63,.12);animation:ttcExamFreePulse 2.2s ease-in-out infinite}",
    "@keyframes ttcExamFreePulse{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}",
    "@media (prefers-reduced-motion:reduce){.ttc-exam-panel-free{animation:none}}",
    ".ttc-exam-panel-desc{margin:12px 0 0;font-size:14px;color:#475569;line-height:1.6;text-shadow:none}",
    ".ttc-exam-panel-chips{display:flex;flex-wrap:wrap;gap:7px;margin-top:13px}",
    ".ttc-exam-panel-chip{border:1px solid #e7e9ee;background:#f8fafc;color:#16283F;border-radius:999px;padding:8px 13px;font-size:13px;font-weight:800;cursor:pointer;min-height:38px;backdrop-filter:none;-webkit-backdrop-filter:none;transition:background .15s ease,transform .15s ease}",
    ".ttc-exam-panel-chip:hover{background:#f1f5f9}",
    ".ttc-exam-panel-chip:active{transform:scale(.96)}",
    ".ttc-exam-panel-chip.is-cur{background:#F97316;border-color:#E3E8EF;color:#fff;box-shadow:0 6px 16px rgba(22,40,63,.12)}",
    ".ttc-exam-panel-last{margin:13px 0 0;font-size:13px;font-weight:700;color:#475569;background:#f8fafc;border:1px solid #e7e9ee;border-radius:12px;padding:8px 12px}",
    ".ttc-exam-panel-last[hidden]{display:none}",
    ".ttc-exam-panel-btn{display:block;width:100%;margin-top:14px;border:1px solid #E3E8EF;border-radius:14px;background:#F97316;color:#fff;font-size:16.5px;font-weight:900;padding:14px 16px;cursor:pointer;min-height:52px;box-shadow:0 10px 22px rgba(22,40,63,.12);transition:transform .15s ease,box-shadow .15s ease}",
    ".ttc-exam-panel-btn:hover{transform:translateY(-1px);box-shadow:0 14px 26px rgba(22,40,63,.12)}",
    ".ttc-exam-panel-btn:active{transform:translateY(0)}",
    ".ttc-exam-panel-btn-txt{background:none;-webkit-background-clip:initial;background-clip:initial;-webkit-text-fill-color:currentColor;color:#fff}",
    "@media (min-width:1021px){#otter2-home .ttc-exam-midstack{grid-column:2;grid-row:1;display:flex;flex-direction:column;gap:18px;min-width:0}#otter2-home .otter2-dash-main>section[aria-labelledby='otter2DashLessonsTitle']{grid-row:2}}",
    "@media (max-width:1020px){#otter2-home{grid-template-areas:'hero' 'strip' 'course' 'exam' 'level' 'activity' 'tasks' 'lessons' 'continue' 'road' 'journey' 'banner'}#otter2-home #otter2ExamPanel{grid-area:exam}#otter2-home .ttc-exam-midstack{display:contents}}",
    "@media (max-width:720px){.ttc-exam-stem{font-size:16px}.ttc-exam-sub{font-size:17px}.ttc-exam-score{font-size:36px}.ttc-exam-secbar .nm{flex-basis:118px}.ttc-exam-secbar .val{flex-basis:92px}}",
    "/* DEEP-2: phien thi nang sau (2026-11-19) */",
    ".ttc-exam-stickwrap{position:sticky;top:0;z-index:6;background:#fff;padding:6px 0 8px}",
    ".ttc-exam-listenbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}",
    ".ttc-exam-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-top:9px}",
    ".ttc-exam-tab{border:1.5px solid #e2e8f0;background:#fff;color:#475569;border-radius:99px;padding:6px 13px;font-weight:700;cursor:pointer;font-size:13.5px}",
    ".ttc-exam-tab.on{border-color:#16283F;color:#fff;background:#16283F}",
    ".ttc-exam-tab.on .cnt{color:#fff}",
    ".ttc-exam-tab:disabled{opacity:.6;cursor:default}",
    ".ttc-exam-tab .cnt{color:#16283F;font-weight:800}",
    ".ttc-exam-gcell{position:relative}",
    ".ttc-exam-gcell.marked{box-shadow:inset 0 0 0 2px #F97316}",
    ".ttc-exam-gcell.marked::after{content:'\uD83D\uDEA9';position:absolute;top:-8px;right:-6px;font-size:10px}",
    ".ttc-exam-btn.marked{background:#F7F8FA;border-color:#E3E8EF;color:#92400e}",
    ".ttc-exam-draft{border:1.5px solid #E3E8EF;background:#F7F8FA;border-radius:14px;padding:13px 14px;margin:0 0 16px;color:#451a03;font-size:14.5px;line-height:1.55}",
    ".ttc-exam-dialog-wrap{position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;z-index:1000300;padding:16px}",
    ".ttc-exam-dialog{background:#fff;border-radius:16px;max-width:430px;width:100%;padding:20px;box-shadow:0 24px 60px rgba(0,0,0,.25)}",
    ".ttc-exam-dlg-row{display:flex;justify-content:space-between;border-top:1px solid #eef1f5;padding:6px 0;font-size:14px;color:#334155}",
    ".ttc-exam-pq{border:1px solid #eef1f5;border-radius:14px;padding:13px 14px;margin-bottom:12px;background:#fbfcfe}",
    ".ttc-exam-pq .ttc-exam-btn{padding:6px 11px;font-size:13px}"
  ].join("\n");

  /* ---------------- Trạng thái + lịch sử ----------------
     KHU THI FREE TOÀN BỘ (chính sách chủ web 2026-11-17): không
     cổng Premium, không cần đăng nhập ở bất kỳ cấp nào. */
  var HISTORY_KEY = "otter2_exam_history_v1";
  var REVIEW_KEY = "otter2_exam_review_v1";
  var REVIEW_MAX = 6;
  var REVIEW_BYTES = 2500000;
  var state = {
    overlay: null, content: null,
    view: "home",
    level: 1, mode: "reduced",
    exam: null, answers: [], cur: 0,
    testId: null, seed: null,
    sectionIdx: 0, sectionRemaining: 0, sectionNote: "",
    startedAt: 0, remaining: 0, timerId: null,
    submitted: false, submitArmed: false, submitArmTimer: null,
    marks: [], paperView: false, confirmSubmit: false, _tickN: 0, /* DEEP-2 */
    closeArmed: false, closeArmTimer: null,
    lastSecondsUsed: 0, lastAuto: false
  };
  function loadHistory() {
    try {
      var raw = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (e) { return []; }
  }
  function saveHistory(entry) {
    try {
      var list = loadHistory();
      list.unshift(entry);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 50)));
    } catch (e) {}
  }
  function loadReviews() {
    try {
      var raw = JSON.parse(localStorage.getItem(REVIEW_KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (e) { return []; }
  }
  function saveReview(entry) {
    try {
      var list = loadReviews();
      list.unshift(entry);
      list = list.slice(0, REVIEW_MAX);
      var s = JSON.stringify(list);
      while (s.length > REVIEW_BYTES && list.length > 1) { list.pop(); s = JSON.stringify(list); }
      localStorage.setItem(REVIEW_KEY, s);
      return true;
    } catch (e) {
      try {
        var l2 = loadReviews().slice(0, 2);
        l2.unshift(entry);
        localStorage.setItem(REVIEW_KEY, JSON.stringify(l2));
        return true;
      } catch (e2) { return false; }
    }
  }
  function fmtDate(ts) {
    try { return new Date(ts).toLocaleString("vi-VN", { hour12: false }); } catch (e) { return ""; }
  }
  function fmtClock(sec) {
    sec = Math.max(0, Math.floor(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  /* ---------------- Dựng overlay + thẻ mở ---------------- */
  function ensureStyle() {
    if (document.getElementById("ttc-exam-style")) return;
    var st = document.createElement("style");
    st.id = "ttc-exam-style";
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  function buildOverlay() {
    if (state.overlay) return state.overlay;
    ensureStyle();
    var ov = document.createElement("div");
    ov.id = "ttcExamOverlay";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-label", "Luyện thi HSK");
    ov.innerHTML =
      '<div class="ttc-hub-card ttc-exam-card">' +
        '<div class="ttc-hub-head"><div class="ttc-hub-title">🏆 Luyện thi HSK</div>' +
        '<button type="button" class="ttc-hub-close" id="ttcExamClose" aria-label="Đóng">×</button></div>' +
        '<div id="ttcExamContent"></div>' +
      '</div>';
    document.body.appendChild(ov);
    state.overlay = ov;
    state.content = ov.querySelector("#ttcExamContent");
    ov.querySelector("#ttcExamClose").addEventListener("click", function () {
      if (state.view === "exam" && !state.submitted && !state.closeArmed) {
        state.closeArmed = true;
        this.textContent = "?";
        this.title = "Bạn đang làm bài — bấm lần nữa để thoát (bài làm được lưu tự động, quay lại làm tiếp sau)";
        var btn = this;
        clearTimeout(state.closeArmTimer);
        state.closeArmTimer = setTimeout(function () {
          state.closeArmed = false; btn.textContent = "×"; btn.title = "";
        }, 3500);
        return;
      }
      closeExam();
    });
    ov.addEventListener("click", function (e) { if (e.target === ov && state.view !== "exam") closeExam(); });
    return ov;
  }
  function openExam() {
    buildOverlay();
    state.overlay.classList.add("open");
    document.body.classList.add("ttc-hub-lock-scroll");
    renderHome();
  }
  function closeExam() {
    stopTimer(); stopSpeak();
    if (state.view === "exam" && !state.submitted) persistDraft(); /* DEEP-2: giữ nháp để làm tiếp sau */
    state.closeArmed = false;
    if (state.overlay) state.overlay.classList.remove("open");
    document.body.classList.remove("ttc-hub-lock-scroll");
    state.view = "home"; state.exam = null; state.submitted = false;
    state.testId = null; state.seed = null;
    refreshPanel();
  }

  /* ---------------- Trang chủ khu thi ---------------- */
  function levelCounts(n) {
    return { words: wordsOfLevel(n).length, passages: passagesOfLevel(n).length };
  }
  var MODES = [
    { key: "full", label: "🏅 Thi thật mô phỏng" },
    { key: "reduced", label: "📐 Thi rút gọn" },
    { key: "mini", label: "⚡ Mini · 10 câu" },
    { key: "standard", label: "⚡ Chuẩn · 20 câu" }
  ];
  function modeDesc(level, mode) {
    var bp = blueprintFor(level);
    var parts = bp.sec.map(function (s) { return sectionName(s[0]).replace(/^\S+ /, "") + " " + s[1]; }).join(" · ");
    if (mode === "full") {
      return (bp.simulated
        ? "Bản MÔ PHỎNG đầy đủ cho HSK" + level + " (chưa có blueprint chính thức trong hệ thống): "
        : "Đúng cấu trúc đề HSK" + level + " thật: ") + parts +
        " câu — tổng thang " + bp.scale + " điểm, mốc đạt " + bp.pass + ". Bấm giờ TỪNG PHẦN, hết giờ phần tự chuyển và không quay lại được, như phòng thi thật.";
    }
    if (mode === "reduced") {
      var rc = reducedCounts(bp);
      var rparts = bp.sec.map(function (s, i) { return sectionName(s[0]).replace(/^\S+ /, "") + " " + rc[i]; }).join(" · ");
      return "Thu nhỏ theo đúng tỉ lệ đề thật (" + rparts + " câu) nhưng vẫn chấm trên thang " + bp.scale + " điểm, mốc đạt " + bp.pass + " — hợp để đo năng lực nhanh. Thư viện đề bên dưới dùng đúng bản rút gọn này.";
    }
    if (mode === "mini") return "Luyện nhanh 10 câu (Nghe 3 · Từ vựng 4 · Đọc 3), 10 phút, chấm thang 300.";
    return "Luyện nhanh 20 câu (Nghe 6 · Từ vựng 8 · Đọc 6), 25 phút, chấm thang 300.";
  }
  function renderHome() {
    state.view = "home";
    var lvHtml = "";
    for (var n = 1; n <= 9; n++) {
      var c = levelCounts(n);
      lvHtml += '<button type="button" class="ttc-exam-level' + (state.level === n ? " on" : "") + '" data-exam-level="' + n + '">' +
        "HSK " + n + "<small>" + c.words + " từ · " + c.passages + " bài đọc</small></button>";
    }
    var modeHtml = MODES.map(function (m) {
      var label = m.label;
      if (m.key === "full" && blueprintFor(state.level).simulated) label = "🏅 Mô phỏng đầy đủ · thang 300";
      return '<button type="button" class="ttc-exam-size' + (state.mode === m.key ? " on" : "") + '" data-exam-mode="' + m.key + '">' + esc(label) + "</button>";
    }).join("");
    var extraNote = "";
    if (state.level === 6) {
      extraNote = '<div class="ttc-exam-note" style="margin-top:10px">✍️ Lưu ý HSK6: đề thật có 1 bài luận tự viết (không chấm tự động được). Trong bản thi thử này, phần Viết được thay bằng <b>sắp xếp từ thành câu + điền khuyết nâng cao</b> với trọng số điểm tương đương — đề thi thử khác (Study4…) cũng xử lý tương tự.</div>';
    } else if (state.level >= 3 && state.level <= 5) {
      extraNote = '<div class="ttc-exam-note" style="margin-top:10px">✍️ Lưu ý HSK' + state.level + ': phần Viết trên web dùng <b>sắp xếp từ thành câu + điền khuyết</b> để chấm tự động — đây là dạng thay thế tương đương cho các dạng viết của đề thật, trọng số điểm giữ nguyên.</div>';
    } else if (state.level >= 7) {
      extraNote = '<div class="ttc-exam-note" style="margin-top:10px">ℹ️ HSK7–9 dùng <b>bản mô phỏng</b> theo tỉ lệ phần của đề cấp cao, chấm thang 300, mốc đạt 180.</div>';
    }
    var best = catalogBestMap();
    var libHtml = "";
    for (var dn = 1; dn <= CATALOG_PER_LEVEL; dn++) {
      var tid = testIdOf(state.level, dn);
      var b = best[tid];
      libHtml += '<button type="button" class="ttc-exam-libcell' + (b ? (b.passed ? " pass" : " done") : "") + '" data-exam-lib="' + dn + '">Đề ' + dn +
        (b ? "<small>🏅 <b>" + esc(b.totalScore) + "/" + esc(b.scaleMax) + "</b>" + (b.passed ? " · ĐẠT" : "") + "</small>" : "<small>Chưa làm</small>") + "</button>";
    }
    var hist = loadHistory();
    var histHtml = hist.length
      ? hist.slice(0, 10).map(function (h) {
          if (typeof h.totalScore === "number") {
            return '<div class="ttc-exam-hist-item"><span>📅 ' + esc(fmtDate(h.ts)) + " · HSK " + esc(h.level) + " · " + esc(h.modeLabel || "") + (h.testId ? " · " + esc(h.testId) : "") + "</span><b>" +
              esc(h.totalScore) + "/" + esc(h.scaleMax) + "đ · " + (h.passed ? "ĐẠT ✓" : "Chưa đạt") + " · ⏱ " + esc(fmtClock(h.secondsUsed)) + "</b></div>";
          }
          return '<div class="ttc-exam-hist-item"><span>📅 ' + esc(fmtDate(h.ts)) + " · HSK " + esc(h.level) + " · " + esc(h.sizeLabel || "") + "</span><b>" +
            esc(h.correct) + "/" + esc(h.total) + " câu · " + esc(h.pct) + "% · ⏱ " + esc(fmtClock(h.secondsUsed)) + "</b></div>";
        }).join("")
      : '<p style="color:#64748b;font-size:14px">Chưa có lượt làm bài nào. Hãy bắt đầu đề đầu tiên của bạn!</p>';
    state.content.innerHTML =
      '<div class="ttc-exam-free">🎉 <b>Khu Luyện thi MIỄN PHÍ TOÀN BỘ</b> — cả 9 cấp HSK1–9 đều mở tự do, không cần tài khoản Premium. Đề được sinh tự động từ kho từ vựng, câu ví dụ và bài đọc của Thích Tiếng Trung 3.0 — là <b>đề thi thử tự luyện</b>, không phải đề thi HSK chính thức, nhưng bám sát cấu trúc và thang điểm đề thật để bạn đo năng lực của mình.</div>' +
      '<h3 style="margin:16px 0 4px;color:#172033">1️⃣ Chọn cấp độ</h3><div class="ttc-exam-levels">' + lvHtml + "</div>" +
      '<h3 style="margin:10px 0 4px;color:#172033">2️⃣ Chọn chế độ thi</h3><div class="ttc-exam-sizes">' + modeHtml + "</div>" +
      '<div class="ttc-exam-modedesc">' + esc(modeDesc(state.level, state.mode)) + "</div>" + extraNote +
      '<button type="button" class="ttc-exam-start" id="ttcExamStart">🚀 Bắt đầu làm bài</button>' +
      '<h3 style="margin:22px 0 4px;color:#172033">📚 Thư viện đề — HSK ' + state.level + ' (' + CATALOG_PER_LEVEL + ' đề rút gọn)</h3>' +
      '<p style="color:#64748b;font-size:13.5px;margin:0">Mỗi đề là một bộ câu hỏi riêng, sinh ổn định theo mã đề — làm lại đề cũ sẽ gặp đúng bộ câu đó. Ô đề hiện điểm cao nhất bạn từng đạt.</p>' +
      '<div class="ttc-exam-lib">' + libHtml + "</div>" +
      '<div class="ttc-exam-hist"><h3>🕘 Lịch sử làm bài</h3>' + histHtml + "</div>";
    state.content.querySelectorAll("[data-exam-level]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.level = Number(b.getAttribute("data-exam-level"));
        renderHome();
      });
    });
    state.content.querySelectorAll("[data-exam-mode]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.mode = b.getAttribute("data-exam-mode");
        renderHome();
      });
    });
    state.content.querySelectorAll("[data-exam-lib]").forEach(function (b) {
      b.addEventListener("click", function () {
        startCatalog(Number(b.getAttribute("data-exam-lib")), b);
      });
    });
    document.getElementById("ttcExamStart").addEventListener("click", startExam);
    deepHomeExtras(); /* DEEP-2: banner bài đang làm dở */
  }

  /* ---------------- Làm bài ---------------- */
  function computeRanges(exam) {
    var ranges = [], pos = 0;
    (exam.sectionPlan || []).forEach(function (p) {
      ranges.push({ key: p.key, start: pos, end: pos + p.count, seconds: p.seconds || 0 });
      pos += p.count;
    });
    return ranges;
  }
  function beginWithExam(exam) {
    state.exam = exam;
    exam._ranges = computeRanges(exam);
    state.answers = exam.questions.map(function (q) { return isOrderType(q) ? [] : -1; });
    state.cur = 0;
    /* DEEP-2: phiên mới — reset đánh dấu/chế độ xem, bỏ nháp cũ */
    state.marks = []; state.paperView = false; state.confirmSubmit = false;
    clearDraft();
    state.submitted = false;
    state.submitArmed = false;
    state.sectionNote = "";
    state.startedAt = Date.now();
    if (exam.mode === "full" && exam._ranges.length) {
      state.sectionIdx = 0;
      state.sectionRemaining = exam._ranges[0].seconds;
    } else {
      state.sectionIdx = 0;
      state.remaining = exam.seconds;
    }
    renderQuestion();
    startTimer();
    persistDraft(); /* DEEP-2 */
  }
  function startExam() {
    var btn = document.getElementById("ttcExamStart");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ Đang sinh đề…"; }
    setTimeout(function () {
      /* VÁ 2026-11-24: bọc try/catch toàn bộ — bản cũ không có nên chỉ
         một TypeError trong khâu sinh đề là nút kẹt "Đang sinh đề…"
         vĩnh viễn, không thông báo, không bấm lại được. */
      try {
        var exam = generateExam(state.level, state.mode);
        if (!exam.questions.length) {
          if (btn) { btn.disabled = false; btn.textContent = "🚀 Bắt đầu làm bài"; }
          alert("⚠️ Chưa đủ dữ liệu để sinh đề ở cấp này. Vui lòng thử cấp khác.");
          return;
        }
        state.testId = null; state.seed = null;
        beginWithExam(exam);
      } catch (e) {
        try { renderHome(); } catch (e2) {
          if (btn) { btn.disabled = false; btn.textContent = "🚀 Bắt đầu làm bài"; }
        }
        alert("⚠️ Sinh đề gặp lỗi bất ngờ. Bạn bấm thử lại giúp mình nhé!");
      }
    }, 10);
  }
  function startCatalog(n, btn) {
    if (btn) { btn.disabled = true; btn.innerHTML = "Đề " + n + "<small>Đang chuẩn bị…</small>"; }
    setTimeout(function () {
      /* VÁ 2026-11-24: cùng lý do như startExam — lỗi sinh đề phải
         khôi phục trang chủ khu thi (nút đề sáng lại), không kẹt. */
      try {
        var exam = buildCatalogUpTo(state.level, n);
        if (!exam || !exam.questions.length) {
          if (btn) { btn.disabled = false; }
          alert("⚠️ Chưa đủ dữ liệu để sinh đề này. Vui lòng thử đề khác.");
          renderHome();
          return;
        }
        state.testId = exam.testId;
        state.seed = exam.seed;
        beginWithExam(exam);
      } catch (e) {
        try { renderHome(); } catch (e2) {
          if (btn) { btn.disabled = false; btn.innerHTML = "Đề " + n + "<small>Chưa làm</small>"; }
        }
        alert("⚠️ Sinh đề gặp lỗi bất ngờ. Bạn bấm thử lại giúp mình nhé!");
      }
    }, 10);
  }
  function isFullMode() { return state.exam && state.exam.mode === "full"; }
  function curRange() {
    if (!state.exam || !state.exam._ranges) return null;
    return state.exam._ranges[state.sectionIdx] || null;
  }
  function startTimer() {
    stopTimer();
    state.timerId = setInterval(function () {
      if (!state.exam || state.submitted) return;
      if ((state._tickN = (state._tickN || 0) + 1) % 10 === 0) persistDraft(); /* DEEP-2 */
      if (isFullMode()) {
        state.sectionRemaining -= 0.5;
        var t = document.getElementById("ttcExamTimer");
        if (t) {
          t.textContent = "⏱ " + fmtClock(state.sectionRemaining);
          t.classList.toggle("low", state.sectionRemaining <= 60);
        }
        if (state.sectionRemaining <= 0) advanceSection(true);
      } else {
        state.remaining -= 0.5;
        var t2 = document.getElementById("ttcExamTimer");
        if (t2) {
          t2.textContent = "⏱ " + fmtClock(state.remaining);
          t2.classList.toggle("low", state.remaining <= 60);
        }
        if (state.remaining <= 0) { submitExam(true); }
      }
    }, 500);
  }
  function stopTimer() { if (state.timerId) { clearInterval(state.timerId); state.timerId = null; } }
  function advanceSection(auto) {
    if (!isFullMode() || state.submitted) return;
    stopSpeak();
    var ranges = state.exam._ranges;
    if (state.sectionIdx >= ranges.length - 1) { submitExam(true); return; }
    var finishedKey = ranges[state.sectionIdx].key;
    state.sectionIdx++;
    state.sectionRemaining = ranges[state.sectionIdx].seconds;
    state.cur = ranges[state.sectionIdx].start;
    state.sectionNote = auto
      ? "⏰ Đã hết giờ phần " + sectionName(finishedKey) + " — hệ thống tự chuyển sang phần " + sectionName(ranges[state.sectionIdx].key) + ". Đề thi thật không cho quay lại phần trước."
      : "➡️ Bạn đã kết thúc phần " + sectionName(finishedKey) + " và chuyển sang phần " + sectionName(ranges[state.sectionIdx].key) + ". Không quay lại phần trước được.";
    renderQuestion();
    persistDraft(); /* DEEP-2 */
  }

  function orderQuestionHtml(q) {
    var chosen = Array.isArray(state.answers[state.cur]) ? state.answers[state.cur] : [];
    var usedIdx = {};
    chosen.forEach(function (oi) { usedIdx[oi] = 1; });
    var long = q.type === "read-order" ? " long" : "";
    var answerChips = chosen.map(function (oi, pos) {
      return '<button type="button" class="ttc-exam-chip in-answer" data-exam-ord-remove="' + pos + '">' + esc(q.options[oi]) + "</button>";
    }).join("");
    var poolChips = q.options.map(function (o, oi) {
      if (usedIdx[oi]) return "";
      return '<button type="button" class="ttc-exam-chip" data-exam-ord-pick="' + oi + '">' + esc(o) + "</button>";
    }).join("");
    return '<div class="ttc-exam-ord-answer' + long + '" id="ttcExamOrdAnswer">' + answerChips + "</div>" +
      '<div class="ttc-exam-ord-pool' + long + '">' + poolChips + "</div>" +
      '<button type="button" class="ttc-exam-btn ttc-exam-ord-reset" id="ttcExamOrdReset">↺ Xếp lại từ đầu</button>' +
      '<div style="font-size:13px;color:#64748b;margin-top:6px">Bấm vào mảnh ở hàng dưới để đưa lên câu; bấm vào mảnh đã xếp để bỏ xuống.</div>';
  }
  function renderQuestion() {
    state.view = "exam";
    if (state.paperView) { renderPaperView(); return; } /* DEEP-2 */
    var exam = state.exam, q = exam.questions[state.cur];
    var full = isFullMode();
    var range = full ? curRange() : { start: 0, end: exam.total };
    var answered = exam.questions.filter(function (qq, i) { return isAnswered(qq, state.answers[i]); }).length;
    var secPos = (exam.sectionPlan || []).findIndex(function (p) { return p.key === q.section; });
    var timerVal = full ? state.sectionRemaining : state.remaining;
    var html = "";
    html += '<div class="ttc-exam-stickwrap"><div class="ttc-exam-topbar"><span class="ttc-exam-timer" id="ttcExamTimer">⏱ ' + fmtClock(timerVal) + "</span>" +
      '<div class="ttc-exam-progress"><i style="width:' + Math.round(answered / exam.total * 100) + '%"></i></div>' +
      "<span style='font-weight:700;color:#475569'>Câu " + (state.cur + 1) + "/" + exam.total + " · Đã làm " + answered +
      (state.testId ? " · " + esc(state.testId) : "") + "</span></div>";
    /* DEEP-2: thanh nghe dính + tab phần thi, trong wrapper dính trên cùng */
    if (q.section === "listen") {
      html += '<div class="ttc-exam-listenbar"><button type="button" class="ttc-exam-listenbtn" id="ttcExamListenTop">🔊 Nghe câu này</button>' +
        '<button type="button" class="ttc-exam-btn" id="ttcExamStopTop">⏹ Dừng nghe</button></div>';
    }
    html += deepTabsHtml() + "</div>";
    if (state.sectionNote) {
      html += '<div class="ttc-exam-note" style="margin-bottom:10px">' + esc(state.sectionNote) + "</div>";
      state.sectionNote = "";
    }
    html += '<div class="ttc-exam-section">' + (full ? "Phần " + (state.sectionIdx + 1) + "/" + exam._ranges.length + " · " : "") +
      esc(sectionName(q.section)) + (secPos >= 0 && !full ? "" : "") + "</div>";
    if (q.passage) {
      html += '<div class="ttc-exam-passage">' + (q.passageTitle ? "<b>📖 " + esc(q.passageTitle) + "</b>\n" : "") + esc(formatPassageForExam(q.passage)) + "</div>";
    }
    html += '<div class="ttc-exam-stem">' + esc(q.stem) + "</div>";
    if (q.sub) html += '<div class="ttc-exam-sub">' + esc(q.sub) + "</div>";
    if (q.section === "listen") {
      html += '<button type="button" class="ttc-exam-listenbtn" id="ttcExamListen">🔊 Nghe</button>' +
        '<div style="font-size:13px;color:#64748b">Bạn có thể nghe lại nhiều lần. Nội dung nghe sẽ hiện ở phần xem lại sau khi nộp bài.</div>';
    }
    if (isOrderType(q)) {
      html += orderQuestionHtml(q);
    } else {
      html += '<div class="ttc-exam-opts">' + q.options.map(function (o, i) {
        return '<button type="button" class="ttc-exam-opt' + (state.answers[state.cur] === i ? " sel" : "") + '" data-exam-opt="' + i + '">' +
          '<span class="ttc-exam-letter">' + "ABCDEFGH"[i] + ".</span>" + esc(o) + "</button>";
      }).join("") + "</div>";
    }
    var isLastSection = !full || state.sectionIdx >= exam._ranges.length - 1;
    html += '<div class="ttc-exam-nav">' +
      '<button type="button" class="ttc-exam-btn" id="ttcExamPrev"' + (state.cur <= range.start ? " disabled" : "") + ">← Câu trước</button>" +
      '<button type="button" class="ttc-exam-btn" id="ttcExamNext"' + (state.cur >= range.end - 1 ? " disabled" : "") + ">Câu tiếp →</button>" +
      '<button type="button" class="ttc-exam-btn' + (isMarked(state.cur) ? " marked" : "") + '" id="ttcExamMark">' + (isMarked(state.cur) ? "🚩 Đã đánh dấu" : "🚩 Đánh dấu") + "</button>" +
      '<button type="button" class="ttc-exam-btn" id="ttcExamPaperView">📄 Xem cả phần</button>' +
      '<span style="flex:1"></span>' +
      (isLastSection
        ? '<button type="button" class="ttc-exam-btn primary' + (state.submitArmed ? " armed" : "") + '" id="ttcExamSubmit">' +
            (state.submitArmed ? "⚠️ Bấm lần nữa để nộp bài" : "📩 Nộp bài") + "</button>"
        : '<button type="button" class="ttc-exam-btn primary" id="ttcExamEndSection">⏭ Kết thúc phần này</button>') +
      "</div>";
    html += '<div class="ttc-exam-grid">' + exam.questions.slice(range.start, range.end).map(function (_, k) {
      var i = range.start + k;
      return '<button type="button" class="ttc-exam-gcell' + (isAnswered(exam.questions[i], state.answers[i]) ? " done" : "") + (i === state.cur ? " cur" : "") + (isMarked(i) ? " marked" : "") + '" data-exam-goto="' + i + '">' + (i + 1) + "</button>";
    }).join("") + "</div>";
    if (full) {
      html += '<div style="font-size:13px;color:#64748b;margin-top:8px">Chế độ thi thật mô phỏng: bạn chỉ làm được câu trong phần hiện tại; hết giờ phần sẽ tự chuyển.</div>';
    }
    state.content.innerHTML = html;
    state.content.querySelectorAll("[data-exam-opt]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.answers[state.cur] = Number(b.getAttribute("data-exam-opt"));
        renderQuestion();
      });
    });
    state.content.querySelectorAll("[data-exam-ord-pick]").forEach(function (b) {
      b.addEventListener("click", function () {
        var arr = Array.isArray(state.answers[state.cur]) ? state.answers[state.cur] : [];
        arr.push(Number(b.getAttribute("data-exam-ord-pick")));
        state.answers[state.cur] = arr;
        renderQuestion();
      });
    });
    state.content.querySelectorAll("[data-exam-ord-remove]").forEach(function (b) {
      b.addEventListener("click", function () {
        var arr = Array.isArray(state.answers[state.cur]) ? state.answers[state.cur].slice() : [];
        arr.splice(Number(b.getAttribute("data-exam-ord-remove")), 1);
        state.answers[state.cur] = arr;
        renderQuestion();
      });
    });
    var resetBtn = document.getElementById("ttcExamOrdReset");
    if (resetBtn) resetBtn.addEventListener("click", function () { state.answers[state.cur] = []; renderQuestion(); });
    state.content.querySelectorAll("[data-exam-goto]").forEach(function (b) {
      b.addEventListener("click", function () { state.cur = Number(b.getAttribute("data-exam-goto")); stopSpeak(); renderQuestion(); });
    });
    var prev = document.getElementById("ttcExamPrev");
    if (prev) prev.addEventListener("click", function () { if (state.cur > range.start) { state.cur--; stopSpeak(); renderQuestion(); } });
    var next = document.getElementById("ttcExamNext");
    if (next) next.addEventListener("click", function () { if (state.cur < range.end - 1) { state.cur++; stopSpeak(); renderQuestion(); } });
    var lb = document.getElementById("ttcExamListen");
    if (lb) lb.addEventListener("click", function () { speak(q.speakText); });
    var sub = document.getElementById("ttcExamSubmit");
    if (sub) sub.addEventListener("click", function () { submitExam(false); });
    var endSec = document.getElementById("ttcExamEndSection");
    if (endSec) endSec.addEventListener("click", function () { advanceSection(false); });
    /* DEEP-2: gắn sự kiện cho điều khiển mới */
    var lbt = document.getElementById("ttcExamListenTop");
    if (lbt) lbt.addEventListener("click", function () { speak(q.speakText); });
    var stp = document.getElementById("ttcExamStopTop");
    if (stp) stp.addEventListener("click", function () { stopSpeak(); });
    var mk = document.getElementById("ttcExamMark");
    if (mk) mk.addEventListener("click", function () { toggleMark(state.cur); persistDraft(); renderQuestion(); });
    var pv = document.getElementById("ttcExamPaperView");
    if (pv) pv.addEventListener("click", function () { state.paperView = true; renderPaperView(); });
    state.content.querySelectorAll("[data-exam-tab]").forEach(function (b) {
      b.addEventListener("click", function () { state.cur = Number(b.getAttribute("data-exam-tab")); stopSpeak(); renderQuestion(); });
    });
    persistDraft(); /* DEEP-2: lưu nháp sau mỗi lần dựng câu hỏi (mỗi thao tác trả lời/điều hướng đều qua đây) */
  }

  function submitExam(auto) {
    if (!state.exam || state.submitted) return;
    var exam = state.exam;
    var full = isFullMode();
    var range = full ? curRange() : { start: 0, end: exam.total };
    var unanswered = 0;
    for (var i = range.start; i < range.end; i++) if (!isAnswered(exam.questions[i], state.answers[i])) unanswered++;
    /* DEEP-2: hộp thoại xác nhận nộp bài (tóm tắt) thay cơ chế arm hai chạm */
    if (!auto && !state.confirmSubmit) { deepSubmitDialog(); return; }
    if (!auto && !state.confirmSubmit && unanswered > 0 && !state.submitArmed) {
      state.submitArmed = true;
      renderQuestion();
      var note = document.createElement("div");
      note.className = "ttc-exam-note";
      note.style.marginTop = "12px";
      note.textContent = "⚠️ Còn " + unanswered + " câu chưa làm trong phần này. Bấm «Nộp bài» lần nữa để nộp (câu trống tính là sai), hoặc quay lại làm tiếp.";
      state.content.appendChild(note);
      clearTimeout(state.submitArmTimer);
      state.submitArmTimer = setTimeout(function () { state.submitArmed = false; }, 6000);
      return;
    }
    state.submitted = true;
    stopTimer(); stopSpeak();
    var score = computeScore(exam, state.answers);
    var correct = exam.questions.filter(function (q, i) { return isCorrectAnswer(q, state.answers[i]); }).length;
    var secondsUsed = Math.min(exam.seconds, Math.round((Date.now() - state.startedAt) / 1000));
    if (auto && !full) secondsUsed = exam.seconds;
    state.lastSecondsUsed = secondsUsed;
    state.lastAuto = !!auto;
    var reviewId = "r" + Date.now();
    var savedReview = saveReview({
      id: reviewId, ts: Date.now(), level: exam.level, mode: exam.mode,
      testId: state.testId || null, total: exam.total,
      questions: exam.questions, answers: state.answers.slice()
    });
    saveHistory({
      v: 2, ts: Date.now(), level: exam.level,
      mode: exam.mode, modeLabel: MODE_LABEL[exam.mode] || exam.mode,
      sizeKey: exam.sizeKey, sizeLabel: MODE_LABEL[exam.mode] || exam.mode,
      testId: state.testId || null, seed: state.seed != null ? state.seed : null,
      total: exam.total, correct: correct, pct: score.pct, secondsUsed: secondsUsed, auto: !!auto,
      sections: score.perSection, totalScore: score.totalScore, scaleMax: score.scaleMax,
      passMark: score.passMark, passed: score.passed, weakest: score.weakest,
      reviewId: savedReview ? reviewId : null
    });
    /* DEEP-2: nộp xong thì xóa nháp + báo module nâng sâu (sổ câu sai bền vững) */
    state.confirmSubmit = false;
    clearDraft();
    if (window.__ttcExamDeep && typeof window.__ttcExamDeep.onSubmit === "function") {
      try { window.__ttcExamDeep.onSubmit(exam, state.answers.slice(), score); } catch (e) {}
    }
    /* Gửi điểm lên bảng cộng đồng (chỉ khi đã đăng nhập; lỗi thì
       bỏ qua lặng lẽ — điểm local ở trên vẫn là nguồn chính). */
    if (!exam.custom || exam.boardOk) submitScoreToServer({
      p_hsk_level: exam.level, p_mode: exam.mode,
      p_test_id: state.testId || null,
      p_seed: state.seed != null ? state.seed : null,
      p_sections: score.perSection,
      p_total_score: score.totalScore, p_scale_max: score.scaleMax,
      p_pass_mark: score.passMark, p_passed: !!score.passed,
      p_correct: correct, p_total_q: exam.total,
      p_seconds_used: secondsUsed
    });
    renderResult(score, secondsUsed, auto);
  }

  /* ---------------- Kết quả + xem lại ---------------- */
  function renderResult(score, secondsUsed, auto) {
    state.view = "result";
    score = score || computeScore(state.exam, state.answers);
    var exam = state.exam;
    var bars = (exam.sectionPlan || []).map(function (p) {
      var s = score.perSection[p.key];
      if (!s) return "";
      return '<div class="ttc-exam-secbar"><span class="nm">' + esc(sectionName(p.key)) + '</span>' +
        '<span class="bar"><i style="width:' + (s.score || 0) + '%"></i></span>' +
        '<span class="val">' + (s.score == null ? "—" : s.score + "/100") + " · " + s.ok + "/" + s.n + " câu</span></div>";
    }).join("");
    var bestNote = "";
    if (state.testId) {
      var best = catalogBestMap()[state.testId];
      bestNote = '<p style="color:#475569;margin:4px 0">📚 ' + esc(state.testId) + (best && typeof best.totalScore === "number"
        ? " · Điểm cao nhất của đề này: <b>" + best.totalScore + "/" + best.scaleMax + "</b>" : "") + "</p>";
    }
    state.content.innerHTML =
      '<div style="text-align:center;padding:10px 0 4px">' +
        '<div style="font-size:40px">' + (score.pct >= 85 ? "🏆" : score.passed ? "🎉" : "🌱") + "</div>" +
        '<div class="ttc-exam-score">' + score.pct + "%</div>" +
        '<div class="ttc-exam-total">Tổng điểm: ' + score.totalScore + "/" + score.scaleMax + " · Mốc đạt: " + score.passMark + "</div>" +
        '<div><span class="ttc-exam-passbadge ' + (score.passed ? "ok" : "bad") + '">' + (score.passed ? "✅ ĐẠT" : "❌ CHƯA ĐẠT") + "</span></div>" +
        "<p style='color:#475569;margin:8px 0'>Đúng <b>" + exam.questions.filter(function (q, i) { return isCorrectAnswer(q, state.answers[i]); }).length + "/" + exam.total + "</b> câu · HSK " + exam.level +
        " · " + esc(MODE_LABEL[exam.mode] || exam.mode) + " · Thời gian: <b>" + fmtClock(secondsUsed) + "</b>" + (auto ? " · ⏰ Hết giờ — bài được nộp tự động" : "") + "</p>" +
        bestNote + "</div>" +
      "<div>" + bars + "</div>" +
      '<div class="ttc-exam-verdict ' + score.verdict.tier + '">' + esc(score.verdict.text) + "</div>" +
      '<div class="ttc-exam-nav" style="justify-content:center;margin-top:18px">' +
        '<button type="button" class="ttc-exam-btn primary" id="ttcExamReview">🔍 Xem lại bài</button>' +
        '<button type="button" class="ttc-exam-btn" id="ttcExamAgain">🔄 ' + (state.testId ? "Về thư viện đề" : "Làm đề mới") + "</button>" +
        '<button type="button" class="ttc-exam-btn" id="ttcExamHome">🏠 Trang chủ khu thi</button></div>';
    document.getElementById("ttcExamReview").addEventListener("click", function () {
      renderReviewInto(state.content, state.exam, state.answers, {
        backLabel: "← Về kết quả",
        onBack: function () { renderResult(null, state.lastSecondsUsed, state.lastAuto); }
      });
    });
    document.getElementById("ttcExamAgain").addEventListener("click", function () {
      if (state.testId) { renderHome(); return; }
      startExam();
    });
    document.getElementById("ttcExamHome").addEventListener("click", renderHome);
  }
  function userArrangementText(q, a) {
    if (!Array.isArray(a) || !a.length) return "(chưa sắp xếp)";
    return a.map(function (oi) { return q.options[oi]; }).join(q.type === "read-order" ? " → " : "");
  }
  function renderReviewInto(el, exam, answers, opts) {
    opts = opts || {};
    var correctCount = exam.questions.filter(function (q, i) { return isCorrectAnswer(q, answers[i]); }).length;
    var html = '<h3 style="margin:4px 0 12px;color:#172033">🔍 Xem lại bài — HSK ' + exam.level + " · Đúng " + correctCount + "/" + exam.total + "</h3>";
    exam.questions.forEach(function (q, i) {
      var mine = answers[i];
      var done = isAnswered(q, mine);
      var right = isCorrectAnswer(q, mine);
      var tag = right ? '<span class="ttc-exam-tag ok">✓ Đúng</span>'
        : !done ? '<span class="ttc-exam-tag skip">— Chưa làm</span>'
        : '<span class="ttc-exam-tag bad">✗ Sai</span>';
      html += '<div class="ttc-exam-reviewq"><div class="ttc-exam-section">' + esc(sectionName(q.section)) + " · Câu " + (i + 1) + tag + "</div>";
      if (q.passage) html += '<div class="ttc-exam-passage">' + (q.passageTitle ? "<b>📖 " + esc(q.passageTitle) + "</b>\n" : "") + esc(formatPassageForExam(q.passage)) + "</div>";
      html += '<div class="ttc-exam-stem">' + esc(q.stem) + "</div>";
      if (q.sub) html += '<div class="ttc-exam-sub">' + esc(q.sub) + "</div>";
      if (q.section === "listen") html += '<button type="button" class="ttc-exam-listenbtn" data-exam-replay="' + i + '">🔊 Nghe lại</button>';
      if (isOrderType(q)) {
        html += '<div class="ttc-exam-explain"><b>Câu đúng:</b> ' + esc(q.type === "read-order" ? q.chunks.join("\n") : q.correctText) +
          "\n<b>Bạn đã xếp:</b> " + esc(userArrangementText(q, mine)) + "</div>";
      } else {
        html += '<div class="ttc-exam-opts">' + q.options.map(function (o, oi) {
          var cls = "ttc-exam-opt";
          if (oi === q.answer) cls += " right";
          else if (oi === mine) cls += " wrong";
          return '<div class="' + cls + '"><span class="ttc-exam-letter">' + "ABCDEFGH"[oi] + ".</span>" + esc(o) +
            (oi === q.answer ? " ✓" : "") + (oi === mine && mine !== q.answer ? " (bạn chọn)" : "") + "</div>";
        }).join("") + "</div>";
      }
      html += '<div class="ttc-exam-explain"><b>💡 Giải thích</b>\n<b>' + esc(q.explainHead) + "</b>\n" + esc(q.explainBody) + "</div></div>";
    });
    html += '<div class="ttc-exam-nav" style="justify-content:center">' +
      (opts.onBack ? '<button type="button" class="ttc-exam-btn" data-review-back="1">' + esc(opts.backLabel || "← Quay lại") + "</button>" : "") +
      "</div>";
    el.innerHTML = html;
    el.querySelectorAll("[data-exam-replay]").forEach(function (b) {
      b.addEventListener("click", function () {
        var q = exam.questions[Number(b.getAttribute("data-exam-replay"))];
        if (q) speak(q.speakText);
      });
    });
    var back = el.querySelector("[data-review-back]");
    if (back && opts.onBack) back.addEventListener("click", opts.onBack);
    if (state.view === "result" || state.view === "review") state.view = "review";
  }

  /* ================================================================
     DEEP-2 (2026-11-19) — NÂNG CẤP SÂU KHU THI, khối 1: PHIÊN THI.
     Thêm vào engine sẵn có (không đụng bộ sinh đề / chấm điểm /
     bảng cộng đồng): tab phần thi, đánh dấu xem lại (🚩), thanh
     nghe dính trên cùng, xem cả phần trên một trang, hộp thoại xác
     nhận nộp bài, LƯU/TIẾP TỤC bài đang làm dở (bản nháp local),
     và hai móc cho module otter2-examdeep.js: beginCustom (phiên
     ôn câu sai / đề thật) + onSubmit (sổ câu sai bền vững).
     ================================================================ */
  var DRAFT_KEY = "otter2_exam_draft_v1";
  MODE_LABEL.review = "🔁 Ôn câu sai";
  MODE_LABEL.paper = "📄 Đề thật";

  function isMarked(i) { return (state.marks || []).indexOf(i) >= 0; }
  function toggleMark(i) {
    var m = state.marks || (state.marks = []);
    var k = m.indexOf(i);
    if (k >= 0) m.splice(k, 1); else m.push(i);
  }
  function deepRanges() { return state.exam && state.exam._ranges ? state.exam._ranges : computeRanges(state.exam); }

  /* ---- Tab phần thi: non-full bấm để nhảy phần; full chỉ hiển thị
     (phần bị khóa như phòng thi thật). ---- */
  function deepTabsHtml() {
    var exam = state.exam;
    if (!exam || !exam.sectionPlan || exam.sectionPlan.length < 2) return "";
    var ranges = deepRanges();
    var full = isFullMode();
    var curSec = exam.questions[state.cur] ? exam.questions[state.cur].section : null;
    var html = '<div class="ttc-exam-tabs" role="tablist">';
    exam.sectionPlan.forEach(function (p, si) {
      var r = ranges[si]; if (!r) return;
      var done = 0;
      for (var i = r.start; i < r.end; i++) if (isAnswered(exam.questions[i], state.answers[i])) done++;
      var on = full ? (si === state.sectionIdx) : (p.key === curSec);
      html += '<button type="button" class="ttc-exam-tab' + (on ? " on" : "") + '" data-exam-tab="' + r.start + '"' +
        (full ? " disabled title=\"Chế độ thi thật: phần bị khóa, không quay lại được\"" : "") + ">" +
        esc(sectionName(p.key)) + ' <span class="cnt">' + done + "/" + p.count + "</span></button>";
    });
    return html + "</div>";
  }

  /* ---- Xem cả phần: mọi câu của phần hiện tại trên một trang cuộn ---- */
  function deepOrderHtml(q, qi) {
    var chosen = Array.isArray(state.answers[qi]) ? state.answers[qi] : [];
    var usedIdx = {};
    chosen.forEach(function (oi) { usedIdx[oi] = 1; });
    var long = q.type === "read-order" ? " long" : "";
    var answerChips = chosen.map(function (oi, pos) {
      return '<button type="button" class="ttc-exam-chip in-answer" data-deep-ord-remove="' + qi + ":" + pos + '">' + esc(q.options[oi]) + "</button>";
    }).join("");
    var poolChips = q.options.map(function (o, oi) {
      if (usedIdx[oi]) return "";
      return '<button type="button" class="ttc-exam-chip" data-deep-ord-pick="' + qi + ":" + oi + '">' + esc(o) + "</button>";
    }).join("");
    return '<div class="ttc-exam-ord-answer' + long + '">' + answerChips + "</div>" +
      '<div class="ttc-exam-ord-pool' + long + '">' + poolChips + "</div>" +
      '<button type="button" class="ttc-exam-btn" data-deep-ord-reset="' + qi + '">↺ Xếp lại từ đầu</button>';
  }
  function renderPaperView() {
    state.view = "exam";
    var exam = state.exam;
    var full = isFullMode();
    var range = full ? curRange() : { start: 0, end: exam.total };
    var answered = exam.questions.filter(function (qq, i) { return isAnswered(qq, state.answers[i]); }).length;
    var timerVal = full ? state.sectionRemaining : state.remaining;
    var html = "";
    html += '<div class="ttc-exam-stickwrap"><div class="ttc-exam-topbar"><span class="ttc-exam-timer" id="ttcExamTimer">⏱ ' + fmtClock(timerVal) + "</span>" +
      '<div class="ttc-exam-progress"><i style="width:' + Math.round(answered / exam.total * 100) + '%"></i></div>' +
      "<span style='font-weight:700;color:#475569'>Đã làm " + answered + "/" + exam.total +
      (state.testId ? " · " + esc(state.testId) : "") + "</span></div>";
    html += deepTabsHtml() + "</div>";
    if (state.sectionNote) {
      html += '<div class="ttc-exam-note" style="margin-bottom:10px">' + esc(state.sectionNote) + "</div>";
      state.sectionNote = "";
    }
    var lastSec = null;
    for (var i = range.start; i < range.end; i++) {
      (function (qi) {
        var q = exam.questions[qi];
        if (q.section !== lastSec) {
          lastSec = q.section;
          html += '<div class="ttc-exam-section" style="margin-top:14px">' + esc(sectionName(q.section)) + "</div>";
        }
        html += '<div class="ttc-exam-pq" id="ttcExamPQ' + qi + '"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
          '<b style="color:#16283F">Câu ' + (qi + 1) + "</b>" +
          '<span style="flex:1"></span>' +
          '<button type="button" class="ttc-exam-btn' + (isMarked(qi) ? " marked" : "") + '" data-deep-mark="' + qi + '">' +
          (isMarked(qi) ? "🚩 Đã đánh dấu" : "🚩 Đánh dấu") + "</button></div>";
        if (q.passage) html += '<div class="ttc-exam-passage">' + (q.passageTitle ? "<b>📖 " + esc(q.passageTitle) + "</b>\n" : "") + esc(formatPassageForExam(q.passage)) + "</div>";
        html += '<div class="ttc-exam-stem">' + esc(q.stem) + "</div>";
        if (q.sub) html += '<div class="ttc-exam-sub">' + esc(q.sub) + "</div>";
        if (q.section === "listen") {
          html += '<button type="button" class="ttc-exam-listenbtn" data-deep-listen="' + qi + '">🔊 Nghe</button>';
        }
        if (isOrderType(q)) {
          html += deepOrderHtml(q, qi);
        } else {
          html += '<div class="ttc-exam-opts">' + q.options.map(function (o, oi) {
            return '<button type="button" class="ttc-exam-opt' + (state.answers[qi] === oi ? " sel" : "") + '" data-deep-opt="' + qi + ":" + oi + '">' +
              '<span class="ttc-exam-letter">' + "ABCDEFGH"[oi] + ".</span>" + esc(o) + "</button>";
          }).join("") + "</div>";
        }
        html += "</div>";
      })(i);
    }
    var isLastSection = !full || state.sectionIdx >= exam._ranges.length - 1;
    html += '<div class="ttc-exam-nav">' +
      '<button type="button" class="ttc-exam-btn" id="ttcExamSingleView">🔎 Xem từng câu</button>' +
      '<span style="flex:1"></span>' +
      (isLastSection
        ? '<button type="button" class="ttc-exam-btn primary" id="ttcExamSubmit">📩 Nộp bài</button>'
        : '<button type="button" class="ttc-exam-btn primary" id="ttcExamEndSection">⏭ Kết thúc phần này</button>') +
      "</div>";
    html += '<div class="ttc-exam-grid">' + exam.questions.slice(range.start, range.end).map(function (_, k) {
      var gi = range.start + k;
      return '<button type="button" class="ttc-exam-gcell' + (isAnswered(exam.questions[gi], state.answers[gi]) ? " done" : "") + (isMarked(gi) ? " marked" : "") + '" data-exam-goto="' + gi + '">' + (gi + 1) + "</button>";
    }).join("") + "</div>";
    var prevScroll = state.content ? state.content.scrollTop : 0;
    state.content.innerHTML = html;
    state.content.querySelectorAll("[data-deep-opt]").forEach(function (b) {
      b.addEventListener("click", function () {
        var parts = b.getAttribute("data-deep-opt").split(":");
        state.answers[Number(parts[0])] = Number(parts[1]);
        persistDraft(); renderPaperView();
      });
    });
    state.content.querySelectorAll("[data-deep-mark]").forEach(function (b) {
      b.addEventListener("click", function () {
        toggleMark(Number(b.getAttribute("data-deep-mark")));
        persistDraft(); renderPaperView();
      });
    });
    state.content.querySelectorAll("[data-deep-listen]").forEach(function (b) {
      b.addEventListener("click", function () {
        var q = exam.questions[Number(b.getAttribute("data-deep-listen"))];
        if (q) speak(q.speakText);
      });
    });
    state.content.querySelectorAll("[data-deep-ord-pick]").forEach(function (b) {
      b.addEventListener("click", function () {
        var parts = b.getAttribute("data-deep-ord-pick").split(":");
        var qi = Number(parts[0]);
        var arr = Array.isArray(state.answers[qi]) ? state.answers[qi] : [];
        arr.push(Number(parts[1]));
        state.answers[qi] = arr;
        persistDraft(); renderPaperView();
      });
    });
    state.content.querySelectorAll("[data-deep-ord-remove]").forEach(function (b) {
      b.addEventListener("click", function () {
        var parts = b.getAttribute("data-deep-ord-remove").split(":");
        var qi = Number(parts[0]);
        var arr = Array.isArray(state.answers[qi]) ? state.answers[qi].slice() : [];
        arr.splice(Number(parts[1]), 1);
        state.answers[qi] = arr;
        persistDraft(); renderPaperView();
      });
    });
    state.content.querySelectorAll("[data-deep-ord-reset]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.answers[Number(b.getAttribute("data-deep-ord-reset"))] = [];
        persistDraft(); renderPaperView();
      });
    });
    state.content.querySelectorAll("[data-exam-goto]").forEach(function (b) {
      b.addEventListener("click", function () {
        var t = document.getElementById("ttcExamPQ" + b.getAttribute("data-exam-goto"));
        if (t && t.scrollIntoView) t.scrollIntoView({ block: "start" });
      });
    });
    state.content.querySelectorAll("[data-exam-tab]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.cur = Number(b.getAttribute("data-exam-tab"));
        stopSpeak(); renderPaperView();
      });
    });
    var sv = document.getElementById("ttcExamSingleView");
    if (sv) sv.addEventListener("click", function () { state.paperView = false; renderQuestion(); });
    var sub = document.getElementById("ttcExamSubmit");
    if (sub) sub.addEventListener("click", function () { submitExam(false); });
    var endSec = document.getElementById("ttcExamEndSection");
    if (endSec) endSec.addEventListener("click", function () { advanceSection(false); });
    if (state.content) state.content.scrollTop = prevScroll;
  }

  /* ---- Bản nháp: lưu / khôi phục bài đang làm dở ---- */
  function persistDraft() {
    try {
      if (!state.exam || state.submitted || state.view !== "exam") return;
      var exam = state.exam;
      var slim = {};
      Object.keys(exam).forEach(function (k) { if (k !== "_ranges") slim[k] = exam[k]; });
      localStorage.setItem(DRAFT_KEY, JSON.stringify({
        v: 1, ts: Date.now(),
        level: exam.level, mode: exam.mode,
        testId: state.testId || null, seed: state.seed != null ? state.seed : null,
        exam: slim, answers: state.answers, marks: state.marks || [],
        cur: state.cur, sectionIdx: state.sectionIdx,
        remaining: state.remaining, sectionRemaining: state.sectionRemaining,
        elapsedBase: state.startedAt ? (Date.now() - state.startedAt) : 0
      }));
    } catch (e) {}
  }
  function loadDraft() {
    try {
      var d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      if (!d || d.v !== 1 || !d.exam || !Array.isArray(d.exam.questions) || !d.exam.questions.length) return null;
      return d;
    } catch (e) { return null; }
  }
  function clearDraft() { try { localStorage.removeItem(DRAFT_KEY); } catch (e) {} }
  function deepResumeDraft() {
    var d = loadDraft();
    if (!d) { renderHome(); return; }
    state.exam = d.exam;
    state.exam._ranges = computeRanges(state.exam);
    state.answers = Array.isArray(d.answers) ? d.answers : state.exam.questions.map(function (q) { return isOrderType(q) ? [] : -1; });
    state.marks = Array.isArray(d.marks) ? d.marks : [];
    state.cur = Math.min(Math.max(0, d.cur || 0), state.exam.total - 1);
    state.testId = d.testId || null;
    state.seed = d.seed != null ? d.seed : null;
    state.submitted = false; state.submitArmed = false; state.confirmSubmit = false; state.paperView = false;
    state.sectionNote = "";
    state.startedAt = Date.now() - (d.elapsedBase || 0);
    state.sectionIdx = d.sectionIdx || 0;
    if (state.exam.mode === "full" && state.exam._ranges.length) {
      state.sectionRemaining = d.sectionRemaining != null ? d.sectionRemaining : (state.exam._ranges[state.sectionIdx] || {}).seconds || 0;
    } else {
      state.remaining = d.remaining != null ? d.remaining : state.exam.seconds;
    }
    state.view = "exam";
    renderQuestion();
    startTimer();
  }
  function deepHomeExtras() {
    var d = loadDraft();
    if (!d || !state.content) return;
    var exam = d.exam;
    var answered = exam.questions.filter(function (q, i) { return isAnswered(q, (d.answers || [])[i]); }).length;
    var remain = exam.mode === "full" ? d.sectionRemaining : d.remaining;
    var div = document.createElement("div");
    div.className = "ttc-exam-draft";
    div.innerHTML = "<b>📌 Bạn có bài đang làm dở</b> — HSK " + esc(exam.level) + " · " + esc(MODE_LABEL[exam.mode] || exam.mode) +
      (d.testId ? " · " + esc(d.testId) : "") + " · Đã làm " + answered + "/" + exam.total + " câu" +
      (typeof remain === "number" ? " · Còn ⏱ " + fmtClock(remain) : "") +
      '<div style="margin-top:9px;display:flex;gap:8px;flex-wrap:wrap">' +
      '<button type="button" class="ttc-exam-btn primary" id="ttcExamDraftResume">▶️ Tiếp tục làm</button>' +
      '<button type="button" class="ttc-exam-btn" id="ttcExamDraftDiscard">🗑 Bỏ bài này</button></div>' +
      '<div style="font-size:12.5px;color:#92400e;margin-top:7px">Thời gian thi không bị trừ trong lúc bạn vắng mặt. Bài nháp chỉ lưu trên thiết bị này.</div>';
    state.content.insertBefore(div, state.content.firstChild);
    document.getElementById("ttcExamDraftResume").addEventListener("click", deepResumeDraft);
    document.getElementById("ttcExamDraftDiscard").addEventListener("click", function () { clearDraft(); renderHome(); });
  }

  /* ---- Hộp thoại xác nhận nộp bài ---- */
  function closeDeepDialog() {
    var w = document.getElementById("ttcExamDialogWrap");
    if (w && w.parentNode) w.parentNode.removeChild(w);
  }
  function deepSubmitDialog() {
    closeDeepDialog();
    var exam = state.exam;
    var ranges = deepRanges();
    var answered = 0;
    exam.questions.forEach(function (q, i) { if (isAnswered(q, state.answers[i])) answered++; });
    var perSec = (exam.sectionPlan || []).map(function (p, si) {
      var r = ranges[si]; if (!r) return "";
      var done = 0;
      for (var i = r.start; i < r.end; i++) if (isAnswered(exam.questions[i], state.answers[i])) done++;
      return '<div class="ttc-exam-dlg-row"><span>' + esc(sectionName(p.key)) + "</span><b>" + done + "/" + p.count + " câu</b></div>";
    }).join("");
    var wrap = document.createElement("div");
    wrap.className = "ttc-exam-dialog-wrap";
    wrap.id = "ttcExamDialogWrap";
    wrap.innerHTML = '<div class="ttc-exam-dialog" role="dialog" aria-label="Xác nhận nộp bài">' +
      '<h3 style="margin:0 0 8px;color:#16283F">📩 Nộp bài?</h3>' +
      '<p style="margin:0 0 10px;color:#334155;line-height:1.55">Đã làm <b>' + answered + "/" + exam.total + "</b> câu · Chưa làm <b>" + (exam.total - answered) +
      "</b> câu · Đang đánh dấu <b>" + (state.marks || []).length + "</b> câu.</p>" +
      perSec +
      (exam.total - answered > 0
        ? '<p style="color:#16283F;font-weight:600;margin:10px 0 0">Câu chưa làm sẽ tính là sai.</p>'
        : '<p style="color:#16283F;font-weight:600;margin:10px 0 0">Bạn đã làm hết các câu 🎉</p>') +
      '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px;flex-wrap:wrap">' +
      '<button type="button" class="ttc-exam-btn" id="ttcExamDialogBack">✏️ Làm tiếp</button>' +
      '<button type="button" class="ttc-exam-btn primary" id="ttcExamDialogOk">📩 Nộp bài</button>' +
      "</div></div>";
    document.body.appendChild(wrap);
    document.getElementById("ttcExamDialogBack").addEventListener("click", closeDeepDialog);
    document.getElementById("ttcExamDialogOk").addEventListener("click", function () {
      closeDeepDialog();
      state.confirmSubmit = true;
      submitExam(false);
    });
    wrap.addEventListener("click", function (e) { if (e.target === wrap) closeDeepDialog(); });
  }

  /* ---- Phiên tùy biến: ôn câu sai / đề thật (module examdeep gọi) ---- */
  function beginCustom(questions, meta) {
    meta = meta || {};
    if (!Array.isArray(questions) || !questions.length) return false;
    var plan = [], lastKey = null;
    questions.forEach(function (q) {
      if (q.section !== lastKey) { plan.push({ key: q.section || "vocab", count: 1, seconds: 0 }); lastKey = q.section; }
      else plan[plan.length - 1].count++;
    });
    var scaleMax = meta.scaleMax || 300;
    var exam = {
      level: meta.level || Number(questions[0].level) || 1,
      mode: meta.mode || "review", sizeKey: meta.mode || "review", spec: null,
      questions: questions, total: questions.length,
      seconds: meta.seconds || Math.max(300, questions.length * 60),
      sectionPlan: plan, scaleMax: scaleMax,
      passMark: meta.passMark != null ? meta.passMark : Math.round(scaleMax * 0.6),
      simulated: false, writingSub: false, passagesUsed: [],
      generatedAt: Date.now(),
      custom: true, boardOk: !!meta.board, customTitle: meta.title || ""
    };
    state.testId = null; state.seed = null;
    beginWithExam(exam);
    return true;
  }
  /* ============================ HẾT KHỐI DEEP-2 ============================ */

  /* ---------------- Điểm cộng đồng (kho mới ttc-api) ----------------
     Phase 3c (2026-11-30): nộp điểm chuyển từ RPC Supabase
     ttc_exam_score_submit sang gateway ttc-api (bảng exam_scores,
     op insert; user_id do server ép theo JWT, client không gửi).
     Map trường: p_hsk_level->level, p_test_id->paper_id,
     p_total_score->score, p_scale_max->max_score,
     p_passed->passed (1/0). Các trường D1 chưa có cột riêng (mode,
     seed, sections, pass_mark, correct, total_q, seconds_used)
     được gói vào cột detail (JSON) — không mất dữ liệu nào.
     Mọi lỗi đều nuốt lặng lẽ: điểm cá nhân trong localStorage luôn
     là nguồn chính, nộp bài không bao giờ bị chặn bởi đường này.
     BẢNG CỘNG ĐỒNG — Phase 4a (2026-11-30): Worker đã có endpoint
     gộp công khai riêng POST /api/db/exam/board (không cần JWT, chỉ
     trả nickname + điểm cao nhất/lượt thi/tỉ lệ đạt/hạng của từng
     học viên — thay đúng vai RPC SECURITY DEFINER cũ). fetchExam-
     BoardPage gọi endpoint đó qua ttcApi.examBoard và map về đúng
     shape cũ. Nếu endpoint chưa được triển khai (404) hoặc ttc-api.js
     chưa có examBoard, hàm degrade êm bằng đúng thông điệp cũ
     "Chưa kết nối được máy chủ." — không bịa dữ liệu, không đổi chữ
     hiển thị nào. */
  var CB_PAGE = 20;
  var CB_MODES = ["full", "reduced", "catalog", "mini", "standard"];
  function examApiClient() {
    var api = null;
    try {
      api = window.ttcApi || null;
    } catch (e) {
      api = null;
    }
    return (api && typeof api.query === "function") ? api : null;
  }
  function examAuthUser() {
    try {
      var u = window.currentUser || (window.otter2Account && window.otter2Account.user) || null;
      return (u && u.id) ? u : null;
    } catch (e) { return null; }
  }
  function submitScoreToServer(payload) {
    try {
      if (!examAuthUser()) return; /* chưa đăng nhập -> bỏ qua */
      if (CB_MODES.indexOf(payload && payload.p_mode) < 0) return;
      var api = examApiClient();
      if (!api) return;
      var row = {
        level: Number(payload.p_hsk_level) || 0,
        paper_id: payload.p_test_id != null ? String(payload.p_test_id) : null,
        score: Number(payload.p_total_score) || 0,
        max_score: Number(payload.p_scale_max) || 300,
        passed: payload.p_passed ? 1 : 0,
        detail: JSON.stringify({
          mode: payload.p_mode,
          seed: payload.p_seed != null ? payload.p_seed : null,
          sections: payload.p_sections || null,
          pass_mark: payload.p_pass_mark != null ? payload.p_pass_mark : null,
          correct: payload.p_correct != null ? payload.p_correct : null,
          total_q: payload.p_total_q != null ? payload.p_total_q : null,
          seconds_used: payload.p_seconds_used != null ? payload.p_seconds_used : null
        })
      };
      Promise.resolve(api.query({ table: "exam_scores", op: "insert", rows: [row] })).then(
        function () {}, function () {}
      );
    } catch (e) {}
  }
  function fetchExamBoardPage(level, offset) {
    var hsk = Number(level);
    var off = Math.max(0, Number(offset) || 0);
    if (!(hsk >= 1 && hsk <= 9)) {
      return Promise.resolve({ ok: false, message: "Cấp HSK không hợp lệ.", rows: [], hasMore: false });
    }
    var api = examApiClient();
    if (!api || typeof api.examBoard !== "function") {
      return Promise.resolve({ ok: false, message: "Chưa kết nối được máy chủ.", rows: [], hasMore: false });
    }
    return Promise.resolve(api.examBoard(hsk, CB_PAGE, off)).then(function (data) {
      if (!data || data.ok === false) {
        return { ok: false, message: (data && data.message) ? String(data.message) : "Không lấy được dữ liệu cộng đồng.", rows: [], hasMore: false };
      }
      var rows = (Array.isArray(data.rows) ? data.rows : []).map(function (r) {
        r = r || {};
        return {
          nickname: r.nickname != null ? String(r.nickname) : null,
          bestScore: Number(r.best_score) || 0,
          scaleMax: Number(r.scale_max) || 300,
          attempts: Number(r.attempts) || 0,
          passRate: r.pass_rate == null ? null : Number(r.pass_rate),
          rank: Number(r.rank) || null
        };
      });
      return { ok: true, rows: rows, hasMore: !!data.has_more };
    }, function (e) {
      /* Endpoint chưa được triển khai phía Worker (404): quay về đúng
         thông điệp cũ như khi chưa có máy chủ bảng cộng đồng. Lỗi HTTP
         khác: ưu tiên thông điệp phía server, thiếu thì dùng thông
         điệp cũ của nhánh lỗi RPC. Lỗi mạng (status 0): thông điệp cũ. */
      if (e && e.status === 404) {
        return { ok: false, message: "Chưa kết nối được máy chủ.", rows: [], hasMore: false };
      }
      if (e && e.status) {
        return { ok: false, message: e.serverMessage ? String(e.serverMessage) : "Lỗi tải bảng cộng đồng.", rows: [], hasMore: false };
      }
      return { ok: false, message: "Lỗi mạng khi tải bảng cộng đồng.", rows: [], hasMore: false };
    });
  }
  var cb = { level: 1, touched: false, rows: [], hasMore: false, loading: false, loaded: false, error: "" };
  var cbSeq = 0;
  function loadCommunity(reset) {
    if (cb.loading && !reset) return;
    if (reset) { cb.rows = []; cb.hasMore = false; cb.loaded = false; cb.error = ""; }
    var seq = ++cbSeq;
    var lvl = cb.level;
    cb.loading = true;
    renderCommunityBody();
    fetchExamBoardPage(lvl, cb.rows.length).then(function (res) {
      if (seq !== cbSeq) return; /* đã đổi cấp / mở lại bảng — bỏ phản hồi cũ */
      cb.loading = false;
      if (res.ok) {
        cb.rows = cb.rows.concat(res.rows);
        cb.hasMore = res.hasMore;
        cb.loaded = true;
        cb.error = "";
      } else if (!cb.rows.length) {
        cb.error = res.message || "Không tải được bảng cộng đồng.";
      }
      renderCommunityBody();
    });
  }
  function renderCommunityBody() {
    var el = document.getElementById("ttcCbBody");
    if (!el) return;
    var chipsBox = document.getElementById("ttcCbChips");
    if (chipsBox) {
      chipsBox.querySelectorAll("[data-cb-level]").forEach(function (c) {
        c.classList.toggle("on", Number(c.getAttribute("data-cb-level")) === cb.level);
      });
    }
    if (cb.loading && !cb.rows.length) {
      el.innerHTML = '<div class="ttc-exam-note">⏳ Đang tải bảng cộng đồng…</div>';
      return;
    }
    if (cb.error && !cb.rows.length) {
      el.innerHTML = '<div class="ttc-exam-note">⚠️ ' + esc(cb.error) + ' <button type="button" class="ttc-sb-view" id="ttcCbRetry">Thử lại</button></div>';
      var rt = document.getElementById("ttcCbRetry");
      if (rt) rt.addEventListener("click", function () { loadCommunity(true); });
      return;
    }
    if (cb.loaded && !cb.rows.length) {
      el.innerHTML = '<div class="ttc-exam-note">Chưa có điểm cộng đồng cho cấp HSK ' + cb.level + " — hãy là người đầu tiên! 🎉" +
        '<br><span style="color:#64748b;font-size:13px">Đăng nhập rồi làm một bài thi ở cấp này, điểm của bạn sẽ xuất hiện tại đây.</span></div>';
      return;
    }
    if (!cb.rows.length) {
      el.innerHTML = '<div class="ttc-exam-note">⏳ Đang tải bảng cộng đồng…</div>';
      return;
    }
    var head = '<div class="ttc-cb-row head"><span class="ctr">Hạng</span><span>Học viên</span>' +
      '<span class="ctr">Điểm cao nhất</span><span class="ctr">Lượt thi</span><span class="ctr">Tỉ lệ đạt</span></div>';
    var rowsHtml = cb.rows.map(function (r, i) {
      var rank = (typeof r.rank === "number" && r.rank > 0) ? r.rank : (i + 1);
      var medal = rank === 1 ? "🥇 " : rank === 2 ? "🥈 " : rank === 3 ? "🥉 " : "";
      return '<div class="ttc-cb-row' + (rank <= 3 ? " top" + rank : "") + '">' +
        '<span class="ctr"><b>' + medal + rank + "</b></span>" +
        "<span>" + esc(r.nickname || "Học viên") + "</span>" +
        '<span class="ctr"><b>' + esc(r.bestScore) + "/" + esc(r.scaleMax) + "</b></span>" +
        '<span class="ctr">' + esc(r.attempts) + "</span>" +
        '<span class="ctr">' + (r.passRate == null ? "—" : esc(r.passRate) + "%") + "</span></div>";
    }).join("");
    var guestNote = examAuthUser() ? "" :
      '<p style="color:#94a3b8;font-size:12.5px;margin-top:8px">Bạn đang xem như khách — ai cũng xem được bảng này. Đăng nhập và làm bài thi để điểm của bạn cũng được xếp hạng tại đây.</p>';
    var more = cb.hasMore
      ? '<button type="button" class="ttc-cb-more" id="ttcCbMore">' + (cb.loading ? "⏳ Đang tải…" : "⬇️ Tải thêm") + "</button>"
      : "";
    el.innerHTML = '<div class="ttc-cb-table">' + head + rowsHtml + "</div>" + more + guestNote;
    var m = document.getElementById("ttcCbMore");
    if (m) m.addEventListener("click", function () { loadCommunity(false); });
  }
  function communitySectionHtml() {
    var chips = "";
    for (var lv = 1; lv <= 9; lv++) {
      chips += '<button type="button" class="ttc-cb-chip' + (lv === cb.level ? " on" : "") +
        '" data-cb-level="' + lv + '">HSK ' + lv + "</button>";
    }
    return '<div class="ttc-cb-wrap">' +
      '<div style="font-size:17px;font-weight:900;color:#172033">🏆 Cộng đồng</div>' +
      '<p style="color:#475569;font-size:13.5px;line-height:1.55;margin:4px 0 0">Điểm của <b>mọi học viên</b> trên thichtiengtrung.io.vn theo từng cấp: điểm cao nhất, số lượt thi và tỉ lệ đạt của mỗi người. Điểm của bạn được gửi lên tự động sau mỗi bài thi khi bạn đã đăng nhập.</p>' +
      '<div class="ttc-cb-chips" id="ttcCbChips">' + chips + "</div>" +
      '<div id="ttcCbBody"></div>' +
      "</div>";
  }

  /* ---------------- Bảng Điểm Thi (Phần 2) ----------------
     Điểm mở: nút điều hướng #otter2AchNavBtn (hàng nút điều hướng)
     được đổi nhãn thành "Bảng Điểm Thi" và mở bảng này. Nút 🏆 ở
     trang chủ (#otter2DashAchBtn) vẫn mở Bảng thành tích theo số
     từ: handler gốc của nó gọi .click() lên nút nav (sự kiện KHÔNG
     trusted) — ta để các click không-trusted đi qua nguyên vẹn về
     handler gốc, chỉ chặn click thật của người dùng trên nút nav. */
  var sb = { overlay: null, content: null };
  function buildScoreBoard() {
    if (sb.overlay) return sb.overlay;
    ensureStyle();
    var ov = document.createElement("div");
    ov.id = "ttcScoreBoardOverlay";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-label", "Bảng Điểm Thi");
    ov.innerHTML =
      '<div class="ttc-hub-card ttc-exam-card">' +
        '<div class="ttc-hub-head"><div class="ttc-hub-title">📝 Bảng Điểm Thi</div>' +
        '<button type="button" class="ttc-hub-close" id="ttcScoreBoardClose" aria-label="Đóng">×</button></div>' +
        '<div id="ttcScoreBoardContent"></div>' +
      '</div>';
    document.body.appendChild(ov);
    sb.overlay = ov;
    sb.content = ov.querySelector("#ttcScoreBoardContent");
    ov.querySelector("#ttcScoreBoardClose").addEventListener("click", closeScoreBoard);
    ov.addEventListener("click", function (e) { if (e.target === ov) closeScoreBoard(); });
    return ov;
  }
  function openScoreBoard() {
    if (state.overlay && state.overlay.classList.contains("open")) closeExam();
    buildScoreBoard();
    sb.overlay.classList.add("open");
    document.body.classList.add("ttc-hub-lock-scroll");
    renderScoreBoardList();
  }
  function closeScoreBoard() {
    stopSpeak();
    if (sb.overlay) sb.overlay.classList.remove("open");
    if (!state.overlay || !state.overlay.classList.contains("open")) {
      document.body.classList.remove("ttc-hub-lock-scroll");
    }
  }
  function sbStats(hist) {
    var v2 = hist.filter(function (h) { return h && typeof h.totalScore === "number"; });
    var passCount = v2.filter(function (h) { return h.passed; }).length;
    var bestByLevel = {};
    v2.forEach(function (h) {
      var k = "HSK" + h.level;
      if (!bestByLevel[k] || h.totalScore > bestByLevel[k].score) {
        bestByLevel[k] = { score: h.totalScore, scale: h.scaleMax };
      }
    });
    var secSum = {}, secCnt = {};
    v2.forEach(function (h) {
      if (!h.sections) return;
      Object.keys(h.sections).forEach(function (k) {
        var s = h.sections[k];
        if (s && typeof s.score === "number") {
          secSum[k] = (secSum[k] || 0) + s.score;
          secCnt[k] = (secCnt[k] || 0) + 1;
        }
      });
    });
    var weakest = null, weakestAvg = Infinity;
    Object.keys(secSum).forEach(function (k) {
      var avg = secSum[k] / secCnt[k];
      if (avg < weakestAvg) { weakestAvg = avg; weakest = k; }
    });
    return {
      attempts: hist.length,
      scored: v2.length,
      passRate: v2.length ? Math.round(100 * passCount / v2.length) : null,
      bestByLevel: bestByLevel,
      weakest: weakest,
      weakestAvg: weakest ? Math.round(weakestAvg) : null
    };
  }
  function sbSectionCell(h, key) {
    if (h && h.sections && h.sections[key] && typeof h.sections[key].score === "number") {
      return String(h.sections[key].score);
    }
    return "—";
  }
  function renderScoreBoardList() {
    var hist = loadHistory();
    if (!cb.touched) {
      var lv0 = hist.length ? Number(hist[0] && hist[0].level) : 1;
      cb.level = (lv0 >= 1 && lv0 <= 9) ? lv0 : 1;
    }
    var reviews = {};
    loadReviews().forEach(function (r) { reviews[r.id] = r; });
    var st = sbStats(hist);
    var bestChips = Object.keys(st.bestByLevel).sort().map(function (k) {
      return k + ": " + st.bestByLevel[k].score + "/" + st.bestByLevel[k].scale;
    }).join(" · ");
    var statsHtml =
      '<div class="ttc-sb-stats">' +
        '<div class="ttc-sb-stat"><b>' + st.attempts + '</b><span>Số lượt thi (trên thiết bị này)</span></div>' +
        '<div class="ttc-sb-stat"><b>' + (st.passRate == null ? "—" : st.passRate + "%") + '</b><span>Tỉ lệ đạt (các bài có điểm quy đổi)</span></div>' +
        '<div class="ttc-sb-stat"><b style="font-size:15.5px;line-height:1.45">' + (bestChips ? esc(bestChips) : "—") + '</b><span>Điểm cao nhất từng cấp</span></div>' +
        '<div class="ttc-sb-stat"><b>' + (st.weakest ? esc(sectionName(st.weakest).replace(/^\S+ /, "")) + " · " + st.weakestAvg + "/100" : "—") + '</b><span>Phần yếu nhất (điểm phần trung bình thấp nhất)</span></div>' +
      "</div>";
    var head = '<div class="ttc-sb-row head"><span>Ngày thi</span><span class="ctr">Cấp</span><span>Chế độ / Đề</span>' +
      '<span class="ctr">Nghe</span><span class="ctr">Từ vựng</span><span class="ctr">Đọc</span><span class="ctr">Viết</span>' +
      '<span class="ctr">Tổng</span><span class="ctr">Kết quả</span><span class="ctr">Bài làm</span></div>';
    var rows = hist.map(function (h) {
      var isV2 = typeof h.totalScore === "number";
      var modeTxt = isV2 ? (h.modeLabel || "") : (h.sizeLabel || "");
      if (h.testId) modeTxt += " · " + h.testId;
      var totalTxt = isV2 ? (h.totalScore + "/" + h.scaleMax) : (h.pct != null ? h.pct + "%" : "—");
      var badge = isV2
        ? '<span class="ttc-sb-badge ' + (h.passed ? "ok" : "bad") + '">' + (h.passed ? "ĐẠT" : "Chưa đạt") + "</span>"
        : '<span class="ttc-sb-badge na">—</span>';
      var canReview = !!(h.reviewId && reviews[h.reviewId]);
      var viewBtn = canReview
        ? '<button type="button" class="ttc-sb-view" data-sb-review="' + esc(h.reviewId) + '">Xem lại</button>'
        : '<span style="color:#94a3b8" title="Bài cũ chỉ lưu điểm tổng, không lưu chi tiết câu hỏi">—</span>';
      return '<div class="ttc-sb-row"><span>' + esc(fmtDate(h.ts)) + "</span>" +
        '<span class="ctr"><b>HSK ' + esc(h.level) + "</b></span>" +
        "<span>" + esc(modeTxt) + "</span>" +
        '<span class="ctr">' + sbSectionCell(h, "listen") + "</span>" +
        '<span class="ctr">' + sbSectionCell(h, "vocab") + "</span>" +
        '<span class="ctr">' + sbSectionCell(h, "reading") + "</span>" +
        '<span class="ctr">' + sbSectionCell(h, "writing") + "</span>" +
        '<span class="ctr"><b>' + esc(totalTxt) + "</b></span>" +
        '<span class="ctr">' + badge + "</span>" +
        '<span class="ctr">' + viewBtn + "</span></div>";
    }).join("");
    sb.content.innerHTML =
      '<p style="color:#475569;font-size:14px;line-height:1.55;margin:2px 0 0">Điểm đầy đủ các bài luyện thi của <b>bạn</b> trên thiết bị này, chấm theo thang điểm đề thật (từng phần quy về 100). Khác với <b>Bảng thành tích</b> xếp hạng theo số từ đã học — mở bằng nút 🏆 ở trang chủ.</p>' +
      statsHtml +
      (hist.length
        ? '<div class="ttc-sb-table">' + head + rows + "</div>" +
          '<p style="color:#94a3b8;font-size:12.5px;margin-top:10px">Các bài làm trước bản nâng cấp này chỉ lưu điểm tổng (%) nên một số ô hiện "—".</p>'
        : '<div class="ttc-exam-note" style="margin-top:12px">Bạn chưa làm bài luyện thi nào. Hãy vào khu Luyện thi và làm đề đầu tiên — điểm sẽ hiện ở đây.</div>' +
          '<div class="ttc-exam-nav" style="justify-content:center"><button type="button" class="ttc-exam-btn primary" id="ttcSbGoExam">🏆 Vào Luyện thi</button></div>') +
      communitySectionHtml();
    sb.content.querySelectorAll("[data-sb-review]").forEach(function (b) {
      b.addEventListener("click", function () { renderScoreBoardReview(b.getAttribute("data-sb-review")); });
    });
    var go = document.getElementById("ttcSbGoExam");
    if (go) go.addEventListener("click", function () { closeScoreBoard(); openExam(); });
    sb.content.querySelectorAll("[data-cb-level]").forEach(function (c) {
      c.addEventListener("click", function () {
        var lv = Number(c.getAttribute("data-cb-level"));
        if (!(lv >= 1 && lv <= 9)) return;
        cb.touched = true;
        if (lv === cb.level && cb.loaded) { renderCommunityBody(); return; }
        cb.level = lv;
        loadCommunity(true);
      });
    });
    loadCommunity(true);
  }
  function renderScoreBoardReview(reviewId) {
    var rec = null;
    loadReviews().forEach(function (r) { if (r.id === reviewId) rec = r; });
    if (!rec) { renderScoreBoardList(); return; }
    var examLike = {
      level: rec.level, mode: rec.mode, total: rec.total || rec.questions.length,
      questions: rec.questions
    };
    renderReviewInto(sb.content, examLike, rec.answers, {
      backLabel: "← Về Bảng Điểm Thi",
      onBack: renderScoreBoardList
    });
  }

  /* --- Đổi nhãn + chặn click nút điều hướng --- */
  var dashForwardUntil = 0;
  function relabelNavBtn() {
    var b = document.getElementById("otter2AchNavBtn");
    if (!b || b.__sbRelabeled) return !!b;
    b.__sbRelabeled = true;
    var ico = b.querySelector(".otter2-pill-ico");
    if (ico) ico.textContent = "📝";
    var txt = b.querySelector(".otter2-pill-txt");
    if (txt) txt.textContent = "Bảng Điểm Thi";
    b.title = "Bảng Điểm Thi — điểm các bài luyện thi của bạn";
    b.setAttribute("aria-label", "Bảng Điểm Thi");
    return true;
  }
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    if (t.closest("#otter2DashAchBtn")) {
      /* Nút 🏆 trang chủ: để handler gốc chạy (nó sẽ .click() nút nav
         bằng sự kiện không-trusted -> mở Bảng thành tích số từ). */
      dashForwardUntil = Date.now() + 1500;
      return;
    }
    var navBtn = t.closest("#otter2AchNavBtn");
    if (!navBtn) return;
    if (!ev.isTrusted || Date.now() <= dashForwardUntil) {
      dashForwardUntil = 0;
      return; /* click chuyển tiếp (từ nút 🏆 hoặc rái cá) -> giữ hành vi gốc */
    }
    ev.preventDefault();
    ev.stopPropagation();
    openScoreBoard();
  }, true);

  /* ---------------- Panel Luyện thi ở CỘT GIỮA dashboard ----------------
     Lệnh của chủ web 2026-11-17 (2 đợt): (1) CHUYỂN điểm mở khu thi
     khỏi danh sách tính năng cột trái (thẻ .otter2-feature-row do v1
     tiêm) lên cột giữa; (2) HOÁN ĐỔI vị trí — panel thành THẺ RIÊNG
     (.otter2-dash-card) đứng NGAY TRƯỚC thẻ "Trình độ & kỹ năng"
     trong .otter2-dash-main, làm hero gradient sặc sỡ vì đây là
     kênh hút học viên từ Facebook. (3) Đợt 3 — sửa khoảng trống:
     chủ web xem live thấy thẻ kỹ năng bị đẩy xuống quá sâu vì hàng 1
     của lưới .otter2-dash-main dùng chung với thẻ khóa học cột trái
     rất cao. Nay injectPanel bọc panel + thẻ kỹ năng vào MỘT item
     lưới .ttc-exam-midstack (flex cột, gap 18px = gap chuẩn của
     dash-main) đặt ở cột 2/hàng 1; thẻ Bài học về hàng 2 như luật
     gốc của trang; mobile stack display:contents nên panel/thẻ kỹ
     năng vẫn nhận grid-area "exam"/"level" ngay trước/sau nhau.
     Dashboard chỉ còn MỘT
     điểm mở khu thi: nút #otter2FeatExam trong panel. Panel là
     .otter2-dash-card + chứa button/h3/p nên cơ chế vật cản của
     rái cá (OBSTACLE_SEL gồm .otter2-dash-card, button, h1-h6,
     p...) đã tự coi là nội dung học — bé không đứng đè lên.
     LƯU Ý: injectPanel phải tự gọi ensureStyle() — trước đây style
     chỉ nạp khi mở overlay thi/bảng điểm nên panel hiện TRẦN (chữ
     thuần, nút mặc định) ở lần tải trang đầu, đúng phàn nàn của
     chủ web khi xem live. */
  var panelLevel = 0;
  function currentStudyLevel() {
    var chip = document.querySelector(".otter2-dash-chip.is-cur");
    var n = chip ? Number(chip.getAttribute("data-dash-hsk")) : 0;
    if (!(n >= 1 && n <= 9)) {
      var lvEl = document.getElementById("otter2DashCourseLevel");
      n = lvEl ? Number(String(lvEl.textContent).replace(/\D/g, "")) : 0;
    }
    return n >= 1 && n <= 9 ? n : 1;
  }
  function refreshPanel() {
    var line = document.getElementById("otter2ExamPanelLast");
    if (!line) return;
    var hist = loadHistory();
    var h = hist && hist[0];
    if (!h) { line.hidden = true; line.textContent = ""; return; }
    var txt = "Lần gần nhất: HSK " + h.level + " · ";
    if (typeof h.totalScore === "number" && h.scaleMax) {
      txt += h.totalScore + "/" + h.scaleMax + " · " + (h.passed ? "ĐẠT ✓" : "Chưa đạt");
    } else {
      txt += h.pct + "% đúng";
    }
    if (h.testId) txt += " · " + h.testId;
    txt += " · " + fmtDate(h.ts);
    line.textContent = txt;
    line.hidden = false;
  }
  function injectPanel() {
    if (document.getElementById("otter2ExamPanel")) return true;
    ensureStyle();
    /* Gỡ launcher cũ ở cột trái nếu còn sót (đây là lệnh CHUYỂN). */
    var legacy = document.querySelectorAll(".otter2-feature-row #otter2FeatExam");
    Array.prototype.forEach.call(legacy, function (el) { el.remove(); });
    var section = document.querySelector('.otter2-dash-card[aria-labelledby="otter2DashLevelTitle"]');
    if (!section) {
      var grid = document.querySelector(".otter2-dash-skillgrid");
      if (grid) section = grid.closest("section") || grid.parentElement;
    }
    if (!section || !section.parentNode) return false;
    if (!panelLevel) panelLevel = currentStudyLevel();
    var chips = "";
    for (var n = 1; n <= 9; n++) {
      chips += '<button type="button" class="ttc-exam-panel-chip' + (n === panelLevel ? " is-cur" : "") +
        '" data-panel-level="' + n + '" aria-pressed="' + (n === panelLevel ? "true" : "false") + '">HSK ' + n + "</button>";
    }
    var panel = document.createElement("section");
    panel.className = "otter2-dash-card ttc-exam-panel";
    panel.id = "otter2ExamPanel";
    panel.setAttribute("aria-label", "Luyện thi HSK");
    panel.innerHTML =
      '<div class="ttc-exam-panel-in">' +
      '<div class="ttc-exam-panel-head"><span class="ttc-exam-panel-trophy" aria-hidden="true">🏆</span>' +
      '<h3 class="ttc-exam-panel-title">Luyện thi HSK</h3>' +
      '<span class="ttc-exam-panel-free">MIỄN PHÍ</span></div>' +
      '<p class="ttc-exam-panel-desc">40 đề mỗi cấp · sát cấu trúc đề thật · chấm điểm thang 200/300 · xem lại từng câu</p>' +
      '<div class="ttc-exam-panel-chips" role="group" aria-label="Chọn nhanh cấp thi">' + chips + "</div>" +
      '<p class="ttc-exam-panel-last" id="otter2ExamPanelLast" hidden></p>' +
      '<button type="button" class="ttc-exam-panel-btn" id="otter2FeatExam"><span class="ttc-exam-panel-btn-txt">Vào luyện thi →</span></button>' +
      "</div>";
    /* Đợt 3: bọc panel + thẻ kỹ năng vào MỘT item lưới .ttc-exam-midstack
       (flex cột, gap 18px). Khi còn là 2 item lưới riêng, hàng 1 của
       .otter2-dash-main bị thẻ khóa học cột trái (rất cao) kéo giãn nên
       thẻ kỹ năng ở hàng 2 bắt đầu từ đáy cột trái → khoảng trống lớn
       dưới panel. Nay khoảng cách panel→kỹ năng chỉ còn là gap của
       stack, không phụ thuộc chiều cao cột trái/phải nữa. appendChild
       DỜI nguyên node thẻ kỹ năng (giữ nguyên listener/nội dung). */
    var stack = document.createElement("div");
    stack.className = "ttc-exam-midstack";
    section.parentNode.insertBefore(stack, section);
    stack.appendChild(panel);
    stack.appendChild(section);
    Array.prototype.forEach.call(panel.querySelectorAll("[data-panel-level]"), function (chip) {
      chip.addEventListener("click", function () {
        panelLevel = Number(chip.getAttribute("data-panel-level"));
        state.level = panelLevel;
        Array.prototype.forEach.call(panel.querySelectorAll("[data-panel-level]"), function (c) {
          var on = Number(c.getAttribute("data-panel-level")) === panelLevel;
          c.classList.toggle("is-cur", on);
          c.setAttribute("aria-pressed", on ? "true" : "false");
        });
      });
    });
    panel.querySelector("#otter2FeatExam").addEventListener("click", function (e) {
      e.preventDefault();
      state.level = panelLevel || currentStudyLevel();
      openExam();
    });
    refreshPanel();
    return true;
  }
  function init() {
    relabelNavBtn();
    if (injectPanel()) return;
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      relabelNavBtn();
      if (injectPanel() || tries > 20) clearInterval(iv);
    }, 300);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  /* Phơi ra cho kiểm thử tự động + gỡ lỗi; vô hại khi chạy thật. */
  window.otter2OpenExam = openExam;
  window.otter2OpenScoreBoard = openScoreBoard;
  window.__ttcExam = {
    generate: generateExam,
    validate: validateExam,
    computeScore: computeScore,
    isCorrect: isCorrectAnswer,
    blueprint: blueprintFor,
    reducedCounts: reducedCounts,
    quotaCounts: quotaCounts,
    targetWordsOf: questionTargetWords,
    formatPassage: formatPassageForExam,
    catalog: {
      perLevel: CATALOG_PER_LEVEL,
      seed: catalogSeed,
      buildUpTo: buildCatalogUpTo,
      testIdOf: testIdOf,
      overlapOf: overlapOf,
      cache: function () { return catalogCache; },
      reset: function () { catalogCache = {}; }
    },
    pools: function (level) {
      return { words: wordsOfLevel(level).length, withExample: exampleWordsOfLevel(level).length, passages: passagesOfLevel(level).length };
    },
    state: function () { return state; },
    open: openExam,
    close: closeExam,
    openScoreBoard: openScoreBoard,
    closeScoreBoard: closeScoreBoard,
    submitScoreToServer: submitScoreToServer,
    fetchExamBoardPage: fetchExamBoardPage,
    loadCommunity: loadCommunity,
    communityState: function () { return cb; },
    renderQuestion: renderQuestion,
    beginCustom: beginCustom,
    draft: { load: loadDraft, clear: clearDraft, resume: deepResumeDraft, persist: persistDraft },
    expireNow: function () {
      if (state.view !== "exam") return;
      if (isFullMode()) { state.sectionRemaining = 0; advanceSection(true); }
      else { state.remaining = 0; submitExam(true); }
    },
    finishSectionNow: function () { if (state.view === "exam") advanceSection(true); }
  };
})();
