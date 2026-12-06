/* otter2 practice test — extracted from index1 */
(function bootOtter2TestGlobals(){
  /* Giống index1: Test/luyện tập cần đăng nhập + Premium/Trial. */
  if (typeof window.checkPremiumFeature !== "function") {
    window.checkPremiumFeature = async function () {
      if (!window.currentUser) {
        if (typeof window.otter2AccountOpenLogin === "function") {
          window.otter2AccountOpenLogin();
        } else {
          alert(
            "🔒 Tính năng Premium\n\nTest và các chức năng luyện tập chỉ dành cho thành viên Premium.\n\nVui lòng đăng nhập hoặc đăng ký Premium."
          );
        }
        return false;
      }
      if (typeof window.hasPremiumAccess === "function") {
        const allowed = await window.hasPremiumAccess();
        if (allowed) return true;
      } else {
        return true;
      }
      alert(
        "💎 Tính năng Premium\n\nTest và các chức năng luyện tập chỉ dành cho thành viên Premium.\n\nVui lòng đăng ký gói Premium để sử dụng."
      );
      return false;
    };
  }
  if (typeof window.say !== "function") {
    window.say = function (text) {
      if (!text || !("speechSynthesis" in window)) return;
      try { speechSynthesis.cancel(); } catch (e) {}
      var u = new SpeechSynthesisUtterance(String(text));
      u.lang = "zh-CN";
      u.rate = (function(){ var r = parseFloat(localStorage.getItem("ttsRate") || "0.65"); if(!(r >= 0.25 && r <= 3)) r = 0.65; return r; })();
      speechSynthesis.speak(u);
    };
  }
  if (!Array.isArray(window.words) || !window.words.length) {
    window.words = (window.OTTER2_HSK1_DATA && Array.isArray(window.OTTER2_HSK1_DATA.words))
      ? window.OTTER2_HSK1_DATA.words.slice()
      : [];
  }
})();

var words = window.words;
var currentHSK = (typeof window.currentHSK === "number" && window.currentHSK) ? window.currentHSK : 1;
window.currentHSK = currentHSK;
var testQuestions = Array.isArray(window.testQuestions) ? window.testQuestions : [];
var testIndex = 0;
var testScore = 0;
var testAnswered = false;
var testFinished = false;

/* Trạng thái lần chấm thật gần nhất của câu hiện tại (phục vụ chấm lại có kiểm soát):
   lastGradedValue = đáp án người dùng đã nộp (đã bỏ khoảng trắng), null = câu này chưa chấm;
   lastGradedCorrect = lần chấm đầu của câu này đúng hay sai. */
var lastGradedValue = null;
var lastGradedCorrect = false;

/* --- globals --- */

let testWrongWords =
  JSON.parse(
    localStorage.getItem("wrongWords") || "[]"
  );




function saveTestWrongWord(word){

  if(!word || !word.h) return;


  const exists =
    testWrongWords.some(function(item){

      return item.h === word.h;

    });


  /*
     Không lưu trùng
  */

  if(!exists){

    testWrongWords.push({

      h: word.h,

      p: word.p || "",

      m: word.m || "",

      type: word.type || "",

      hsk: word.hsk || currentHSK

    });


    localStorage.setItem(
      "wrongWords",
      JSON.stringify(testWrongWords)
    );

  }


  updateTestWrongWordCount();

}




/*
   Gỡ một từ khỏi danh sách từ sai (dùng khi chấm lại thành đúng).
   Cùng cơ chế lưu với saveTestWrongWord: mảng testWrongWords + localStorage "wrongWords",
   khóa trùng là trường h.
*/

function removeTestWrongWord(word){

  if(!word || !word.h) return;


  const before =
    testWrongWords.length;


  testWrongWords =
    testWrongWords.filter(function(item){

      return item.h !== word.h;

    });


  if(testWrongWords.length !== before){

    localStorage.setItem(
      "wrongWords",
      JSON.stringify(testWrongWords)
    );

  }


  updateTestWrongWordCount();

}




async function saveTestProgress(
  level,
  currentIndex,
  completed = false
){

  if(!window.currentUser){
    return false;
  }

  /* Phase 3d: đồng bộ qua kho mới ttc-api (gateway user_sync,
     khoá "test_progress:<cấp>") thay bảng vocabulary_test_progress. */
  if(!window.ttcApi || typeof window.ttcApi.query !== "function"){
    return false;
  }

  try{

    await window.ttcApi.query({
      table: "user_sync",
      op: "upsert",
      rows: {
        sync_key: "test_progress:" + Number(level),
        data: JSON.stringify({
          current_index: Number(currentIndex) || 0,
          completed: !!completed
        })
      }
    });

    return true;

  }catch(error){

    console.error(
      "Save test progress error:",
      error
    );

    return false;

  }

}




function clearLocalTestProgress(level){
  try{ localStorage.removeItem(getLocalTestProgressKey(level)); }
  catch(error){ console.warn("Không xóa được tiến độ Test:", error); }
}


/*
   Gợi ý nhẹ khi người dùng bấm Kiểm tra ở câu đã chấm mà không đủ điều kiện chấm lại.
   Chỉ chèn thêm MỘT dòng vào cuối vùng kết quả (không ghi đè kết quả đang hiển thị),
   và không chèn trùng khi bấm lặp lại.
*/

function showTestGradedHint(result){

  if(!result) return;


  if(result.querySelector(".ttc-test-graded-hint")) return;


  const hint =
    document.createElement("div");


  hint.className =
    "ttc-test-graded-hint";


  hint.textContent =
    "Câu này đã chấm rồi — bấm Enter hoặc ➡️ Câu tiếp để sang câu mới nhé";


  hint.style.fontSize =
    "14px";


  hint.style.fontWeight =
    "600";


  hint.style.color =
    "#d08a00";


  hint.style.marginTop =
    "6px";


  result.appendChild(hint);

}




function checkTest(){

  /*
     Bài đã hoàn thành thì khóa hẳn, không chấm gì thêm
  */

  if(testFinished) return;


  /* 🔲 Giữ hàng ô mờ khớp trạng thái ô nhập sau khi chấm */
  updateTestSlots();


  const inputElement =
    document.getElementById(
      "testInput"
    );


  const result =
    document.getElementById(
      "testResult"
    );


  const w =
    testQuestions[testIndex];


  if(!w) return;


  const input =
    inputElement.value.trim();


  const cleanInput =
    input.replace(/\s+/g,"");


  const cleanAnswer =
    w.h
      .trim()
      .replace(/\s+/g,"");


  /* ==================================================
     🔁 CÂU ĐÃ CHẤM RỒI
     - Lần đầu đã ĐÚNG: khóa như cũ, chỉ hiện gợi ý.
     - Lần đầu SAI + đáp án trong ô ĐÃ THAY ĐỔI so với lần
       chấm đó: cho chấm lại để cập nhật hiển thị + sổ từ sai,
       nhưng ĐIỂM GIỮ NGUYÊN theo lần chấm đầu (không cộng
       điểm cho lần sửa sau khi đáp án đã lộ).
     - Ngoài hai trường hợp trên: hiện gợi ý, không im lặng.
  ================================================== */

  if(testAnswered){

    const canRegrade =
      !lastGradedCorrect &&
      lastGradedValue !== null &&
      cleanInput !== "" &&
      cleanInput !== lastGradedValue;


    if(!canRegrade){

      showTestGradedHint(result);


      return;

    }


    lastGradedValue = cleanInput;


    if(cleanInput === cleanAnswer){

      lastGradedCorrect = true;


      /*
         ⭐ GỠ TỪ KHỎI DANH SÁCH TỪ SAI
      */

      removeTestWrongWord(w);


      /* Chỉ hiển thị đúng một dòng chữ, không kế thừa nội dung cũ. */
      result.innerHTML =
        "Chính xác" +
        "<br><span style=\"font-size:14px;font-weight:600;\">(Sửa đúng rồi — điểm vẫn tính theo lần chấm đầu tiên nhé)</span>";
      result.classList.add("ttc-test-correct-only");
      showTestAnswerReveal(w);
      result.style.color = "#087536";
      result.style.fontSize = "24px";
      result.style.fontWeight = "800";

    }
    else{

      result.classList.remove("ttc-test-correct-only");
      result.innerHTML =
        `❌ Chưa đúng.<br>
         Đáp án: <strong>${w.h}</strong><br>
         Pinyin: ${w.p || ""}`;


      result.style.color =
        "#d35b5b";

    }


    document
      .getElementById("score")
      .textContent =
        `Điểm hiện tại: ${getTestScorePercent()} / 100`;


    /*
       🔊 ĐỌC ĐÁP ÁN ĐÚNG
    */

    setTimeout(function(){

      say(w.h);

    },150);


    updateTestButtonState();
    saveLocalTestProgress();


    return;

  }


  /* ==================================================
     ⚠️ CHƯA NHẬP
  ================================================== */

  if(!input){

    result.classList.remove("ttc-test-correct-only");
    result.textContent =
      "⚠️ Anh hãy nhập Hán tự trước nhé!";


    result.style.color =
      "#d08a00";


    return;

  }


  /* ==================================================
     ✅ ĐÚNG
  ================================================== */

  if(cleanInput === cleanAnswer){

    testScore++;


    testAnswered = true;


    lastGradedValue = cleanInput;


    lastGradedCorrect = true;

/* ==================================================
   💾 LƯU TIẾN ĐỘ
   Câu hiện tại đã hoàn thành
   → lần sau sẽ bắt đầu từ câu tiếp theo
================================================== */

saveTestProgress(
  currentHSK,
  testIndex + 1,
  false
);

    /* Chỉ hiển thị đúng một dòng chữ, không kế thừa nội dung cũ. */
    result.innerHTML = "Chính xác";
    result.classList.add("ttc-test-correct-only");
      showTestAnswerReveal(w);
    result.style.color = "#087536";
    result.style.fontSize = "24px";
    result.style.fontWeight = "800";


    document
      .getElementById("score")
      .textContent =
        `Điểm hiện tại: ${getTestScorePercent()} / 100`;


    /*
       🔊 TỰ ĐỌC
    */

    setTimeout(function(){

      say(w.h);

    },150);


    updateTestButtonState();
    saveLocalTestProgress();


    return;

  }


  /* ==================================================
     ❌ SAI
  ================================================== */

  result.classList.remove("ttc-test-correct-only");
  result.innerHTML =
    `❌ Chưa đúng.<br>
     Đáp án: <strong>${w.h}</strong><br>
     Pinyin: ${w.p || ""}`;


  result.style.color =
    "#d35b5b";


  /*
     ⭐ NHỚ TỪ SAI
  */

  saveTestWrongWord(w);


  testAnswered = true;


  lastGradedValue = cleanInput;


  lastGradedCorrect = false;

/* ==================================================
   💾 LƯU TIẾN ĐỘ
================================================== */

saveTestProgress(
  currentHSK,
  testIndex + 1,
  false
);

  document
    .getElementById("score")
    .textContent =
      `Điểm hiện tại: ${getTestScorePercent()} / 100`;


  /*
     🔊 ĐỌC ĐÁP ÁN ĐÚNG
  */

  setTimeout(function(){

    say(w.h);

  },150);


  updateTestButtonState();
  saveLocalTestProgress();

}




var testTtsAudio =
  null;

var testTtsCache =
  {};

var testTtsFails =
  0;

var testTtsGen =
  0;

var testTtsLockUntil =
  0;

var testTtsLastVoiceName =
  "";

var testTtsInflight =
  {};

var testTtsPrimedAudio =
  null;


/*
   2026-12-05: khoá giọng máy có HẠN 60 giây + tự mở khi đổi giọng.
   Trước đây 4 lần lỗi là khoá cả buổi (chỉ tải lại trang mới thoát),
   anh Huy đổi giọng trong panel Giọng đọc cũng không mở được khoá.
   Nay: hết 60 giây tự thử lại giọng mạng; đổi giọng -> mở khoá ngay.
*/

function testTtsLocked(){

  if(testTtsFails < 4) return false;

  if(testTtsLockUntil && Date.now() < testTtsLockUntil) return true;

  testTtsFails =
    0;

  testTtsLockUntil =
    0;

  return false;

}

function testTtsNoteFail(){

  testTtsFails++;

  if(testTtsFails >= 4){

    testTtsLockUntil =
      Date.now() + 60000;

  }

}

function testTtsResetIfVoiceChanged(){

  try{

    var n =
      window.selectedVoiceName || "";

    if(n !== testTtsLastVoiceName){

      testTtsLastVoiceName =
        n;

      testTtsFails =
        0;

      testTtsLockUntil =
        0;

    }

  }
  catch(e){}

}


/*
   FIX6 (JOB-017, theo công thức điều tra của Mèo 2026-11-30):
   1) TẢI SẴN: câu hỏi vừa hiện ra là fetch sẵn TTS của từ hiện tại
      (+ từ của câu kế tiếp) vào cache -> bấm Nghe phát NGAY trong
      cú bấm, không còn cửa sổ chờ tải để Chrome chặn autoplay nữa.
   2) AUDIO "MỒI": một phần tử Audio duy nhất, tạo ngay trong lần
      tương tác đầu tiên ở panel, dùng lại cho mọi lần phát mạng
      (thay vì new Audio sau mỗi lần fetch).
   3) DẤU ĐƯỜNG PHÁT: console.info "[TTC test voice] network|device"
      + nhãn mờ cạnh nút Nghe ("giọng mạng" / "giọng máy") để lần
      sau có báo nhỏ tiếng là biết ngay đang phát đường nào.
*/

/*
   2026-12-07: mở thêm 2 nguồn giọng MẠNG trước đường Gemini cũ.
   Gemini gói miễn phí hết quota là cầu /api/tts trả 502 cả ngày
   -> panel rơi về giọng máy (trên máy anh Huy nghe rất nhỏ) và
   kẹt ở đó. Thứ tự thử mới (trúng nguồn nào phát nguồn đó; cả
   ba nguồn đều trượt mới trả null để tầng trên tính 1 lỗi mạng
   cho cơ chế khoá 60 giây như cũ):
   1) FILE DỰNG SẴN Google Cloud trên R2 (bucket tts-tu-vung,
      tên file sha256("gctts|<lang>|<text>")) — dò bằng thẻ Audio
      như module Học Từ Vựng (r2.dev không trả CORS cho fetch).
   2) Cầu /api/tts provider "gctts" — giọng Wavenet, +3dB; sống
      khi anh Huy đã dán key GCLOUD_TTS_API_KEY vào Pages. Chưa
      có key thì cầu 502 nhanh: thử đúng 1 lần, hỏng thì nghỉ 60
      giây (âm cache) để các cú bấm sau khỏi dội lại vô ích.
   3) Cầu /api/tts Gemini "Kore" như cũ.
   Panel này chỉ đọc từ tiếng Trung nên lang mặc định "zh"; các
   hàm nguồn đều nhận lang để giữ đúng thứ tự theo ngôn ngữ.
*/

var TEST_TTS_STATIC_BASE =
  "https://pub-9bc2d79b05424d0eb0fce279b7c78122.r2.dev";

var testTtsStaticMiss =
  {};

var testTtsGcttsDownUntil =
  0;

function testTtsSha256Hex(str){

  return crypto.subtle.digest("SHA-256", new TextEncoder().encode(str)).then(function(buf){

    var b =
      new Uint8Array(buf);

    var s =
      "";

    for(var i = 0; i < b.length; i++) s += ("0" + b[i].toString(16)).slice(-2);

    return s;

  });

}

function testTtsProbeStaticUrl(text, lang){

  var key =
    "gctts|" + lang + "|" + text;

  if(testTtsStaticMiss[key]) return Promise.resolve(null);

  if(!(window.crypto && crypto.subtle && window.TextEncoder)) return Promise.resolve(null);

  return testTtsSha256Hex(key).then(function(hex){

    var url =
      TEST_TTS_STATIC_BASE + "/" + hex + ".mp3";

    return new Promise(function(resolve){

      var a =
        new Audio();

      var done =
        false;

      var timer =
        setTimeout(function(){ finish(false); }, 5000);

      function finish(ok){

        if(done) return;

        done =
          true;

        clearTimeout(timer);

        a.onloadeddata =
          null;

        a.onerror =
          null;

        try{ a.removeAttribute("src"); a.load(); }catch(e){}

        if(!ok) testTtsStaticMiss[key] = true;

        resolve(ok ? url : null);

      }

      a.onloadeddata =
        function(){ finish(true); };

      a.onerror =
        function(){ finish(false); };

      a.preload =
        "auto";

      a.src =
        url;

    });

  }).catch(function(){

    testTtsStaticMiss[key] =
      true;

    return null;

  });

}

function testTtsFetchStationUrl(text, lang, voice, provider){

  var payload =
    { text: text.slice(0, 300), voice: voice, lang: lang };

  if(provider) payload.provider = provider;

  return fetch("/api/tts", {

    method:
      "POST",

    headers:
      { "Content-Type": "application/json" },

    body:
      JSON.stringify(payload)

  }).then(function(r){

    if(!r.ok) throw new Error("tts " + r.status);

    return r.blob();

  }).then(function(blob){

    return URL.createObjectURL(blob);

  });

}

function testTtsResolveNetUrl(text, lang){

  return testTtsProbeStaticUrl(text, lang).then(function(staticUrl){

    if(staticUrl) return staticUrl;

    var gctts =

      (Date.now() < testTtsGcttsDownUntil)

        ? Promise.resolve(null)

        : testTtsFetchStationUrl(text, lang, lang === "vi" ? "vi-VN-Wavenet-B" : "cmn-CN-Wavenet-B", "gctts").catch(function(){

            testTtsGcttsDownUntil =
              Date.now() + 60000;

            return null;

          });

    return gctts.then(function(gcttsUrl){

      if(gcttsUrl) return gcttsUrl;

      return testTtsFetchStationUrl(text, lang, "Kore", null).catch(function(){

        return null;

      });

    });

  });

}

function testTtsFetchUrl(text, lang){

  lang =
    lang || "zh";

  if(testTtsCache[text]){

    return Promise.resolve(testTtsCache[text]);

  }

  if(testTtsInflight[text]){

    return testTtsInflight[text];

  }

  var p =
    testTtsResolveNetUrl(text, lang).then(function(url){

      delete testTtsInflight[text];

      if(url){

        testTtsCache[text] =
          url;

      }

      return url;

    }).catch(function(){

      delete testTtsInflight[text];

      return null;

    });

  testTtsInflight[text] =
    p;

  return p;

}

function preloadTestTts(){

  testTtsResetIfVoiceChanged();

  if(testTtsLocked()) return;

  if(typeof fetch !== "function") return;

  try{

    var cur =
      testQuestions[testIndex];

    if(cur && cur.h){

      var idx0 =
        testIndex;

      var txt0 =
        String(cur.h);

      /* Tải sẵn hỏng (trạm chập chờn theo quãng, đo 6/12: chỉ ~1/6
         lần thử lọt): thử lại thầm lặng theo thang 4s → 10s → 20s
         → 40s cho chính câu đang hiện, để lúc bấm Nghe thường đã
         có sẵn giọng mạng mà phát ngay. Dừng ngay khi có giọng,
         đổi câu, hoặc khoá 60 giây bật. */

      var PREFETCH_LADDER = [4000, 10000, 20000, 40000];

      var tryPrefetchAgain =
        function(step){

          setTimeout(function(){

            if(testIndex !== idx0) return;

            if(testTtsCache[txt0]) return;

            if(testTtsLocked()) return;

            testTtsFetchUrl(txt0).then(function(u2){

              if(u2) return;

              if(step + 1 < PREFETCH_LADDER.length) tryPrefetchAgain(step + 1);

            });

          }, PREFETCH_LADDER[step]);

        };

      testTtsFetchUrl(txt0).then(function(u){

        if(u) return;

        tryPrefetchAgain(0);

      });

    }

    var nxt =
      testQuestions[testIndex + 1];

    if(nxt && nxt.h) testTtsFetchUrl(String(nxt.h));

  }
  catch(e){}

}

function primeTestTtsAudio(){

  if(testTtsPrimedAudio) return testTtsPrimedAudio;

  try{

    testTtsPrimedAudio =
      new Audio();

    testTtsPrimedAudio.preload =
      "auto";

  }
  catch(e){

    testTtsPrimedAudio =
      null;

  }

  return testTtsPrimedAudio;

}

function bindTestTtsPriming(){

  var section =
    document.getElementById("testSection");

  if(!section || section.__ttcTtsPrimed) return;

  section.__ttcTtsPrimed =
    true;

  var prime =
    function(){ primeTestTtsAudio(); };

  try{ section.addEventListener("pointerdown", prime, true); }catch(e){}

  try{ section.addEventListener("keydown", prime, true); }catch(e){}

}

function noteTestVoicePath(path){

  try{ console.info("[TTC test voice] " + path); }catch(e){}

  try{

    var note =
      document.getElementById("testVoicePathNote");

    if(!note){

      var btn =
        document.querySelector(
          '#testSection button[onclick*="sayTestAnswer"]'
        );

      if(btn && btn.parentNode){

        note =
          document.createElement("span");

        note.id =
          "testVoicePathNote";

        note.style.cssText =
          "margin-left:8px;font-size:11px;color:#8a94a6;vertical-align:middle;";

        btn.parentNode.insertBefore(note, btn.nextSibling);

      }

    }

    if(note){

      note.textContent =
        path === "network" ? "giọng mạng" : "giọng máy";

    }

  }
  catch(e){}

}

function sayTestAnswer(){

  const w =
    testQuestions[testIndex];


  if(!w) return;


  primeTestTtsAudio();


  /*
     Đường CHÍNH (2026-11-30): giọng MẠNG Gemini "Kore" — cùng trạm
     TTS với thẻ Học từ vựng, nhưng gọi qua CẦU /api/tts trên chính
     web mình (FIX8): trạm gốc chỉ cho CORS origin xucup.com nên
     fetch thẳng từ web luôn bị trình duyệt chặn, cả hai khu lặng lẽ
     rơi về giọng máy — gốc rễ thật của vụ "giọng bé". Cầu /api/tts
     gọi trạm từ máy chủ Vercel + chuẩn hoá âm lượng WAV. Phát qua
     phần tử Audio nên độ to như xem video, KHÔNG còn phụ thuộc giọng
     máy speechSynthesis (trên máy anh Huy giọng máy quá nhỏ — đã sửa
     chọn giọng 2 lần vẫn bé, nên đổi hẳn đường phát). Trạm lỗi 4 lần
     liên tiếp -> cả buổi rơi về giọng máy như cũ, không bao giờ câm.
     (2026-12-04: cầu /api/tts đã có vòng thử lại 4 lần nên ngưỡng nới
     từ 2 lên 4 — trạm chập chờn không còn làm cả buổi kẹt giọng máy.)
     (2026-12-05: khoá chỉ còn 60 giây rồi tự mở lại; đổi giọng trong
     panel Giọng đọc cũng mở khoá ngay — hết cảnh kẹt cả buổi.)
     (2026-12-07: testTtsFetchUrl nay thử theo thứ tự file dựng sẵn
     Google Cloud trên R2 -> cầu provider "gctts" -> Gemini "Kore";
     cả ba nguồn trượt mới tính 1 lỗi mạng như cũ.)

     FIX6: âm thanh đã TẢI SẴN từ lúc câu hỏi hiện ra
     (preloadTestTts trong showTestQuestion) nên thường phát ngay
     từ cache trong cú bấm; nếu bản tải sẵn hỏng thì cú bấm này thử
     lại 1 lần nữa rồi mới tính là 1 lần lỗi.
  */

  testTtsResetIfVoiceChanged();

  if(!testTtsLocked() && typeof fetch === "function"){

    const gen =
      ++testTtsGen;

    const text =
      String(w.h);

    const playUrl =
      function(url){

        if(gen !== testTtsGen) return;

        try{ speechSynthesis.cancel(); }catch(e){}

        try{

          if(testTtsAudio){

            try{ testTtsAudio.pause(); }catch(e){}

          }

          var a =
            primeTestTtsAudio();

          if(a){

            a.src =
              url;

          }
          else{

            a =
              new Audio(url);

          }

          testTtsAudio =
            a;

          a.volume =
            1;

          let r =
            parseFloat(localStorage.getItem("ttsRate") || "0.65");

          if(!(r >= 0.25 && r <= 3)) r = 0.65;

          a.playbackRate =
            r;

          noteTestVoicePath("network");

          const p =
            a.play();

          if(p && p.catch){

            p.catch(function(){

              if(gen === testTtsGen) sayTestAnswerDevice(w);

            });

          }

        }
        catch(e){

          if(gen === testTtsGen) sayTestAnswerDevice(w);

        }

      };

    /* Trạm chập chờn theo quãng vài giây: lần tải hỏng thì chờ 2.5 giây
       thử lại 1 lần nữa rồi mới chịu rơi về giọng máy (2026-12-05). */

    const delayedRetry =
      function(){

        setTimeout(function(){

          if(gen !== testTtsGen) return;

          testTtsFetchUrl(text).then(function(url3){

            if(gen !== testTtsGen) return;

            if(url3){

              testTtsFails =
                0;

              testTtsLockUntil =
                0;

              playUrl(url3);

              return;

            }

            testTtsNoteFail();

            sayTestAnswerDevice(w);

          });

        }, 2500);

      };

    if(testTtsCache[text]){

      playUrl(testTtsCache[text]);

      return;

    }

    const startedHere =
      !testTtsInflight[text];

    testTtsFetchUrl(text).then(function(url){

      if(gen !== testTtsGen) return;

      if(url){

        testTtsFails =
          0;

        testTtsLockUntil =
          0;

        playUrl(url);

        return;

      }

      if(!startedHere){

        /* Bản tải sẵn hỏng -> cú bấm thử lại 1 lần, hỏng nữa mới tính lỗi */

        testTtsFetchUrl(text).then(function(url2){

          if(gen !== testTtsGen) return;

          if(url2){

            testTtsFails =
              0;

            testTtsLockUntil =
              0;

            playUrl(url2);

            return;

          }

          delayedRetry();

        });

        return;

      }

      delayedRetry();

    });

    return;

  }

  sayTestAnswerDevice(w);

}



function sayTestAnswerDevice(w){

  if(!w) return;


  noteTestVoicePath("device");


  if(testTtsAudio){

    try{ testTtsAudio.pause(); }catch(e){}

  }


  /*
     Đường dự phòng: window.say dùng chung toàn trang.
     Nếu đường đó ném lỗi (hoặc không tồn tại) thì tự đọc thẳng
     bằng speechSynthesis thô — suy giảm chất lượng chứ không câm hẳn
     (khuôn tầng cuối của whiteHatSpeak ở panel Luyện câu).
  */

  try{

    if(typeof window.say !== "function"){

      throw new Error("window.say unavailable");

    }


    window.say(w.h);

  }
  catch(e){

    try{

      if("speechSynthesis" in window){

        const u =
          new SpeechSynthesisUtterance(String(w.h));


        u.lang =
          "zh-CN";


        u.rate =
          (function(){ var r = parseFloat(localStorage.getItem("ttsRate") || "0.65"); if(!(r >= 0.25 && r <= 3)) r = 0.65; return r; })();


        u.volume =
          1;


        speechSynthesis.speak(u);

      }

    }
    catch(e2){}

  }

}




function finishTest(){

  clearTestAnswerReveal();

  testFinished = true;

   testAnswered = true;


/* ==================================================
   💾 LƯU ĐÃ HOÀN THÀNH TOÀN BỘ HSK
================================================== */

saveTestProgress(
  currentHSK,
  testQuestions.length,
  true
);


  const total =
    testQuestions.length;


  const wrong =
    total - testScore;


  document
    .getElementById("testNumber")
    .textContent =
      "🎉 HOÀN THÀNH BÀI TEST";


  document
    .getElementById("testQuestion")
    .textContent =
      `🏆 ${getTestScorePercent()} / 100`;


  document
    .getElementById("testHint")
    .textContent =
      testScore >= 9
        ? "🏆 Quá xuất sắc!"
        : testScore >= 7
          ? "👏 Rất tốt! Tiếp tục cố gắng!"
          : testScore >= 5
            ? "💪 Khá tốt, ôn lại những từ sai nhé!"
            : "🔥 Không sao! Ôn lại từ sai rồi làm lại nhé!";


  document
    .getElementById("testInput")
    .value = "";


  document
    .getElementById("testResult")
    .innerHTML =
      `
      ✅ Đúng: <strong>${testScore}</strong> câu<br>
      ❌ Sai: <strong>${wrong}</strong> câu<br>
      🏆 Điểm: <strong>${getTestScorePercent()} / 100</strong>
      `;


  document
    .getElementById("testResult")
    .style.color =
      "#333";


  document
    .getElementById("score")
    .textContent =
      `🏆 ĐIỂM CUỐI: ${getTestScorePercent()} / 100`;


  updateTestWrongWordCount();


  updateTestButtonState();
  saveLocalTestProgress();

}



function resetTest(){

  /* ==================================================
     📚 RESET ĐÚNG HSK ĐANG CHỌN
  ================================================== */

  testQuestions =
  words.filter(
    w => Number(w.hsk) === Number(currentHSK)
  );


  testIndex = 0;

  testScore = 0;

  testAnswered = false;

  testFinished = false;


  /* ==================================================
     💾 XÓA TIẾN ĐỘ CỦA RIÊNG HSK NÀY
  ================================================== */

  resetTestProgress(currentHSK);
  clearLocalTestProgress(currentHSK);


  /* ==================================================
     ⚠️ HSK KHÔNG CÓ TỪ
  ================================================== */

  if(testQuestions.length === 0){

    showTestQuestion();

    return;

  }


  /* ==================================================
     📝 CẬP NHẬT TIÊU ĐỀ
  ================================================== */

  document
    .getElementById("testTitle")
    .textContent =
      `📝 TEST TỪ VỰNG HSK ${currentHSK}`;


  /* ==================================================
     ▶️ BẮT ĐẦU LẠI TỪ CÂU 1
  ================================================== */

  showTestQuestion();

  ttcAppearUnder(
    document.getElementById("ttcActionFrame"),
    document.getElementById("testSection")
  );

}




function getTestScorePercent(){

  const total =
    testQuestions.length;

  if(!total){
    return 0;
  }

  return Math.round(
    (testScore / total) * 100
  );

}

async function loadTestProgress(level){

  if(!window.currentUser){
    return {
      current_index: 0,
      completed: false
    };
  }

  /* Phase 3d: đọc từ kho mới ttc-api (gateway user_sync). */
  if(!window.ttcApi || typeof window.ttcApi.query !== "function"){
    return {
      current_index: 0,
      completed: false
    };
  }

  try{

    const rows =
      await window.ttcApi.query({
        table: "user_sync",
        op: "select",
        filters: { sync_key: "test_progress:" + Number(level) },
        limit: 1
      });

    if(!rows || !rows.length){
      return {
        current_index: 0,
        completed: false
      };
    }

    let data = null;
    try{ data = JSON.parse(rows[0].data || "null"); }catch(eParse){ data = null; }

    if(!data){
      return {
        current_index: 0,
        completed: false
      };
    }

    return {
      current_index: Number(data.current_index) || 0,
      completed: !!data.completed
    };

  }catch(error){

    console.error(
      "Load test progress error:",
      error
    );

    return {
      current_index: 0,
      completed: false
    };

  }

}

async function resetTestProgress(level){

  if(!window.currentUser){
    return false;
  }

  /* Phase 3d: ghi 0 qua kho mới ttc-api (gateway user_sync). */
  if(!window.ttcApi || typeof window.ttcApi.query !== "function"){
    return false;
  }

  try{

    await window.ttcApi.query({
      table: "user_sync",
      op: "upsert",
      rows: {
        sync_key: "test_progress:" + Number(level),
        data: JSON.stringify({
          current_index: 0,
          completed: false
        })
      }
    });

    return true;

  }catch(error){

    console.error(
      "Reset test progress error:",
      error
    );

    return false;

  }

}

function updateTestWrongWordCount(){

  const element =
    document.getElementById(
      "testWrongWordCount"
    );


  if(!element) return;


  element.textContent =
    `❌ Từ sai đã nhớ: ${testWrongWords.length}`;

}

async function openVocabularyTestChooser(sourceButton){

  const testSection = document.getElementById("testSection");
  if(
    sourceButton &&
    testSection &&
    !testSection.classList.contains("hidden")
  ){
    testSection.classList.add("hidden");
    sourceButton.classList.remove("active");
    const opened = document.getElementById("ttcVocabularyTestChooser");
    if(opened) opened.remove();
    return;
  }

  /* =========================================================
     📝 TEST TỪ VỰNG — CHỌN HSK ĐỘC LẬP
     - Không phụ thuộc HSK đang chọn ở thanh điều hướng.
     - Dùng trực tiếp kho words hiện có của web.
     - Không thay đổi engine chấm điểm hiện tại.
  ========================================================= */
  const allowed = await checkPremiumFeature();
  if(!allowed) return;

  const old = document.getElementById("ttcVocabularyTestChooser");
  if(old) old.remove();

  const overlay = document.createElement("div");
  overlay.id = "ttcVocabularyTestChooser";
  overlay.setAttribute("role","dialog");
  overlay.setAttribute("aria-modal","true");
  overlay.innerHTML = `
    <div class="ttc-vocab-test-dialog">
      <button type="button" class="ttc-vocab-test-close" aria-label="Đóng">×</button>
      <div class="ttc-vocab-test-title">📝 TEST TỪ VỰNG</div>
      <div class="ttc-vocab-test-subtitle">Chọn cấp độ HSK muốn kiểm tra</div>
      <div class="ttc-vocab-test-levels">
        ${[1,2,3,4,5,6,7,8,9].map(lv => `
          <button type="button" class="ttc-vocab-test-level" data-hsk="${lv}">HSK ${lv}</button>
        `).join("")}
      </div>
      <div class="ttc-vocab-test-note">Đề lấy trực tiếp từ kho từ vựng HSK ${1}–9 đang có trong web.</div>
    </div>
  `;

  document.body.appendChild(overlay);

  function close(){ overlay.remove(); }
  overlay.querySelector(".ttc-vocab-test-close").onclick=close;
  overlay.addEventListener("click",function(e){ if(e.target===overlay) close(); });

  overlay.querySelectorAll(".ttc-vocab-test-level").forEach(function(levelButton){
    levelButton.addEventListener("click",async function(){
      const level=Number(this.dataset.hsk);
      if(!level) return;

      /* Phase 2I: chỉ HSK có trong availableLevels (hiện HSK1). UI vẫn hiện 1–9. */
      if(
        typeof window.otter2AssertHskAvailable === "function" &&
        !window.otter2AssertHskAvailable(level)
      ){
        return;
      }

      /* Phase 3D.1: xem bảng thành tích không đi qua đây; học/test HSK3–9 cần Premium/Trial. */
      var allowed = true;
      try{
        if(typeof checkPremiumAccess === "function"){
          allowed = !!(await checkPremiumAccess(level));
        }
      }catch(eAccess){
        allowed = false;
      }
      if(!allowed) return;

      /* HSK được chọn riêng cho bài test, không đổi các khu học khác. */
      currentHSK=level;
      document.querySelectorAll(".wh-hsk-level").forEach(function(b){
        b.classList.toggle("wh-selected",Number(b.dataset.hsk)===level);
      });
      const info=document.getElementById("whHskSelectedInfo");
      if(info) info.textContent="Đang chọn HSK "+level;

      close();
      await startTest(sourceButton);
    });
  });
}

function getLocalTestProgressKey(level){
  return "ttc_vocabulary_test_session_v1_hsk_" + Number(level);
}

function loadLocalTestProgress(level){
  try{
    const raw = localStorage.getItem(getLocalTestProgressKey(level));
    if(!raw) return null;
    const data = JSON.parse(raw);
    return data && Number(data.hsk_level) === Number(level) ? data : null;
  }catch(error){ console.warn("Không đọc được tiến độ Test:", error); return null; }
}

function saveLocalTestProgress(){
  try{
    if(!Array.isArray(testQuestions) || !testQuestions.length) return false;
    const result = document.getElementById("testResult");
    const input = document.getElementById("testInput");
    localStorage.setItem(getLocalTestProgressKey(currentHSK), JSON.stringify({
      hsk_level:Number(currentHSK), current_index:Number(testIndex)||0,
      score:Number(testScore)||0, answered:!!testAnswered, completed:!!testFinished,
      graded_value:lastGradedValue, graded_correct:!!lastGradedCorrect,
      input_value:input ? input.value : "", result_html:result ? result.innerHTML : "",
      result_color:result ? result.style.color : "", updated_at:Date.now()
    }));
    return true;
  }catch(error){ console.warn("Không lưu được tiến độ Test:", error); return false; }
}

function bindLocalTestProgressAutosave(){
  const input=document.getElementById("testInput");
  if(input && !input.dataset.ttcProgressAutosave){
    input.dataset.ttcProgressAutosave="1";
    input.addEventListener("input",saveLocalTestProgress);
  }
}

async function startTest(btn){
  if (Array.isArray(window.words) && window.words.length) words = window.words;
  window.currentHSK = currentHSK;

  const allowed =
    await checkPremiumFeature();

  if(!allowed){
    return;
  }

  document
    .querySelectorAll("nav button")
    .forEach(function(b){

      b.classList.remove("active");

    });


  btn.classList.add("active");


  var __vs = document.getElementById("vocabularySection"); if(__vs) __vs.classList.add("hidden");


  var __ss = document.getElementById("sentenceSection"); if(__ss) __ss.classList.add("hidden");


  document
    .getElementById("testSection")
    .classList.remove("hidden");

/* =========================================================
   📚 TEST TUẦN TỰ THEO THỨ TỰ TỪ VỰNG
   Không random
   Không giới hạn 10 câu
   Tiếp tục từ tiến độ đã lưu
========================================================= */

testQuestions =
  words.filter(
    w => Number(w.hsk) === Number(currentHSK)
  );

try{
  if(typeof window.ttcVocabMemoryLoadMine === "function"){
    await window.ttcVocabMemoryLoadMine({ hskLevel: Number(currentHSK) });
  }
  if(typeof window.ttcVocabMemoryPrioritizeWords === "function"){
    testQuestions = window.ttcVocabMemoryPrioritizeWords(testQuestions, 0);
  }
}catch(eMemPri){}

bindLocalTestProgressAutosave();

bindTestKeyboard();

bindTestFullscreen();

/* Ưu tiên trạng thái đầy đủ trên trình duyệt; dùng tiến độ tài khoản cũ làm dự phòng. */
const localProgress = loadLocalTestProgress(currentHSK);
const progress = localProgress || await loadTestProgress(currentHSK);

testIndex = Math.max(0, Math.min(
  Number(progress.current_index || 0),
  Math.max(0, testQuestions.length - 1)
));
testScore = Math.max(0, Number(progress.score || 0));
testAnswered = !!progress.answered;
testFinished = !!progress.completed;


/* =========================================================
   🎉 ĐÃ HOÀN THÀNH HSK
========================================================= */

if(progress.completed){

  testFinished = true;

  document
    .getElementById("testNumber")
    .textContent =
      "🎉 Đã hoàn thành";

  document
    .getElementById("testQuestion")
    .textContent =
      `🎉 Đã hoàn thành HSK ${currentHSK}`;

  document
    .getElementById("testHint")
    .textContent =
      "Anh đã hoàn thành toàn bộ từ vựng HSK này.";

  document
    .getElementById("testInput")
    .value = "";

  document
    .getElementById("testResult")
    .textContent =
      "🔄 Anh có thể RESET để làm lại từ đầu.";

  document
    .getElementById("score")
    .textContent = "";

  createTestButtons();

  updateTestButtonState();
  saveLocalTestProgress();

  return;

}
 

  document
    .getElementById("testTitle")
    .textContent =
      `📝 TEST TỪ VỰNG HSK ${currentHSK}`;


  /*
     Nếu HSK chưa có dữ liệu
  */

  if(testQuestions.length === 0){

    document
      .getElementById("testNumber")
      .textContent =
        "Chưa có dữ liệu";


    document
      .getElementById("testQuestion")
      .textContent =
        `HSK ${currentHSK}`;


    document
      .getElementById("testHint")
      .textContent =
        "Hiện chưa có từ vựng cho HSK này.";


    document
      .getElementById("testInput")
      .value = "";


    document
      .getElementById("testResult")
      .textContent =
        "👉 Hãy thêm dữ liệu HSK trước nhé!";


    document
      .getElementById("score")
      .textContent = "";


    createTestButtons();

    updateTestButtonState();

    return;

  }


  showTestQuestion();

  /* Khôi phục câu đang làm, nội dung nhập và kết quả đã chấm. */
  if(localProgress){
    const input=document.getElementById("testInput");
    const result=document.getElementById("testResult");
    if(input) input.value=localProgress.input_value || "";
    if(result){
      result.innerHTML=localProgress.result_html || "";
      result.style.color=localProgress.result_color || "";
    }
    testAnswered=!!localProgress.answered;
    testFinished=!!localProgress.completed;
    lastGradedValue=(typeof localProgress.graded_value === "string") ? localProgress.graded_value : null;
    lastGradedCorrect=!!localProgress.graded_correct;
    document.getElementById("score").textContent=
      `Điểm hiện tại: ${getTestScorePercent()} / 100`;
    updateTestButtonState();
    saveLocalTestProgress();
  }

  /* 🔲 Đồng bộ hàng ô mờ với nội dung đang khôi phục dở */
  updateTestSlots();

  createTestButtons();

  ttcAppearUnder(
    document.getElementById("ttcActionFrame"),
    document.getElementById("testSection")
  );

}

/* =========================================================
   🔲 Ô MỜ THEO SỐ CHỮ — NẰM NGAY TRONG DÒNG NHẬP
   (anh Huy chốt 2026-12-07: ô mờ phải ở BÊN TRONG ô nhập,
   không phải dải ô ở dưới — gõ thiếu/thừa chữ là biết ngay)

   Cách làm: bọc #testInput trong 1 wrapper mang khung viền
   của ô nhập như cũ; bên trong wrapper có lớp phủ (overlay,
   pointer-events:none) vẽ N ô mờ đúng số chữ của từ đích.
   Input thật nằm TRÊN lớp phủ, nền trong suốt, letter-spacing
   + padding-left được tính để mỗi ký tự gõ vào rơi đúng giữa
   1 ô. GIỮ NGUYÊN 1 input thật duy nhất → IME tiếng Trung
   chạy nguyên vẹn; KHÔNG maxlength, KHÔNG chặn gõ thừa —
   gõ thừa thì hàng ô tự nối thêm ô cam cảnh báo.
========================================================= */

const PT_SLOT_W = 40;     /* bề ngang 1 ô (px) */
const PT_SLOT_GAP = 6;    /* khoảng cách giữa 2 ô (px) */
const PT_SLOT_FONT = 28;  /* cỡ chữ Hán của ô nhập (px) — pitch = W + GAP, letter-spacing = pitch − font */

function ptSlotAnswerChars(){

  const w =
    testQuestions[testIndex];


  if(!w || !w.h) return [];


  return [...String(w.h).replace(/\s+/g,"")];

}

function ensureTestSlotsStyle(){

  if(document.getElementById("ptSlotsStyle")) return;


  const st =
    document.createElement("style");


  st.id = "ptSlotsStyle";


  st.textContent =
    ".pt-input-wrap{position:relative;width:min(600px,100%);margin:0 auto;" +
    "border:2px solid #b7d3e5;border-radius:12px;background:#fff;box-sizing:border-box}" +
    ".pt-input-wrap:focus-within{border-color:#4aa3df;box-shadow:0 0 0 3px rgba(74,163,223,.18)}" +
    ".pt-input-wrap .test-input{width:100%;border:0;background:transparent;box-shadow:none;" +
    "position:relative;z-index:2;box-sizing:border-box;text-align:left}" +
    ".pt-slots-overlay{position:absolute;inset:0;z-index:1;display:flex;align-items:center;" +
    "gap:" + PT_SLOT_GAP + "px;pointer-events:none;box-sizing:border-box}" +
    ".pt-slot{flex:0 0 auto;width:" + PT_SLOT_W + "px;height:44px;border-radius:9px;" +
    "border:2px dashed #c3d9e8;background:rgba(179,205,226,.16)}" +
    ".pt-slot.on{border-style:solid;border-color:#7fb2d9;background:#fff}" +
    ".pt-slot.extra{border-style:solid;border-color:#e8a13a;background:rgba(232,161,58,.16)}" +
    ".pt-slots-hint{margin-top:8px;font-size:14px;font-weight:600;color:#678;" +
    "text-align:center;min-height:18px}" +
    ".pt-slots-hint.warn{color:#d08a00}";


  document.head.appendChild(st);

}

function ensureTestSlots(){

  const input =
    document.getElementById("testInput");


  if(!input) return null;


  ensureTestSlotsStyle();


  let wrap =
    document.getElementById("ptInputWrap");


  if(!wrap){

    wrap =
      document.createElement("div");


    wrap.className = "pt-input-wrap";
    wrap.id = "ptInputWrap";


    const overlay =
      document.createElement("div");


    overlay.className = "pt-slots-overlay";
    overlay.id = "ptSlotsOverlay";
    overlay.setAttribute("aria-hidden","true");


    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(overlay);
    wrap.appendChild(input);


    const hint =
      document.createElement("div");


    hint.className = "pt-slots-hint";
    hint.id = "ptSlotsHint";


    wrap.parentNode.insertBefore(hint, wrap.nextSibling);


    /* Các ô mờ đã là gợi ý — bỏ placeholder để khỏi chồng chữ lên ô. */
    input.placeholder = "";


    if(!input.dataset.ptSlotsBound){

      input.dataset.ptSlotsBound = "1";


      input.addEventListener("input", function(e){

        /* Đang gõ IME (chưa chốt chữ Hán) thì chưa cập nhật ô. */
        if(e && e.isComposing) return;


        updateTestSlots();

      });


      input.addEventListener("compositionend", updateTestSlots);

    }


    window.addEventListener("resize", updateTestSlots);

  }


  return wrap;

}

function updateTestSlots(){

  const wrap =
    ensureTestSlots();


  const input =
    document.getElementById("testInput");


  const overlay =
    document.getElementById("ptSlotsOverlay");


  const hint =
    document.getElementById("ptSlotsHint");


  if(!wrap || !input || !overlay || !hint) return;


  const N =
    ptSlotAnswerChars().length;


  if(!N){

    overlay.innerHTML = "";
    hint.textContent = "";
    return;

  }


  const typed =
    [...String(input.value || "").replace(/\s+/g,"")];


  const n =
    typed.length;


  const total =
    Math.max(N, n);


  /* Dựng lại hàng ô khi tổng số ô thay đổi. */
  if(overlay.children.length !== total){

    overlay.innerHTML = "";


    for(let i = 0; i < total; i++){

      const s =
        document.createElement("div");


      s.className = "pt-slot";
      overlay.appendChild(s);

    }

  }


  for(let i = 0; i < total; i++){

    overlay.children[i].className =
      "pt-slot" +
      (i < N ? (i < n ? " on" : "") : " extra");

  }


  /*
     Hiệu chỉnh vị trí: hàng ô canh giữa trong wrapper;
     padding-left của input lệch thêm (W − font)/2 để TÂM
     ký tự trùng đúng TÂM ô.
  */

  const P =
    PT_SLOT_W + PT_SLOT_GAP;


  const rowW =
    total * PT_SLOT_W + (total - 1) * PT_SLOT_GAP;


  const x =
    Math.max(0, (wrap.clientWidth - rowW) / 2);


  overlay.style.paddingLeft =
    x + "px";


  input.style.paddingLeft =
    (x + (PT_SLOT_W - PT_SLOT_FONT) / 2) + "px";


  input.style.paddingRight =
    x + "px";


  input.style.letterSpacing =
    (P - PT_SLOT_FONT) + "px";


  if(n === 0){

    hint.textContent =
      `Từ này có ${N} chữ`;


    hint.classList.remove("warn");

  }
  else if(n < N){

    hint.textContent =
      `Còn thiếu ${N - n} chữ`;


    hint.classList.remove("warn");

  }
  else if(n === N){

    hint.textContent =
      `Đủ ${N} chữ ✓`;


    hint.classList.remove("warn");

  }
  else{

    hint.textContent =
      `Đang thừa ${n - N} chữ`;


    hint.classList.add("warn");

  }

}

function showTestQuestion(){

  clearTestAnswerReveal();

  const w =
    testQuestions[testIndex];


  if(!w) return;


  testAnswered = false;


  lastGradedValue = null;


  lastGradedCorrect = false;


  document
    .getElementById("testNumber")
    .textContent =
      `Câu ${testIndex + 1} / ${testQuestions.length}`;


  /*
     ⭐ CHỈ HIỆN NGHĨA TIẾNG VIỆT
  */

  document
    .getElementById("testQuestion")
    .textContent =
      w.m;


  document
    .getElementById("testHint")
    .textContent =
      "✍️ Hãy nhập Hán tự tiếng Trung của nghĩa trên.";


  document
    .getElementById("testInput")
    .value = "";


  /* 🔲 Vẽ lại hàng ô mờ theo số chữ của câu mới */
  updateTestSlots();


  document
    .getElementById("testResult")
    .textContent = "";


  document
    .getElementById("score")
    .textContent =
      `Điểm hiện tại: ${getTestScorePercent()} / 100`;


  updateTestButtonState();
  saveLocalTestProgress();


  /* FIX6: tải sẵn tiếng của câu này + câu kế, mồi sẵn Audio */

  preloadTestTts();
  bindTestTtsPriming();


  /*
     Tự đưa con trỏ vào ô nhập
  */

  setTimeout(function(){

    const input =
      document.getElementById("testInput");


    if(input){

      input.focus();

    }

  },50);

}

function nextTest(){

  /*
     Không có bài
  */

  if(!testQuestions.length) return;


  /*
     Hết bài
  */

  if(testFinished) return;


  /*
     ⭐ Chưa trả lời thì không được sang câu khác
  */

  if(!testAnswered){

    const result =
      document.getElementById(
        "testResult"
      );


    result.textContent =
      "👉 Hãy trả lời câu này trước nhé!";


    result.style.color =
      "#d08a00";


    return;

  }


  /*
     ⭐ Chỉ đi về phía trước
     Không quay lại câu cũ
  */

  testIndex++;


  /*
     HẾT 10 CÂU
  */

  if(
    testIndex >=
    testQuestions.length
  ){

    finishTest();

    return;

  }


  /*
     Hiện câu tiếp theo
  */

  showTestQuestion();

}

function createTestButtons(){

  /*
     Không tạo lặp lại
  */

  if(
    document.getElementById(
      "testButtonsAuto"
    )
  ){

    updateTestWrongWordCount();

    updateTestButtonState();

    return;

  }


  const testSection =
    document.getElementById(
      "testSection"
    );


  if(!testSection) return;


  const box =
    document.createElement(
      "div"
    );


  box.id =
    "testButtonsAuto";


  box.innerHTML = `

    <div
      id="testWrongWordCount"
      style="
        margin:15px 0 10px;
        font-weight:700;
      ">
      ❌ Từ sai đã nhớ: 0
    </div>


    <div
      style="
        display:flex;
        gap:10px;
        flex-wrap:wrap;
        margin-top:10px;
      ">

      <button
        type="button"
        id="nextTestButton">
        ➡️ Câu tiếp
      </button>


      <button
        type="button"
        id="resetTestButton">
        🔄 Học lại từ đầu
      </button>
<button
  type="button"
  id="clearTestWrongWordsButton">
  🧹 Xóa từ sai đã nhớ
</button>

    </div>

  `;


  /*
     Đặt cuối khu vực TEST
  */

  testSection.appendChild(
    box
  );


  /*
     Nút CÂU TIẾP
  */

  document
    .getElementById(
      "nextTestButton"
    )
    .addEventListener(
      "click",
      function(){

        nextTest();

      }
    );


  /*
     Nút RESET
  */

  document
    .getElementById(
      "resetTestButton"
    )
    .addEventListener(
      "click",
      function(){

        resetTest();

      }
    );
document
  .getElementById(
    "clearTestWrongWordsButton"
  )
  .addEventListener(
    "click",
    function(){

      if(
        !confirm(
          "Anh có chắc muốn xóa toàn bộ các từ sai đã nhớ không?"
        )
      ){
        return;
      }

      clearTestWrongWords();

    }
  );

  updateTestWrongWordCount();

  updateTestButtonState();

}

function updateTestButtonState(){

  const nextButton =
    document.getElementById(
      "nextTestButton"
    );


  if(!nextButton) return;


  /*
     Hết bài
  */

  if(testFinished){

    nextButton.disabled = true;

    nextButton.textContent =
      "✅ Đã hoàn thành";

    return;

  }


  /*
     Chưa trả lời
  */

  if(!testAnswered){

    nextButton.disabled = true;

    nextButton.textContent =
      "➡️ Câu tiếp";

    return;

  }


  /*
     Đã trả lời
  */

  nextButton.disabled = false;


  /*
     Câu cuối
  */

  if(
    testIndex ===
    testQuestions.length - 1
  ){

    nextButton.textContent =
      "🏁 Xem kết quả";

  }

  else{

    nextButton.textContent =
      "➡️ Câu tiếp";

  }

}

function clearTestWrongWords(){

  testWrongWords = [];


  localStorage.removeItem(
    "wrongWords"
  );


  updateTestWrongWordCount();

}

function ttcAppearUnder(anchor, panel){
  if(!anchor || !panel) return;
  /* Panel phai nam trong #otter2PracticePanels (toan chieu ngang, duoi hang
     nut cua hub). Chen panel vao .otter2-practice-col-left (cot hep chua nut)
     lam hang hub cao vuot, day mascot cot phai xuong canh panel va panel bi
     bo hep theo cot trai — loi "Be khong lo" canh khu test. */
  var home = document.getElementById("otter2PracticePanels");
  if(home && panel.parentElement !== home){
    home.appendChild(panel);
  }
}


/* =========================================================
   ⌨️ PHÍM TẮT PANEL TEST — theo đúng hộp "💡 Giải thích"
   của panel (trước đây CHỈ có chữ hướng dẫn, không hề có
   handler nào được gắn — bấm Enter/Ctrl không chạy gì cả):
   · Enter trong ô nhập → Kiểm tra; ô đang trống → 🔊 Phát âm
   · Ctrl → 🔊 Phát âm (giống panel Luyện câu)
   · Space ngoài ô nhập → Câu tiếp
   ⚠️ Luôn bỏ qua phím khi IME đang chốt chữ Hán
   (event.isComposing / keyCode 229): Enter lúc đó là để
   chọn chữ Hán, đáp án chưa commit vào ô nhập — nếu chấm
   ngay lúc đó sẽ đọc trúng ô trống/chữ chưa chốt.
========================================================= */


/*
   Ô ĐÁP ÁN ĐÚNG — hiện PHÍA TRÊN ô nhập (theo yêu cầu của anh Huy 2026-11-29):
   chấm đúng là hiện ngay Hán tự đúng + Pinyin ở phía trên cho dễ nhìn.
*/

function showTestAnswerReveal(w){

  const el =
    document.getElementById("testAnswerReveal");


  if(!el || !w) return;


  el.innerHTML =
    "Đáp án đúng: <strong class=\"ttc-reveal-hanzi\">" + w.h + "</strong>" +
    (w.p ? " · Pinyin: <span class=\"ttc-reveal-pinyin\">" + w.p + "</span>" : "") +
    (w.v ? " · Hán Việt: <span class=\"ttc-reveal-hanviet\">[" + String(w.v).toUpperCase() + "]</span>" : "");

}


function clearTestAnswerReveal(){

  const el =
    document.getElementById("testAnswerReveal");


  if(el) el.innerHTML = "";

}


/*
   NÚT "⛶ TOÀN MÀN HÌNH" của panel Test — trước đây KHÔNG có handler nào
   gắn vào nút này nên bấm không có tác dụng ("bị liệt", anh Huy báo 2026-11-29).
   Gắn bằng delegation trên document nên nút có mặt lúc nào bấm cũng chạy.
*/

function bindTestFullscreen(){

  if(window.__ttcTestFsBound) return;


  window.__ttcTestFsBound = true;


  let testFullpageHome = null;


  function syncTestFullscreenButton(){

    const btn =
      document.getElementById("ttcTestFullscreenButton");


    const section =
      document.getElementById("testSection");


    if(!btn || !section) return;


    const on =
      section.classList.contains("ttc-test-fullpage");


    btn.setAttribute(
      "aria-pressed",
      on ? "true" : "false"
    );


    btn.textContent =
      on ? "⛶ Thu nhỏ" : "⛶ Toàn màn hình";

  }


  function setTestFullpage(on){

    const section =
      document.getElementById("testSection");


    if(!section) return;


    if(on){

      /*
         PORTAL panel ra document.body (giống cách màn Lộ trình xử lý
         fullscreen): panel nằm trong section màn hình có stacking
         context riêng nên z-index bị kẹt, header trang đè lên hàng
         tiêu đề + nút Thu nhỏ. Đưa ra body là thoát hẳn.
      */

      if(!testFullpageHome){

        testFullpageHome = {
          parent: section.parentNode,
          next: section.nextSibling
        };

      }


      document.body.appendChild(section);


      section.classList.add("ttc-test-fullpage");

    }
    else{

      section.classList.remove("ttc-test-fullpage");


      if(testFullpageHome && testFullpageHome.parent){

        if(
          testFullpageHome.next &&
          testFullpageHome.next.parentNode === testFullpageHome.parent
        ){

          testFullpageHome.parent.insertBefore(
            section,
            testFullpageHome.next
          );

        }
        else{

          testFullpageHome.parent.appendChild(section);

        }

      }

    }


    document.body.style.overflow =
      on ? "hidden" : "";


    syncTestFullscreenButton();

  }


  document.addEventListener(
    "click",
    function(event){

      const btn =
        event.target && event.target.closest
          ? event.target.closest("#ttcTestFullscreenButton")
          : null;


      if(!btn) return;


      const section =
        document.getElementById("testSection");


      if(!section) return;


      setTestFullpage(
        !section.classList.contains("ttc-test-fullpage")
      );

    }
  );


  document.addEventListener(
    "keydown",
    function(event){

      if(event.key !== "Escape") return;


      const section =
        document.getElementById("testSection");


      if(
        section &&
        section.classList.contains("ttc-test-fullpage")
      ){

        setTestFullpage(false);

      }

    }
  );

}


function bindTestKeyboard(){

  const input =
    document.getElementById("testInput");


  if(!input || input.dataset.ttcTestKeyboard) return;


  input.dataset.ttcTestKeyboard = "1";


  input.addEventListener(
    "keydown",
    function(event){

      if(event.isComposing || event.keyCode === 229) return;


      if(event.repeat) return;


      if(event.key !== "Enter") return;


      event.preventDefault();


      if(input.value.trim()){

        /*
           ĐÃ CHẤM + đáp án trong ô KHÔNG đổi so với lần chấm:
           Enter lần 2 = sang CÂU TIẾP (theo yêu cầu của anh Huy 2026-11-29).
           Đáp án đã SỬA thì vẫn đi đường checkTest() để chấm lại như cũ.
        */

        if(
          testAnswered &&
          !testFinished &&
          lastGradedValue !== null &&
          input.value.trim().replace(/\s+/g,"") === lastGradedValue
        ){

          nextTest();

        }
        else{

          checkTest();

        }

      }
      else{

        sayTestAnswer();

      }

    }
  );

}


document.addEventListener(
  "keydown",
  function(event){

    const section =
      document.getElementById("testSection");


    if(!section || section.classList.contains("hidden")) return;


    if(event.isComposing || event.keyCode === 229) return;


    if(event.repeat) return;


    /*
       CTRL → 🔊 PHÁT ÂM (đường của nút "🔊 Nghe")
    */

    if(event.key === "Control"){

      event.preventDefault();

      sayTestAnswer();

      return;

    }


    /*
       SPACE NGOÀI Ô NHẬP → CÂU TIẾP
       (đang gõ trong ô nhập/thảo văn bản thì Space
       vẫn gõ khoảng trắng bình thường)
    */

    if(event.code === "Space"){

      const active = document.activeElement;


      if(
        active &&
        (
          active.tagName === "INPUT" ||
          active.tagName === "TEXTAREA" ||
          active.tagName === "SELECT" ||
          active.isContentEditable
        )
      ){

        return;

      }


      event.preventDefault();

      nextTest();

    }

  },
  true
);


window.openVocabularyTestChooser = openVocabularyTestChooser;
window.startTest = startTest;
window.nextTest = nextTest;
window.checkTest = checkTest;
window.sayTestAnswer = sayTestAnswer;
window.resetTest = resetTest;
window.finishTest = finishTest;
window.createTestButtons = createTestButtons;
window.showTestQuestion = showTestQuestion;
window.clearTestWrongWords = clearTestWrongWords;
window.updateTestWrongWordCount = updateTestWrongWordCount;
window.saveTestProgress = saveTestProgress;
window.ttcAppearUnder = ttcAppearUnder;

