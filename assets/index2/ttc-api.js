/**
 * ttc-api.js — client cho kho mới ttc-api (Cloudflare Workers + D1).
 * Phong cách frontend XuCup: script thuần, fetch trực tiếp, token JWT
 * giữ ở localStorage, gửi kèm "Authorization: Bearer <token>".
 *
 * Nạp TRƯỚC otter2-account.js. Phơi ra window.ttcApi:
 *   getToken() / setToken(t) / clearToken()
 *   signup(email, password, name) -> { token, user }   (tự lưu token)
 *   login(email, password)        -> { token, user }   (tự lưu token)
 *   logout()                      -> { ok: true }      (thu hồi phía server + xoá token local)
 *   me()                          -> user | null       (401 -> xoá token, trả null)
 *   premiumCheck()                -> { premium, subscription }
 *   paymentSubmit(plan, opts)     -> payment_requests row (có transfer_code)
 *   query({table, op, filters, rows, order, limit}) -> data
 *   examBoard(level, limit, offset) -> { ok, rows, has_more }  (bảng điểm thi cộng đồng, công khai)
 *
 * Mọi lỗi (trừ me() gặp 401) đều throw Error có thêm .status và .serverMessage
 * để tầng UI hiển thị đúng thông điệp của server.
 */
(function () {
  "use strict";

  var TTC_API_BASE = "https://ttc-api.aocongtu34.workers.dev";
  var TTC_TOKEN_KEY = "ttcApiTokenV1";

  function getToken() {
    try {
      return localStorage.getItem(TTC_TOKEN_KEY) || null;
    } catch (e) {
      return null;
    }
  }

  function setToken(token) {
    try {
      if (token) localStorage.setItem(TTC_TOKEN_KEY, token);
      else localStorage.removeItem(TTC_TOKEN_KEY);
    } catch (e) {}
  }

  function clearToken() {
    setToken(null);
  }

  function apiError(status, message) {
    var err = new Error(message || ("HTTP " + status));
    err.status = status;
    err.serverMessage = message || "";
    return err;
  }

  async function request(path, options) {
    options = options || {};
    var headers = { "Content-Type": "application/json" };
    var token = getToken();
    if (options.auth !== false && token) {
      headers["Authorization"] = "Bearer " + token;
    }
    var res;
    try {
      res = await fetch(TTC_API_BASE + path, {
        method: options.method || "GET",
        headers: headers,
        body: options.body != null ? JSON.stringify(options.body) : undefined
      });
    } catch (networkErr) {
      throw apiError(0, "Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.");
    }
    var payload = null;
    try {
      payload = await res.json();
    } catch (e) {}
    if (!res.ok) {
      var message =
        (payload && payload.error && payload.error.message) ||
        "Máy chủ trả lỗi " + res.status;
      throw apiError(res.status, message);
    }
    return payload ? payload.data : null;
  }

  async function signup(email, password, name) {
    var data = await request("/api/db/auth/signup", {
      method: "POST",
      auth: false,
      body: { email: email, password: password, name: name || undefined }
    });
    if (data && data.token) setToken(data.token);
    return data;
  }

  async function login(email, password) {
    var data = await request("/api/db/auth/login", {
      method: "POST",
      auth: false,
      body: { email: email, password: password }
    });
    if (data && data.token) setToken(data.token);
    return data;
  }

  async function logout() {
    try {
      return await request("/api/db/auth/logout", { method: "POST", body: {} });
    } finally {
      clearToken();
    }
  }

  async function me() {
    if (!getToken()) return null;
    try {
      var data = await request("/api/db/auth/me", { method: "GET" });
      return data ? data.user : null;
    } catch (e) {
      if (e && e.status === 401) {
        clearToken();
        return null;
      }
      throw e;
    }
  }

  async function premiumCheck() {
    return request("/api/db/premium/check", { method: "POST", body: {} });
  }

  /* plan: "50k" | "145k" | "280k" | "500k" (worker tự tra giá khi không gửi amount) */
  async function paymentSubmit(plan, opts) {
    opts = opts || {};
    var body = { plan: plan };
    if (opts.amount != null) body.amount = opts.amount;
    if (opts.note) body.note = opts.note;
    return request("/api/db/payment/submit", { method: "POST", body: body });
  }

  /* Bảng điểm thi cộng đồng: endpoint gộp công khai phía Worker
     (không cần JWT — khách cũng xem được như RPC cũ). Trả đúng hình
     dạng data của RPC ttc_exam_score_board cũ: { ok, rows:
     [{nickname, best_score, scale_max, attempts, pass_rate, rank}],
     has_more }. */
  async function examBoard(level, limit, offset) {
    return request("/api/db/exam/board", {
      method: "POST",
      auth: false,
      body: { level: level, limit: limit, offset: offset }
    });
  }

  async function query(q) {
    q = q || {};
    var body = { table: q.table, op: q.op || "select" };
    if (q.filters) body.filters = q.filters;
    if (q.rows) body.rows = q.rows;
    if (q.order) body.order = q.order;
    if (q.limit) body.limit = q.limit;
    return request("/api/db/rest/query", { method: "POST", body: body });
  }

  window.ttcApi = {
    baseUrl: TTC_API_BASE,
    tokenKey: TTC_TOKEN_KEY,
    getToken: getToken,
    setToken: setToken,
    clearToken: clearToken,
    signup: signup,
    login: login,
    logout: logout,
    me: me,
    premiumCheck: premiumCheck,
    paymentSubmit: paymentSubmit,
    examBoard: examBoard,
    query: query
  };
})();
