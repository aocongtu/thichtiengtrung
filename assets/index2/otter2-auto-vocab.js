/* otter2-auto-vocab — extracted from index1 */
(function(){
if(window.__OTTER2_AUTO_VOCAB__) return; window.__OTTER2_AUTO_VOCAB__=true;
let chineseVoice = null;

/* Bộ đếm thế hệ cho say() — chống đọc chồng khi gọi say() liên tiếp.
   BẮT BUỘC khai báo ở đây: trước đây biến này không được khai báo ở đâu
   khiến ++__ttcSayGen trong say() ném ReferenceError và window.say chết im lặng. */
var __ttcSayGen = 0;

let selectedVoiceName = localStorage.getItem("ttsVoiceName") || "";

let selectedRate = parseFloat(localStorage.getItem("ttsRate") || "0.65");

/* Tốc độ đọc HIỆN TẠI: luôn đọc thẳng từ localStorage ở thời điểm đọc.
   BẢN CHẤT LỖI (phát hiện 2026-11-30, vòng sửa 7): selectedRate ở trên chỉ
   nạp MỘT LẦN khi tải trang, còn bảng Giọng đọc ghi window.selectedRate —
   một biến hoàn toàn khác với biến let trong IIFE này — nên đổi tốc độ
   trong bảng không hề có tác dụng cho tới khi tải lại trang. Mọi đường đọc
   từ nay đi qua hàm này để tốc độ chọn lúc nào ăn ngay lúc đó. */
function ttcCurrentRate(){
  var r = parseFloat(localStorage.getItem("ttsRate") || "");
  if (!Number.isFinite(r) || r <= 0) r = (typeof selectedRate === "number" && selectedRate > 0) ? selectedRate : 0.65;
  if (r < 0.1) r = 0.1;
  if (r > 3) r = 3;
  return r;
}

function getChineseVoices(){

  if(!("speechSynthesis" in window)) return [];

  const voices =
    speechSynthesis.getVoices();

  return voices.filter(function(voice){

    const lang =
      (voice.lang || "").toLowerCase().replace(/_/g, "-");
    const name =
      (voice.name || "").toLowerCase();

    if (
      lang.indexOf("zh-tw") === 0 ||
      lang.indexOf("zh-hk") === 0 ||
      lang.indexOf("zh-mo") === 0 ||
      /taiwan|hong kong|cantonese|粵|粤|台灣|台湾/.test(name)
    ) {
      return false;
    }

    if (
      lang === "zh" ||
      lang.indexOf("zh-cn") === 0 ||
      lang.indexOf("zh-hans") === 0 ||
      lang.indexOf("cmn") === 0
    ) {
      return true;
    }

    if (lang.indexOf("zh") === 0) {
      return true;
    }

    return /chinese\s*\(?\s*simplified|mandarin|普通话|中文\(简体|microsoft\s+(huihui|yaoyao|kangkang|xiaoxiao|xiaoyi)/.test(name);

  });

}

/* FIX6 (JOB-017): hạng giọng zh cho đường DỰ PHÒNG — cùng luật với
   zhTier() của bộ chọn giọng (otter2-voice-picker.js): giọng Microsoft
   có tên (Xiaoxiao/Huihui/Yaoyao/Kangkang/Xiaoyi/Yunyang/Yunye/Yunxia)
   hạng 1, mọi giọng NỘI BỘ (localService) hạng 2, giọng MẠNG Google
   ("Google 普通话", localService=false — nhỏ + trễ trên Chrome
   desktop) hạng 3, còn lại hạng 4, zh lạ hạng 5. getChineseVoices()
   đã lọc sẵn zh-tw/zh-hk/zh-mo nên không cần hạng vùng đó ở đây. */
function zhFallbackTier(voice){

  const lang =
    (voice.lang || "").toLowerCase().replace(/_/g, "-");
  const name =
    (voice.name || "").toLowerCase();

  if (
    lang.indexOf("zh-cn") === 0 ||
    lang === "zh" ||
    lang.indexOf("zh-hans") === 0 ||
    lang.indexOf("cmn") === 0 ||
    /mandarin|simplified|普通话|简体/.test(name)
  ) {
    if (/xiaoxiao|huihui|yaoyao|kangkang|xiaoyi|yunyang|yunye|yunxia/.test(name)) return 1;
    if (voice.localService === true) return 2;
    if (name.indexOf("google") !== -1) return 3;
    return 4;
  }

  return 5;

}

function loadChineseVoice(){

  if(!("speechSynthesis" in window)){

    chineseVoice = null;
    window.chineseVoice = null;
    return;
  }

  try{
    var storedVoice = localStorage.getItem("ttsVoiceName") || "";
    if(storedVoice) selectedVoiceName = storedVoice;
  }catch(error){}

  const voices =
    getChineseVoices();


  /* Giọng người dùng đã chọn (bỏ qua khóa mạng ttcnet: — dùng giọng hệ thống) */

  if(selectedVoiceName && String(selectedVoiceName).indexOf("ttcnet:") !== 0){

    const savedVoice =
      voices.find(function(voice){

        return voice.name === selectedVoiceName;

      });

    if(savedVoice){

      chineseVoice =
        savedVoice;
      window.chineseVoice = chineseVoice;
      return;

    }

  }


  /* FIX6 (JOB-017): chọn theo HẠNG (zhFallbackTier) thay cho luật cũ
     "giọng nữ khớp tên trước, rồi voices[0]" — luật cũ dễ rơi trúng
     "Google 普通话" (giọng mạng, nhỏ) khi nó đứng đầu danh sách.
     Sắp xếp ổn định: trong cùng hạng giữ nguyên thứ tự hệ thống,
     đúng cách bestVoice() của voice-picker lấy giọng hạng thấp nhất.
     Lựa chọn THỦ CÔNG của người học (ttsVoiceName do panel ghi) đã
     được tôn trọng ở nhánh lưu sẵn phía trên, không đổi ở đây. */

  const tieredVoices =
    voices.slice().sort(function(a, b){

      return zhFallbackTier(a) - zhFallbackTier(b);

    });


  chineseVoice =
    tieredVoices[0] ||
    null;

  window.chineseVoice = chineseVoice;

  /* Lưu lựa chọn mặc định (không ghi đè khóa ttcnet) */

  if(chineseVoice && String(selectedVoiceName).indexOf("ttcnet:") !== 0){

    selectedVoiceName =
      chineseVoice.name;

    try{
      localStorage.setItem(
        "ttsVoiceName",
        selectedVoiceName
      );
    }catch(e){}

  }

}

function say(text){

  if(!("speechSynthesis" in window)){

    alert(
      "Trình duyệt của anh không hỗ trợ đọc tiếng Trung."
    );

    return;
  }


  if(!text) return;


  const gen = ++__ttcSayGen;

  try{ speechSynthesis.cancel(); }catch(e){}


  loadChineseVoice();

  if(!chineseVoice){
    if(!window.__otter2ZhVoiceWarned){
      window.__otter2ZhVoiceWarned = true;
      alert("Trình duyệt/máy này không có giọng Mandarin (zh-CN). Không thể đọc tiếng Trung. Không thay bằng tiếng Việt.");
    }
    return;
  }

  const utterance =
    new SpeechSynthesisUtterance(
      String(text)
    );


  /* 🇨🇳 Tiếng Trung phổ thông */

  utterance.lang =
    "zh-CN";


  /* 🎚️ Tốc độ */

  utterance.rate =
    ttcCurrentRate();


  /* 🎵 Cao độ */

  utterance.pitch =
    1;


  /* 🔊 Âm lượng: ghim tối đa (mặc định của trình duyệt vốn là 1, gán
     tường minh cho chắc — 2026-11-30) */

  utterance.volume =
    1;


  /* 🎤 Giọng đã chọn */

  utterance.voice =
    chineseVoice;


  setTimeout(function(){
    if(gen !== __ttcSayGen) return;
    try{
      speechSynthesis.speak(utterance);
    }catch(e){}
  }, 60);

}
window.say = say;
window.loadChineseVoice = loadChineseVoice;
window.getChineseVoices = getChineseVoices;
if('speechSynthesis' in window){
  try{ speechSynthesis.addEventListener('voiceschanged', function(){ loadChineseVoice(); }); }catch(e){}
  loadChineseVoice();
}

/* Minimal TTC state bag used by index1 auto-learning engine (not a fake module). */
if(typeof window.TTC!=='object' || !window.TTC){
  window.TTC={
    vocabulary:{currentHSK:1,currentList:[],currentIndex:0,currentWord:null,searchActive:false},
    search:{keyword:"",results:[]},
    audio:{playing:false,autoMode:false,interval:3}
  };
}
var TTC=window.TTC;
var words=window.words||[];
function __syncWords(){
  if(window.OTTER2_HSK_ALL_DATA&&Array.isArray(window.OTTER2_HSK_ALL_DATA.words)&&window.OTTER2_HSK_ALL_DATA.words.length){
    window.words=window.OTTER2_HSK_ALL_DATA.words;
    words=window.words;
    return;
  }
  if(Array.isArray(window.words)&&window.words.length){words=window.words;return;}
}
__syncWords();
let autoLearningIndex = 0;
let autoLearningList = null;
let autoLearningHSK = 1;
let autoLearningTimer = null;
let autoLearningRunning = false;
let autoLearningPaused = false;
let autoLearningSpeaking = false;

/* =========================================================
   🔄 AUTO LEARNING TỪ VỰNG — CHIỀU ĐỌC
   zh-vi = Hán tự → Tiếng Việt
   vi-zh = Tiếng Việt → Hán tự
   ========================================================= */
let autoLearningDirection =
  localStorage.getItem("ttc_auto_learning_direction") || "zh-vi";

/* =========================================================
   🔤 PINYIN — NÚT BẬT/TẮT TRÊN TOPBAR (panel từ vựng)
   Trước đây nút này không hề được bind: nhãn luôn ghi
   "đóng" trong khi pinyin vẫn hiện — đúng lỗi Anh Huy
   báo 2026-12-03 ("lỗi bật pin như đợt trước"). Mặc
   định MỞ, khớp cách render vẫn luôn hiện pinyin.
   ========================================================= */
/* Ghi nhớ lựa chọn của học viên: tắt pinyin để tự
   kiểm tra trí nhớ thì lần sau mở lại vẫn tắt. */
let autoLearningPinyinOn =
  localStorage.getItem("ttc_auto_learning_pinyin") !== "0";

/* =========================================================
   🇻🇳 NGHĨA TIẾNG VIỆT — NÚT BẬT/TẮT TRÊN TOPBAR
   (Anh Huy yêu cầu 2026-12-13: nút nghĩa ở phía phải,
   đối diện nút pinyin — soi gương cách nút pinyin hoạt
   động; mặc định MỞ.)
   ========================================================= */
/* Ghi nhớ lựa chọn: ẩn nghĩa để tự đoán thì lần sau
   mở lại vẫn ẩn, học viên không phải tắt lại mỗi lần. */
let autoLearningMeaningOn =
  localStorage.getItem("ttc_auto_learning_meaning") !== "0";

function syncAutoLearningMeaningToggle(){
  const btn =
    document.getElementById("autoLearningMeaningToggle");
  const meaningEl =
    document.getElementById("autoLearningMeaning");
  if(meaningEl){
    meaningEl.hidden = !autoLearningMeaningOn;
  }
  if(btn){
    btn.setAttribute(
      "aria-pressed",
      autoLearningMeaningOn ? "true" : "false"
    );
    btn.textContent =
      autoLearningMeaningOn ? "nghĩa：mở" : "nghĩa：đóng";
    if(!btn.dataset.ttcMeaningBound){
      btn.dataset.ttcMeaningBound = "1";
      btn.addEventListener("click", function(){
        autoLearningMeaningOn = !autoLearningMeaningOn;
        try{
          localStorage.setItem(
            "ttc_auto_learning_meaning",
            autoLearningMeaningOn ? "1" : "0"
          );
        }catch(e){}
        syncAutoLearningMeaningToggle();
      });
    }
  }
}

function syncAutoLearningPinyinToggle(){
  const btn =
    document.getElementById("autoLearningPinyinToggle");
  const pinyinEl =
    document.getElementById("autoLearningPinyin");
  if(pinyinEl){
    pinyinEl.hidden = !autoLearningPinyinOn;
  }
  if(btn){
    btn.setAttribute(
      "aria-pressed",
      autoLearningPinyinOn ? "true" : "false"
    );
    btn.textContent =
      autoLearningPinyinOn ? "pinyin：mở" : "pinyin：đóng";
    if(!btn.dataset.ttcPinyinBound){
      btn.dataset.ttcPinyinBound = "1";
      btn.addEventListener("click", function(){
        autoLearningPinyinOn = !autoLearningPinyinOn;
        try{
          localStorage.setItem(
            "ttc_auto_learning_pinyin",
            autoLearningPinyinOn ? "1" : "0"
          );
        }catch(e){}
        syncAutoLearningPinyinToggle();
      });
    }
  }
}

/* =========================================================
   1. LẤY DANH SÁCH HIỆN TẠI
   ========================================================= */


function getAutoLearningList(){
  __syncWords();

  if(
    Array.isArray(autoLearningList) &&
    autoLearningList.length
  ){
    return autoLearningList;
  }

  return [];
}

async function changeAutoLearningHSK(level){
  __syncWords();
  if(typeof window.otter2AssertHskAvailable==='function' && !window.otter2AssertHskAvailable(level)){
    var sel=document.getElementById('autoLearningHSK');
    if(sel) sel.value=String(autoLearningHSK||1);
    return;
  }

  const hsk = Number(level);

  if(hsk < 1 || hsk > 9){
    return;
  }


  /* =================================================
     🔒 AUTO LEARNING HSK 3–9 — Premium
     Free: HSK 1–2 (cùng chính sách lộ trình).
     ================================================= */

  if(hsk >= 3){

    const paid =
         await hasPremiumAccess();

    if(!paid){

      alert(
        "🔒 AUTO LEARNING HSK " + hsk + "\n\n" +
        "HSK 3–9 là nội dung Premium.\n\n" +
        "Vui lòng đăng ký gói Premium để tiếp tục học."
      );

      const select =
        document.getElementById(
          "autoLearningHSK"
        );

      if(select){

        select.value =
          String(autoLearningHSK);

      }

      return;
    }
  }


  /* =================================================
     📚 TẠO DANH SÁCH RIÊNG CHO AUTO — lấy đúng pack cấp
     ================================================= */

  let list = [];
  if(typeof window.otter2LoadWordsForHsk === "function"){
    list = window.otter2LoadWordsForHsk(hsk) || [];
  }
  if(!list.length){
    __syncWords();
    list = words.filter(function(word){
      return Number(word.hsk) === hsk;
    });
  }

  if(!list.length){

    alert(
      "Chưa có dữ liệu từ vựng HSK " +
      hsk
    );

    return;
  }

  window.words = list.slice();
  window.currentHSK = hsk;


  /* =================================================
     ▶️ CHUYỂN HSK AUTO
     ================================================= */

    stopAutoLearning();

  autoLearningHSK =
    hsk;

  autoLearningList =
    list;

  /*
     🛡️ WHITE HAT — KHÔI PHỤC TIẾN ĐỘ

     Không reset về câu 1 nữa.
     Đọc vị trí đã lưu riêng của HSK này.
  */

  autoLearningIndex =
    0;

  loadAutoLearningPosition();

  renderAutoLearningWord();
}

function getAutoLearningStorageKey(){

  if(TTC.vocabulary.searchActive){

    const keyword =
      TTC.search.keyword || "search";

    return "ttc_auto_search_" + keyword;

  }

  return "ttc_auto_hsk_" + autoLearningHSK;
}

function saveAutoLearningPosition(){

  try{

    localStorage.setItem(
      getAutoLearningStorageKey(),
      String(autoLearningIndex)
    );

  }catch(e){

    console.warn(
      "Auto Learning storage error:",
      e
    );

  }

}

function loadAutoLearningPosition(){

  try{

    const saved =
      localStorage.getItem(
        getAutoLearningStorageKey()
      );

    if(saved !== null){

      const index =
        parseInt(saved,10);

      if(Number.isInteger(index)){
        autoLearningIndex = index;
      }

    }

  }catch(e){

    console.warn(
      "Auto Learning load error:",
      e
    );

  }

}

function renderAutoLearningWord(){

  const list =
    getAutoLearningList();

  const wordEl =
    document.getElementById(
      "autoLearningWord"
    );

  const pinyinEl =
    document.getElementById(
      "autoLearningPinyin"
    );

  const meaningEl =
    document.getElementById(
      "autoLearningMeaning"
    );

  const statusEl =
    document.getElementById(
      "autoLearningStatus"
    );

  if(!wordEl){
    return;
  }

  if(!list.length){

    wordEl.textContent = "—";

    if(pinyinEl){
      pinyinEl.textContent = "";
    }

    if(meaningEl){
      meaningEl.textContent =
        "Chưa có từ để học";
    }

    if(statusEl){
      statusEl.textContent =
        "Chưa có dữ liệu";
    }

    return;
  }


  if(autoLearningIndex < 0){
    autoLearningIndex = 0;
  }

  if(autoLearningIndex >= list.length){

    autoLearningIndex =
      list.length - 1;

  }


  const word =
    list[autoLearningIndex];

  if(!word){
    return;
  }


  wordEl.textContent =
    word.h || word.word || "—";


  if(pinyinEl){

    pinyinEl.textContent =
      word.p ||
      word.pinyin ||
      "";

  }


  if(meaningEl){

    meaningEl.textContent =

      word.m ||

          word.v ||

          word.meaning ||

          "";

  }


  if(statusEl){

    statusEl.textContent =
      `Từ ${autoLearningIndex + 1} / ${list.length}`;

  }


  TTC.vocabulary.currentIndex =
    autoLearningIndex;

  TTC.vocabulary.currentWord =
    word;

  TTC.audio.playing =
    autoLearningSpeaking;

  saveAutoLearningPosition();

}

function clearAutoLearningTimer(){

  if(autoLearningTimer !== null){

    clearTimeout(
      autoLearningTimer
    );

    autoLearningTimer = null;

  }

}

/* =========================================================
   ⏱️ ĐỌC SỐNG KHOẢNG NGHỈ TỪ ĐIỀU KHIỂN CỦA NGƯỜI HỌC
   (#autoInterval — giá trị đã là mili-giây: 0 / 1000 / 2000 /
   3000 / 5000 / 7000. KHÔNG nhân 1000 nữa.)
   Đọc tại đúng thời điểm bắt đầu nghỉ nên đổi lựa chọn
   giữa phiên là các khoảng nghỉ tiếp theo dùng giá trị mới.
   ========================================================= */

function readAutoIntervalMs(){

  const intervalEl =
    document.getElementById(
      "autoInterval"
    );

  let delay =
    intervalEl
      ? Number(intervalEl.value)
      : 3000;

  /* value "0" = nghỉ 0ms; không dùng || vì 0 bị coi là falsy */
  if(
    !Number.isFinite(delay) ||
    delay < 0
  ){

    delay = 3000;

  }

  if (delay > 60000) {
    delay = 60000;
  }

  return delay;

}

/* =========================================================
   ⏱️ NGHỈ GIỮA HAI LẦN ĐỌC TRONG CÙNG MỘT TỪ (Trung ↔ Việt)
   Trước đây: đọc xong tiếng Trung là đọc tiếng Việt NGAY
   (nghỉ 0 giây). Nay: nghỉ đúng readAutoIntervalMs() —
   cùng một con số người học chỉnh cho khoảng nghỉ giữa các từ.
   Timer riêng để Dừng/Tạm dừng hủy được ngay cả khi đang nghỉ,
   và đổi khoảng nghỉ giữa chừng thì hẹn lại theo giá trị mới.
   ========================================================= */

let autoLearningBetweenTimer = null;
let autoLearningBetweenCallback = null;

function clearAutoLearningBetweenTimer(){

  if(autoLearningBetweenTimer !== null){

    clearTimeout(
      autoLearningBetweenTimer
    );

    autoLearningBetweenTimer = null;

  }

  autoLearningBetweenCallback = null;

}

function scheduleAutoBetween(callback){

  clearAutoLearningBetweenTimer();

  autoLearningBetweenCallback =
    callback;

  const delay =
    readAutoIntervalMs();

  autoLearningBetweenTimer =
    setTimeout(
      function(){

        autoLearningBetweenTimer = null;

        const cb =
          autoLearningBetweenCallback;

        autoLearningBetweenCallback = null;

        if(!autoLearningRunning){
          return;
        }

        if(autoLearningPaused){
          return;
        }

        if(cb){
          cb();
        }

      },
      delay
    );

}

function autoSafeTtsRate(){
  var r = ttcCurrentRate();
  if (r < 0.1) r = 0.1;
  if (r > 3) r = 3;
  return r;
}

function autoSpeakChinese(){

  const list =
    getAutoLearningList();

  const word =
    list[autoLearningIndex];

  if(!word){
    return;
  }

  const text =
    word.h ||
    word.word ||
    "";

  if(!text){
    return;
  }


  try{

    say(text);

  }catch(e){

    console.warn(
      "Chinese TTS error:",
      e
    );

  }

}

function autoSpeakVietnamese(){

  const list =
    getAutoLearningList();

  const word =
    list[autoLearningIndex];

  if(!word){
    return;
  }

  const text =
    word.m ||
    word.meaning ||
    word.v ||
    "";

  if(!text){
    return;
  }

  try{
    if(typeof window.ttcSpeakText === "function"){
      window.ttcSpeakText(String(text), "vi");
      return;
    }
  }catch(e){}

  if(!("speechSynthesis" in window)){
    return;
  }

  try{
    speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(String(text));
    utter.lang = "vi-VN";
    utter.rate = 0.95;
    (function(){
      var vs = speechSynthesis.getVoices()||[];
      var vv = vs.find(function(v){return /^vi/i.test(v.lang||'');})
        || vs.find(function(v){return /viet|vietnam/i.test(v.name||'');});
      if(vv) utter.voice = vv;
    })();
    speechSynthesis.speak(utter);
  }catch(e){
    console.warn("Vietnamese TTS error:", e);
  }

}


function autoSpeakCurrentWord(){

  const list =
    getAutoLearningList();

  if(!list.length){
    return;
  }

  const word =
    list[autoLearningIndex];

  if(!word){
    return;
  }

  const chinese =
    word.h ||
    word.word ||
    "";

  const vietnamese =
    word.m ||
    word.v ||
    word.meaning ||
    "";

  if(!chinese && !vietnamese){
    scheduleAutoNext();
    return;
  }

  if(!("speechSynthesis" in window)){
    scheduleAutoNext();
    return;
  }

  autoLearningSpeaking = true;
  TTC.audio.playing = true;

  speechSynthesis.cancel();

  function finishWord(){

    if(!autoLearningRunning || autoLearningPaused){
      return;
    }

    scheduleAutoNext();

  }

  function speakVietnameseThenChinese(){

    if(!vietnamese){
      speakChineseOnly();
      return;
    }

    const utter =
      new SpeechSynthesisUtterance(
        String(vietnamese)
      );

    utter.lang = "vi-VN";
    utter.rate = 0.95;
    (function(){
      var vs = speechSynthesis.getVoices()||[];
      var vv = vs.find(function(v){return /^vi/i.test(v.lang||'');})
        || vs.find(function(v){return /viet|vietnam/i.test(v.name||'');});
      if(vv) utter.voice = vv;
    })();

    utter.onend =
      function(){

        if(!autoLearningRunning || autoLearningPaused){
          return;
        }

        /* Nghỉ đúng khoảng người học chỉnh rồi mới đọc tiếng Trung. */
        scheduleAutoBetween(function(){

          speakChineseOnly();

        });

      };

    utter.onerror = finishWord;

    speechSynthesis.speak(utter);

  }

  function speakChineseOnly(){
    if(!chinese){
      finishWord();
      return;
    }
    loadChineseVoice();
    if(!chineseVoice){
      if(!window.__otter2ZhVoiceWarned){
        window.__otter2ZhVoiceWarned = true;
        alert("Trình duyệt/máy này không có giọng Mandarin (zh-CN). Không thể đọc tiếng Trung. Không thay bằng tiếng Việt.");
      }
      finishWord();
      return;
    }

    const utter =
      new SpeechSynthesisUtterance(
        String(chinese)
      );

    utter.lang = "zh-CN";
    utter.rate = autoSafeTtsRate();
    utter.pitch = 1;

    if(chineseVoice){
      utter.voice = chineseVoice;
    }

    utter.onend = finishWord;
    utter.onerror = finishWord;

    speechSynthesis.speak(utter);

  }

  function speakChineseThenVietnamese(){

    if(!chinese){
      speakVietnameseOnly();
      return;
    }

    loadChineseVoice();

    const utter =
      new SpeechSynthesisUtterance(
        String(chinese)
      );

    utter.lang = "zh-CN";
    utter.rate = autoSafeTtsRate();
    utter.pitch = 1;

    if(chineseVoice){
      utter.voice = chineseVoice;
    }

    utter.onend =
      function(){

        if(!autoLearningRunning || autoLearningPaused){
          return;
        }

        /* Nghỉ đúng khoảng người học chỉnh rồi mới đọc tiếng Việt. */
        scheduleAutoBetween(function(){

          speakVietnameseOnly();

        });

      };

    utter.onerror = finishWord;

    speechSynthesis.speak(utter);

  }

  function speakVietnameseOnly(){

    if(!vietnamese){
      finishWord();
      return;
    }

    const utter =
      new SpeechSynthesisUtterance(
        String(vietnamese)
      );

    utter.lang = "vi-VN";
    utter.rate = 0.95;
    (function(){
      var vs = speechSynthesis.getVoices()||[];
      var vv = vs.find(function(v){return /^vi/i.test(v.lang||'');})
        || vs.find(function(v){return /viet|vietnam/i.test(v.name||'');});
      if(vv) utter.voice = vv;
    })();

    utter.onend = finishWord;
    utter.onerror = finishWord;

    speechSynthesis.speak(utter);

  }

  if(autoLearningDirection === "vi-zh"){
    speakVietnameseThenChinese();
  }else{
    speakChineseThenVietnamese();
  }

}

function scheduleAutoNext(){

  if(!autoLearningRunning){
    return;
  }

  if(autoLearningPaused){
    return;
  }


  clearAutoLearningTimer();


  /* Khoảng nghỉ trước từ tiếp theo — đọc sống từ #autoInterval. */
  const delay =
    readAutoIntervalMs();


  autoLearningTimer =
    setTimeout(
      function(){

        if(!autoLearningRunning){
          return;
        }

        if(autoLearningPaused){
          return;
        }


        autoNextWord();


        if(autoLearningRunning){

          autoSpeakCurrentWord();

        }

      },
      delay
    );

}

function toggleAutoLearning(){
  __syncWords();

  const list =
    getAutoLearningList();

  if(!list.length){

    renderAutoLearningWord();

    return;

  }


  /*
     Đang chạy → tạm dừng
  */

  if(autoLearningRunning){

    autoLearningPaused =
      !autoLearningPaused;


    if(autoLearningPaused){

      if("speechSynthesis" in window){
        speechSynthesis.pause();
      }

      clearAutoLearningTimer();

      clearAutoLearningBetweenTimer();

      const statusEl =
        document.getElementById(
          "autoLearningStatus"
        );

      if(statusEl){

        statusEl.textContent =
          `⏸️ Tạm dừng • Từ ${autoLearningIndex + 1}/${list.length}`;

      }


    }else{

      if("speechSynthesis" in window){
        speechSynthesis.resume();
      }

      const statusEl =
        document.getElementById(
          "autoLearningStatus"
        );

      if(statusEl){

        statusEl.textContent =
          `▶️ Đang học • Từ ${autoLearningIndex + 1}/${list.length}`;

      }

      autoSpeakCurrentWord();

    }

    return;

  }


  /*
     Bắt đầu
  */

  autoLearningRunning =
    true;

  autoLearningPaused =
    false;

  renderAutoLearningWord();

  autoSpeakCurrentWord();

}

function stopAutoLearning(){

  autoLearningRunning =
    false;

  autoLearningPaused =
    false;

  autoLearningSpeaking =
    false;

  clearAutoLearningTimer();

  clearAutoLearningBetweenTimer();


  if("speechSynthesis" in window){

    speechSynthesis.cancel();

  }


  TTC.audio.autoMode =
    false;

  TTC.audio.playing =
    false;


  renderAutoLearningWord();

}

function autoPreviousWord(){

  const list =
    getAutoLearningList();

  if(!list.length){
    return;
  }


  stopAutoLearning();


  autoLearningIndex--;

  if(autoLearningIndex < 0){

    autoLearningIndex =
      list.length - 1;

  }


  renderAutoLearningWord();

}

function autoNextWord(){

  const list =
    getAutoLearningList();

  if(!list.length){
    return;
  }


  autoLearningIndex++;

  if(autoLearningIndex >= list.length){

    autoLearningIndex = 0;

  }


  renderAutoLearningWord();

}

function autoRepeatWord(){

  const list =
    getAutoLearningList();

  if(!list.length){
    return;
  }


  stopAutoLearning();

  renderAutoLearningWord();

  autoLearningRunning =
    true;

  autoSpeakCurrentWord();

}

function changeAutoInterval(value){

  const delay =
    Number(value);


  if(
    !Number.isFinite(delay) ||
    delay < 0
  ){

    return;

  }


  TTC.audio.interval =
    delay;


  /*
     Chỉ đổi khoảng nghỉ (giữa các từ VÀ giữa hai lần đọc trong cùng một từ).
     Không đụng utterance.rate / selectedRate.
     Nếu đang ĐỌC: chờ onend rồi schedule với delay mới.
     Nếu đang CHỜ (timer đang chạy): hẹn lại với delay mới,
     không nhảy từ / không phát lại giữa chừng.
  */

  if(autoLearningRunning && !autoLearningPaused){

    if(autoLearningTimer !== null){

      clearAutoLearningTimer();

      scheduleAutoNext();

    }

    if(
      autoLearningBetweenTimer !== null &&
      autoLearningBetweenCallback
    ){

      /* Đang nghỉ giữa Trung ↔ Việt: hẹn lại đúng callback đó theo delay mới. */
      scheduleAutoBetween(
        autoLearningBetweenCallback
      );

    }

  }

}

function resetAutoLearningForCurrentHSK(){

  /*
     🛡️ WHITE HAT — RESET AUTO LEARNING

     Chỉ xóa tiến độ của HSK hiện tại.
     Không ảnh hưởng các HSK khác.
  */

  stopAutoLearning();


  try{

    localStorage.removeItem(
      "ttc_auto_hsk_" + autoLearningHSK
    );

  }catch(e){

    console.warn(
      "Auto Learning reset error:",
      e
    );

  }


  autoLearningIndex =
    0;


  TTC.vocabulary.currentIndex =
    0;

  TTC.vocabulary.currentWord =
    null;


  renderAutoLearningWord();

}

function refreshAutoLearning(resetIndex = false){

  stopAutoLearning();


  if(resetIndex){

    autoLearningIndex =
      0;

  }else{

    loadAutoLearningPosition();

  }


  renderAutoLearningWord();

}

function toggleAutoLearningDirection(){

  autoLearningDirection =
    autoLearningDirection === "zh-vi"
      ? "vi-zh"
      : "zh-vi";

  try{
    localStorage.setItem(
      "ttc_auto_learning_direction",
      autoLearningDirection
    );
  }catch(e){}

  updateAutoLearningDirectionButton();

  if(autoLearningRunning){
    speechSynthesis.cancel();
    clearAutoLearningTimer();
    clearAutoLearningBetweenTimer();
    autoSpeakCurrentWord();
  }

}

function updateAutoLearningDirectionButton(){

  const button =
    document.getElementById(
      "autoLearningDirectionButton"
    );

  if(!button){
    return;
  }

  button.textContent =
    autoLearningDirection === "zh-vi"
      ? "🔄 🇨🇳 → 🇻🇳"
      : "🔄 🇻🇳 → 🇨🇳";

  button.title =
    autoLearningDirection === "zh-vi"
      ? "Đang đọc Hán tự → Tiếng Việt. Bấm để đảo chiều."
      : "Đang đọc Tiếng Việt → Hán tự. Bấm để đảo chiều.";

}

function initAutoLearning(){
  __syncWords();

  if(
    !Array.isArray(autoLearningList) ||
    !autoLearningList.length
  ){

    autoLearningHSK =
      Number(currentHSK) || 1;

    autoLearningList =
      words.filter(function(word){
        return Number(word.hsk) === autoLearningHSK;
      });

  }

  loadAutoLearningPosition();
  renderAutoLearningWord();
  syncAutoLearningPinyinToggle();
  syncAutoLearningMeaningToggle();
  updateAutoLearningDirectionButton();
}

window.toggleAutoLearning = toggleAutoLearning;
window.toggleAutoLearningDirection = toggleAutoLearningDirection;
window.changeAutoLearningHSK = changeAutoLearningHSK;
window.autoPreviousWord = autoPreviousWord;
window.autoNextWord = autoNextWord;
window.autoRepeatWord = autoRepeatWord;
window.autoSpeakChinese = autoSpeakChinese;
window.autoSpeakVietnamese = autoSpeakVietnamese;
window.resetAutoLearningForCurrentHSK = resetAutoLearningForCurrentHSK;
window.changeAutoInterval = changeAutoInterval;
window.initAutoLearning = initAutoLearning;
window.stopAutoLearning = stopAutoLearning;
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ try{initAutoLearning();}catch(e){} },{once:true});
else try{initAutoLearning();}catch(e){}
})();
