/* otter2-push.js — "Từ vựng tận nơi": Web Push vocabulary for learners.
 * Production 2026-12-04 (owner-approved after the iPhone trial passed):
 * injects a 🔔 feature tile into the Khóa tự học card; tapping it opens a
 * panel where the learner picks HSK level (1–9, full 11,000-word bank) and
 * cadence, then subscribes. Words are pushed by the ttc-api worker cron to
 * the lock screen. Same API + localStorage key as /push-test.html so both
 * entry points share one subscription state per device. */
(function () {
  "use strict";
  var API = "https://ttc-api.aocongtu34.workers.dev";
  var VAPID = "BJT8nqWVU60NT8lSSPEqaRIkvtlEAxV65ccdnnJT5W-YPlvzttLFR0mu3MO72rwADS9V8FfMPiklzBVCL9i6lq4";
  var LS_KEY = "ttcPushEndpoint";

  var CSS = [
    "#ttcPushPanel{position:fixed;inset:0;z-index:240;background:#F7F8FA;color:#3C4756;",
    "font-family:-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;",
    "overflow-y:auto;-webkit-overflow-scrolling:touch;display:none}",
    "#ttcPushPanel.open{display:block}",
    ".ttc-push-head{position:sticky;top:0;background:#fff;border-bottom:1px solid #E3E8EF;",
    "display:flex;align-items:center;gap:10px;padding:12px 16px;z-index:2}",
    ".ttc-push-back{border:1px solid #E3E8EF;background:#fff;color:#16283F;border-radius:10px;",
    "font-size:15px;font-weight:700;padding:8px 14px;cursor:pointer}",
    ".ttc-push-title{color:#16283F;font-size:18px;font-weight:800;margin:0}",
    ".ttc-push-wrap{max-width:560px;margin:0 auto;padding:18px 16px 48px}",
    ".ttc-push-card{background:#fff;border:1px solid #E3E8EF;border-radius:18px;padding:20px;margin-bottom:16px}",
    ".ttc-push-card p{font-size:15px;line-height:1.6;margin:0 0 12px}",
    ".ttc-push-card label{display:block;font-size:14px;font-weight:600;color:#16283F;margin:14px 0 8px}",
    ".ttc-push-card select{width:100%;font-size:16px;padding:12px;border:1px solid #E3E8EF;border-radius:12px;background:#fff}",
    ".ttc-push-btn{display:block;width:100%;font-size:16px;font-weight:700;padding:14px;border:none;",
    "border-radius:12px;cursor:pointer;margin-top:10px}",
    ".ttc-push-primary{background:#F97316;color:#fff}",
    ".ttc-push-ghost{background:#fff;color:#16283F;border:1px solid #E3E8EF}",
    ".ttc-push-btn:disabled{opacity:.45;cursor:default}",
    "#ttcPushStatus{font-size:15px;line-height:1.6;padding:14px;border-radius:12px;background:#FFF7ED;",
    "border:1px solid #FDBA74;display:none;margin-top:12px}",
    ".ttc-push-note{font-size:14px;line-height:1.6;color:#64748B}"
  ].join("");

  function supported() {
    return ("serviceWorker" in navigator) && ("PushManager" in window) && ("Notification" in window);
  }
  function urlB64ToUint8Array(base64String) {
    var padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    var base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
    var raw = atob(base64);
    var arr = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
    return arr;
  }
  function currentSub() {
    return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); });
  }
  function defaultLevel() {
    var el = document.getElementById("otter2DashCourseLevel");
    var n = el ? parseInt(el.textContent, 10) : 1;
    return (n >= 1 && n <= 9) ? n : 1;
  }

  var panel = null, btnSub, btnTest, btnUnsub, selLevel, selInterval, statusEl;

  function say(msg) { if (statusEl) { statusEl.style.display = "block"; statusEl.textContent = msg; } }
  function refreshButtons(sub) {
    if (!btnSub) return;
    btnTest.disabled = !sub;
    btnUnsub.disabled = !sub;
    btnSub.textContent = sub ? "🔔 Đã bật — bấm để cập nhật lựa chọn" : "🔔 Bật thông báo từ vựng";
  }

  function buildPanel() {
    if (panel) return panel;
    var style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);

    panel = document.createElement("div");
    panel.id = "ttcPushPanel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Từ vựng tận nơi — thông báo đẩy từ vựng");

    var lvlOpts = "";
    for (var i = 1; i <= 9; i++) lvlOpts += '<option value="' + i + '">HSK ' + i + "</option>";
    var intOpts = [
      [1, "1 phút / 1 từ (học dồn)"], [5, "5 phút / 1 từ"], [10, "10 phút / 1 từ"],
      [15, "15 phút / 1 từ"], [30, "30 phút / 1 từ"], [60, "1 giờ / 1 từ"],
      [120, "2 giờ / 1 từ"], [240, "4 giờ / 1 từ"], [480, "8 giờ / 1 từ"]
    ].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === 60 ? " selected" : "") + ">" + o[1] + "</option>"; }).join("");

    panel.innerHTML =
      '<div class="ttc-push-head"><button type="button" class="ttc-push-back" id="ttcPushBack">← Quay lại</button>' +
      '<h2 class="ttc-push-title">🔔 Từ vựng tận nơi</h2></div>' +
      '<div class="ttc-push-wrap">' +
      '<div class="ttc-push-card">' +
      "<p>Bật một lần, web tự đẩy <b>từ mới lên màn hình khoá theo nhịp bạn tự chọn</b> — mở máy ra là học, không cần mở web. Đủ kho <b>11.000 từ HSK 1–9</b>, đi lần lượt theo đúng thứ tự lộ trình.</p>" +
      '<label for="ttcPushLevel">Cấp HSK của bạn</label><select id="ttcPushLevel">' + lvlOpts + "</select>" +
      '<label for="ttcPushInterval">Nhịp đẩy từ — bao lâu 1 từ?</label><select id="ttcPushInterval">' + intOpts + "</select>" +
      '<button type="button" class="ttc-push-btn ttc-push-primary" id="ttcPushSub">🔔 Bật thông báo từ vựng</button>' +
      '<button type="button" class="ttc-push-btn ttc-push-ghost" id="ttcPushTest" disabled>📩 Gửi thử 1 từ ngay</button>' +
      '<button type="button" class="ttc-push-btn ttc-push-ghost" id="ttcPushUnsub" disabled>Tắt thông báo</button>' +
      '<div id="ttcPushStatus"></div>' +
      "</div>" +
      '<div class="ttc-push-card"><p><b>📱 Trên iPhone cần 1 bước chuẩn bị:</b> Apple chỉ cho web gửi thông báo khi bạn mở web từ <b>biểu tượng ở Màn hình chính</b>: mở trang bằng Safari → nút <b>Chia sẻ</b> → <b>Thêm vào Màn hình chính</b> → chạm biểu tượng vừa tạo để mở lại → rồi mới vào đây bấm Bật. Trên Android và máy tính thì bấm bật luôn tại đây.</p></div>' +
      '<p class="ttc-push-note">Nhịp 1 phút/từ rất dày — điện thoại có thể tự giãn nhịp khi thông báo dồn quá nhiều; nhịp 5–15 phút là vùng dễ chịu nhất. Tắt bất cứ lúc nào bằng nút Tắt thông báo ở trên.</p>' +
      "</div>";
    document.body.appendChild(panel);

    btnSub = panel.querySelector("#ttcPushSub");
    btnTest = panel.querySelector("#ttcPushTest");
    btnUnsub = panel.querySelector("#ttcPushUnsub");
    selLevel = panel.querySelector("#ttcPushLevel");
    selInterval = panel.querySelector("#ttcPushInterval");
    statusEl = panel.querySelector("#ttcPushStatus");
    selLevel.value = String(defaultLevel());

    panel.querySelector("#ttcPushBack").addEventListener("click", closePanel);
    btnSub.addEventListener("click", onSubscribe);
    btnTest.addEventListener("click", onTestSend);
    btnUnsub.addEventListener("click", onUnsubscribe);

    if (!supported()) {
      say("Trình duyệt này chưa hỗ trợ thông báo web. Trên iPhone: hãy mở web từ biểu tượng ở Màn hình chính (xem hướng dẫn bên dưới) rồi thử lại.");
      btnSub.disabled = true;
    } else {
      currentSub().then(refreshButtons).catch(function () { /* state resolves on tap */ });
    }
    return panel;
  }

  function openPanel() {
    buildPanel();
    panel.classList.add("open");
    if (supported()) currentSub().then(refreshButtons).catch(function () {});
  }
  function closePanel() { if (panel) panel.classList.remove("open"); }

  function onSubscribe() {
    if (!supported()) { say("Thiết bị chưa sẵn sàng — xem hướng dẫn iPhone bên dưới."); return; }
    say("Đang xin quyền thông báo…");
    Notification.requestPermission().then(function (perm) {
      if (perm !== "granted") { say("Bạn chưa cho phép thông báo. Hãy cho phép trong cài đặt trình duyệt rồi bấm Bật lại."); return null; }
      return navigator.serviceWorker.ready;
    }).then(function (reg) {
      if (!reg) return null;
      return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64ToUint8Array(VAPID) });
    }).then(function (sub) {
      if (!sub) return;
      var json = sub.toJSON();
      return fetch(API + "/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: json.endpoint, keys: json.keys, level: parseInt(selLevel.value, 10), intervalMin: parseInt(selInterval.value, 10) })
      }).then(function (r) {
        if (!r.ok) throw new Error("server " + r.status);
        localStorage.setItem(LS_KEY, json.endpoint);
        refreshButtons(sub);
        say("✅ Đã bật! Web sẽ đẩy từ HSK" + selLevel.value + " lên màn hình khoá của bạn theo nhịp " + selInterval.options[selInterval.selectedIndex].text + ". Bấm “Gửi thử 1 từ ngay” để nhận liền một từ xem thử.");
      });
    }).catch(function (e) {
      say("Chưa bật được: " + (e && e.message ? e.message : e) + ". Trên iPhone nhớ mở web từ biểu tượng Màn hình chính nhé.");
    });
  }

  function onTestSend() {
    var endpoint = localStorage.getItem(LS_KEY);
    if (!endpoint) { say("Chưa có đăng ký trên máy này — bấm Bật thông báo trước."); return; }
    say("Đang gửi thử…");
    fetch(API + "/api/push/test-send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint: endpoint })
    }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok && res.j.data && res.j.data.ok) say("📩 Đã gửi! Nhìn lên màn hình khoá / thanh thông báo của bạn nhé.");
        else say("Máy chủ chưa gửi được (mã " + (res.j.data ? res.j.data.push_status : "?") + "). Thử lại sau ít phút.");
      })
      .catch(function (e) { say("Lỗi gửi thử: " + (e && e.message ? e.message : e)); });
  }

  function onUnsubscribe() {
    currentSub().then(function (sub) {
      var endpoint = localStorage.getItem(LS_KEY) || (sub && sub.endpoint);
      var p = sub ? sub.unsubscribe() : Promise.resolve();
      return p.then(function () {
        if (endpoint) {
          return fetch(API + "/api/push/unsubscribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ endpoint: endpoint })
          });
        }
      });
    }).then(function () {
      localStorage.removeItem(LS_KEY);
      refreshButtons(null);
      say("Đã tắt thông báo từ vựng. Khi nào muốn học tiếp, bấm Bật lại nhé.");
    }).catch(function (e) { say("Lỗi khi tắt: " + (e && e.message ? e.message : e)); });
  }

  /* Two entry points, one panel:
   * (1) the static #ttcPushTile in the Trình độ & kỹ năng skillgrid
   *     (visible at every width — the desktop home hides .otter2-feature-row);
   * (2) an injected tile in the course card's feature row, which only
   *     renders in the ≤1020px layout, beside the Bảng thành tích row. */
  function bindStaticTile() {
    var t = document.getElementById("ttcPushTile");
    if (!t) return false;
    if (!t.dataset.ttcPushBound) {
      t.dataset.ttcPushBound = "1";
      t.addEventListener("click", openPanel);
    }
    return true;
  }
  function injectMobileTile() {
    if (document.getElementById("ttcPushTileM")) return true;
    var row = document.querySelector(".otter2-dash-course .otter2-feature-row");
    if (!row) return false;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "otter2-feature";
    btn.id = "ttcPushTileM";
    btn.innerHTML = '<span class="otter2-ico">🔔</span><strong>Từ tận nơi</strong>';
    btn.addEventListener("click", openPanel);
    row.appendChild(btn);
    return true;
  }

  if (!bindStaticTile() || !injectMobileTile()) {
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      var done = bindStaticTile() && injectMobileTile();
      if (done || tries > 40) clearInterval(iv);
    }, 500);
  }
})();
