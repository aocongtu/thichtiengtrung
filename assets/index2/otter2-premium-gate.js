/**
 * Otter2 Premium gate — ported from index1 WHITE HAT PREMIUM GATE V2.
 * Uses window.currentUser (set by otter2-account.js).
 * Does not load index1. No service_role key.
 * Phase 3b (2026-11-30): membership đọc qua window.ttcApi.premiumCheck()
 * (kho mới ttc-api) thay cho bảng memberships trên Supabase. Cửa sổ mở
 * Premium miễn phí (ttcOpenFreeNow) giữ nguyên tuyệt đối.
 */
(function () {
  "use strict";

  /* --- Im lặng trước tương tác đầu tiên (sửa 2026-11-17) ---
     BUG cũ: các module khác (vd otter2-vocab-roadmap draw() khi khôi phục
     cấp học đã lưu) gọi checkPremiumAccess() ngay lúc LOAD trang, khi chưa
     có bất kỳ thao tác nào của người dùng. Nhánh !currentUser khi đó mở
     form đăng nhập + alert(...) -> popup bật lên mỗi lần tải lại trang.
     Cơ chế mới: theo dõi tương tác thật đầu tiên (pointerdown / keydown /
     touchstart, capture). Trước tương tác đầu tiên, mọi lời gọi cổng bị
     chặn đều trả về false IM LẶNG (không alert, không mở form đăng nhập);
     logic cho phép (đã đăng nhập + premium / cấp free) vẫn chạy bình
     thường. Sau tương tác đầu tiên, hành vi giữ nguyên như cũ. */
  var __userInteracted = false;
  function __markInteracted() { __userInteracted = true; }
  (function () {
    var types = ["pointerdown", "keydown", "touchstart"];
    for (var i = 0; i < types.length; i++) {
      try { window.addEventListener(types[i], __markInteracted, { capture: true, passive: true }); } catch (e) {}
      try { document.addEventListener(types[i], __markInteracted, { capture: true, passive: true }); } catch (e) {}
    }
  })();
  window.__otter2HasUserInteracted = function () { return __userInteracted; };
  function __silentNow() { return !__userInteracted; }

  /* --- MỞ FREE CHỮA CHÁY (thêm 2026-11-26) ---
     Supabase bị khóa tới 5/12 nên không ai đăng nhập được: chủ web quyết
     định mở MIỄN PHÍ toàn bộ nội dung Premium cho mọi người tới HẾT ngày
     5/12/2026 giờ Việt Nam (mốc dưới = 2026-12-06T00:00:00+07:00). Sau mốc
     này hàm trả false và mọi logic cũ dưới đây chạy lại y nguyên. */
  /* MỞ FREE ĐỢT 2 (2026-12-14 ~21:53 JST, chủ web quyết "nay bỏ premium
     tạm thời"): Cloudflare hết hạn mức Workers miễn phí nên đăng nhập
     sập tới 09:00 JST 15/12 — mở toàn bộ Premium cho mọi người tới
     10:00 JST 15/12 (mốc dưới = 2026-12-15T01:00:00Z) để học viên không
     bị khóa ngoài cửa. Sau mốc này cổng Premium chạy lại y nguyên. */
  function ttcOpenFreeNow() { return Date.now() < Date.UTC(2026, 11, 15, 1, 0, 0); }

  function ttcMembershipRowIsPremium(row, nowMs) {
    if (!row) return false;
    if (String(row.status || "") !== "active") return false;
    var now =
      typeof nowMs === "number" && isFinite(nowMs) ? nowMs : Date.now();
    var plan = String(row.plan || "");
    var endRaw = row.end_date;

    if (plan === "lifetime") {
      if (endRaw == null || endRaw === "") return true;
      var endLife = new Date(endRaw).getTime();
      return !Number.isNaN(endLife) && endLife > now;
    }

    if (endRaw == null || endRaw === "") return false;
    var end = new Date(endRaw).getTime();
    return !Number.isNaN(end) && end > now;
  }

  /* Cache kết quả premiumCheck trong phiên trang (2026-12-15, rà soát
     hạn mức đợt 2): nhiều module gọi hasPremiumAccess() liên tiếp
     (vd Học từ vựng gọi checkPremiumAccess rồi refreshAccess ngay sau)
     khiến mỗi lần vào cấp học tốn 2 lượt premium/check. Cache 5 phút
     theo user id + gộp các lời gọi đồng thời thành 1 promise; tải lại
     trang là cache sạch, nên học viên vừa được duyệt Premium chỉ cần
     tải lại trang (hoặc chờ tối đa 5 phút) là cổng mở. */
  var __membershipCache = { userId: null, at: 0, value: false, promise: null };
  var MEMBERSHIP_CACHE_MS = 5 * 60 * 1000;
  window.__ttcPremiumCacheClear = function () {
    __membershipCache = { userId: null, at: 0, value: false, promise: null };
  };

  async function hasActiveMembership() {
    if (!window.currentUser || !window.ttcApi) return false;
    var uid = window.currentUser.id || window.currentUser.email || "";
    var now = Date.now();
    if (__membershipCache.userId === uid && now - __membershipCache.at < MEMBERSHIP_CACHE_MS) {
      return __membershipCache.value;
    }
    if (__membershipCache.promise && __membershipCache.userId === uid) {
      return __membershipCache.promise;
    }
    var p = fetchActiveMembership();
    __membershipCache = { userId: uid, at: now, value: false, promise: p };
    try {
      var v = await p;
      __membershipCache = { userId: uid, at: Date.now(), value: v, promise: null };
      return v;
    } catch (e) {
      __membershipCache = { userId: null, at: 0, value: false, promise: null };
      throw e;
    }
  }

  async function fetchActiveMembership() {
    try {
      /* Kho mới: server đã lọc sẵn subscription active + chưa hết hạn và
         trả { premium, subscription }. Map subscription về đúng dạng row
         cũ (end_date <- expires_at) để dùng lại ttcMembershipRowIsPremium
         kiểm tra thêm một lớp ở client. Mọi lỗi (kể cả 401 hết phiên)
         đều rơi xuống catch -> false: cổng KHÓA khi backend không xác
         nhận được (fail closed). */
      var res = await window.ttcApi.premiumCheck();
      if (!res) return false;
      if (res.subscription) {
        var row = {
          status: res.subscription.status,
          plan: res.subscription.plan,
          end_date: res.subscription.expires_at
        };
        return ttcMembershipRowIsPremium(row, Date.now());
      }
      return res.premium === true;
    } catch (e) {
      console.error("Otter2 membership check:", e);
      return false;
    }
  }

  async function checkFreeTrial() {
    /* GAP (Phase 3b): kho mới ttc-api CHƯA có endpoint tương đương RPC
       update_free_trial (dùng thử miễn phí theo thời gian). Trả về
       không-được-phép để cổng fail closed; hasPremiumAccess() khi đó chỉ
       còn dựa vào membership thật qua premiumCheck(). Khi Worker có
       endpoint trial, khôi phục logic cũ tại đây. */
    return { allowed: false, remaining: 0 };
  }

  async function hasPremiumAccess() {
    if (ttcOpenFreeNow()) return true; /* mở free chữa cháy: không gọi Supabase */
    if (!window.currentUser) return false;
    try {
      if (await hasActiveMembership()) return true;
    } catch (e) {
      console.error("Otter2 premium membership:", e);
    }
    try {
      var trial = await checkFreeTrial();
      return !!(trial && trial.allowed && Number(trial.remaining) > 0);
    } catch (e) {
      console.error("Otter2 premium trial:", e);
      return false;
    }
  }

  async function checkPremiumAccess(level) {
    if (ttcOpenFreeNow()) return true; /* mở free chữa cháy: không mở modal đăng nhập */
    var n = Number(level);
    if (!window.currentUser) {
      if (__silentNow()) return false; /* gọi lúc load trang: im lặng */
      if (typeof window.otter2AccountOpenLogin === "function") {
        window.otter2AccountOpenLogin();
      }
      alert(
        "🔒 Vui lòng đăng ký hoặc đăng nhập tài khoản trước.\n\n" +
          "Tài khoản miễn phí được xem từ vựng HSK 1–2."
      );
      return false;
    }
    if (n <= 2) return true;
    var allowed = await hasPremiumAccess();
    if (allowed) return true;
    if (__silentNow()) return false; /* gọi lúc load trang: im lặng */
    alert(
      "🔒 HSK " +
        n +
        " là nội dung Premium.\n\n" +
        "Tài khoản Free chỉ được xem từ vựng HSK 1–2.\n\n" +
        "Vui lòng đăng ký gói Premium để tiếp tục học."
    );
    return false;
  }

  async function checkPremiumFeature() {
    if (ttcOpenFreeNow()) return true; /* mở free chữa cháy: không mở modal đăng nhập */
    if (!window.currentUser) {
      if (__silentNow()) return false; /* gọi lúc load trang: im lặng */
      if (typeof window.otter2AccountOpenLogin === "function") {
        window.otter2AccountOpenLogin();
      }
      alert(
        "🔒 Tính năng Premium\n\n" +
          "Test và các chức năng luyện tập chỉ dành cho thành viên Premium.\n\n" +
          "Vui lòng đăng nhập hoặc đăng ký Premium."
      );
      return false;
    }
    var allowed = await hasPremiumAccess();
    if (allowed) return true;
    if (__silentNow()) return false; /* gọi lúc load trang: im lặng */
    alert(
      "💎 Tính năng Premium\n\n" +
        "Test và các chức năng luyện tập chỉ dành cho thành viên Premium.\n\n" +
        "Vui lòng đăng ký gói Premium để sử dụng."
    );
    return false;
  }

  window.ttcOpenFreeNow = ttcOpenFreeNow;
  window.ttcMembershipRowIsPremium = ttcMembershipRowIsPremium;
  window.hasActiveMembership = hasActiveMembership;
  window.checkFreeTrial = checkFreeTrial;
  window.hasPremiumAccess = hasPremiumAccess;
  window.checkPremiumAccess = checkPremiumAccess;
  window.checkPremiumFeature = checkPremiumFeature;

  window.getSupabaseClient = function () {
    return window.supabase || null;
  };
})();
