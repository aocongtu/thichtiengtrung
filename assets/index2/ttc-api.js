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
 *   vocabMemoryRecord({lemma_id, hsk_level, mode, result, client_event_id})
 *                          -> { ok, memory } | { ok: false, status: "duplicate" }  (SRS từng từ, cần JWT)
 *   vocabMemoryState(hskLevel?) -> { rows }  (toàn bộ dòng SRS của mình, cần JWT)
 *   achievementBoard(level, limit, offset) -> { ok, rows, has_more }  (bảng thành tích HSK, công khai)
 *   wordCommentsList(vocabKey, limit, offset) -> { rows: [{id, name, body, like_count,
 *                          dislike_count, created_at, my_reaction}], has_more }
 *                          (Góp ý theo từng từ — ĐỌC CÔNG KHAI, khách chưa đăng nhập
 *                          vẫn đọc được; có token thì gửi kèm để server điền my_reaction)
 *   wordCommentCreate({vocab_key, hsk_level, hanzi, body}) -> dòng vừa tạo (cần JWT)
 *   wordCommentReact(commentId, kind) -> { like_count, dislike_count, my_reaction }
 *                          (kind: "like" | "dislike" | null = rút phản ứng; cần JWT)
 *   wordCommentReport(commentId) -> { report_count, status }  (báo cáo kiểm duyệt; cần JWT)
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
    if (typeof clearMeCache === "function") clearMeCache();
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

  async function forgotPassword(email) {
    return request("/api/db/auth/forgot", {
      method: "POST",
      auth: false,
      body: { email: email }
    });
  }

  async function resetPassword(token, password) {
    return request("/api/db/auth/reset", {
      method: "POST",
      auth: false,
      body: { token: token, password: password }
    });
  }

  async function logout() {
    try {
      return await request("/api/db/auth/logout", { method: "POST", body: {} });
    } finally {
      clearToken();
    }
  }

  /* Memoize me() trong phiên trang (2026-12-15, rà soát hạn mức đợt 2):
     account boot và chat init cùng gọi me() lúc tải trang -> 2 lượt
     /auth/me trùng nhau. Cache promise theo token hiện tại; đăng nhập/
     đăng xuất/401 đều xoá cache nên không bao giờ trả user cũ. */
  var __meCache = { token: null, promise: null };
  function clearMeCache() { __meCache = { token: null, promise: null }; }

  async function me() {
    var token = getToken();
    if (!token) return null;
    if (__meCache.promise && __meCache.token === token) return __meCache.promise;
    var p = (async function () {
      try {
        var data = await request("/api/db/auth/me", { method: "GET" });
        return data ? data.user : null;
      } catch (e) {
        if (e && e.status === 401) {
          clearToken();
          clearMeCache();
          return null;
        }
        clearMeCache();
        throw e;
      }
    })();
    __meCache = { token: token, promise: p };
    return p;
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

  /* Bộ nhớ từ vựng SRS (Phase 4b): thay RPC Supabase
     ttc_vocab_memory_record. Worker chống trùng theo client_event_id
     và tự tính stability/status/next_review_at. Trả data nguyên hình
     RPC cũ: { ok: true, memory: <dòng> } hoặc
     { ok: false, status: "duplicate" } khi sự kiện đã tính rồi. */
  async function vocabMemoryRecord(evt) {
    evt = evt || {};
    return request("/api/db/vocab-memory/record", {
      method: "POST",
      body: {
        lemma_id: evt.lemma_id,
        hsk_level: evt.hsk_level,
        mode: evt.mode,
        result: evt.result,
        client_event_id: evt.client_event_id
      }
    });
  }

  /* Đọc toàn bộ dòng SRS của chính học viên (thay select trực tiếp
     bảng ttc_vocab_memory dưới RLS). hskLevel bỏ trống = mọi cấp. */
  async function vocabMemoryState(hskLevel) {
    var body = {};
    if (hskLevel != null) body.hsk_level = hskLevel;
    return request("/api/db/vocab-memory/state", { method: "POST", body: body });
  }

  /* Bảng thành tích HSK: endpoint gộp công khai phía Worker (không
     cần JWT — khách cũng xem được như RPC cũ). Trả đúng hình dạng
     data của RPC ttc_hsk_achievement_board cũ: { ok, rows:
     [{rank, nickname, hsk_level, words_mastered, xp}], has_more }. */
  async function achievementBoard(level, limit, offset) {
    return request("/api/db/achievements/board", {
      method: "POST",
      auth: false,
      body: { level: level, limit: limit, offset: offset }
    });
  }

  /* Góp ý theo từng từ (Đợt 0 kho từ giàu): vocab_key = entry_id của từ.
     ĐỌC LÀ CÔNG KHAI cho mọi người (luật TRA CỨU miễn phí của anh Huy,
     2026-11-30) — vì vậy list KHÔNG đặt auth:false: request() sẽ tự gửi
     kèm token khi học viên đã đăng nhập (để server điền my_reaction),
     và vẫn chạy bình thường khi chưa có token. Ba hàm ghi (create /
     react / report) cần JWT — server trả 401 khi chưa đăng nhập, tầng
     UI thấy vậy thì mời đăng nhập bằng module tài khoản của web. */
  async function wordCommentsList(vocabKey, limit, offset) {
    return request("/api/db/word-comments/list", {
      method: "POST",
      body: { vocab_key: vocabKey, limit: limit, offset: offset }
    });
  }

  async function wordCommentCreate(input) {
    input = input || {};
    return request("/api/db/word-comments/create", {
      method: "POST",
      body: {
        vocab_key: input.vocab_key,
        hsk_level: input.hsk_level,
        hanzi: input.hanzi,
        body: input.body
      }
    });
  }

  /* kind: "like" | "dislike" | null (null = rút phản ứng đã bấm). */
  async function wordCommentReact(commentId, kind) {
    return request("/api/db/word-comments/react", {
      method: "POST",
      body: { comment_id: commentId, kind: kind == null ? null : kind }
    });
  }

  async function wordCommentReport(commentId) {
    return request("/api/db/word-comments/report", {
      method: "POST",
      body: { comment_id: commentId }
    });
  }

  /* Chat Online (2026-12-07): lớp dữ liệu mới trên ttc-api + D1/R2,
     thay toàn bộ backend Supabase cũ của otter2-chat.js. chatRequest là
     request() thô (hỗ trợ query string + GET) dành riêng cho /api/chat/*;
     chatUpload gửi multipart (request() thường ép JSON nên không dùng
     chung được). Cả hai đều tự gắn JWT như request(). */
  async function chatRequest(path, options) {
    return request(path, options || {});
  }

  async function chatUpload(file, roomSlug) {
    var headers = {};
    var token = getToken();
    if (token) headers["Authorization"] = "Bearer " + token;
    var form = new FormData();
    form.append("file", file, file && file.name ? file.name : "file");
    if (roomSlug) form.append("room", roomSlug);
    var res;
    try {
      res = await fetch(TTC_API_BASE + "/api/chat/upload", {
        method: "POST",
        headers: headers,
        body: form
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

  async function query(q) {
    q = q || {};
    var body = { table: q.table, op: q.op || "select" };
    if (q.filters) body.filters = q.filters;
    if (q.rows) body.rows = q.rows;
    if (q.order) body.order = q.order;
    if (q.limit) body.limit = q.limit;
    return request("/api/db/rest/query", { method: "POST", body: body });
  }

  /* Bảng xếp hạng GAME từng cột mốc "Chinh phục từ vựng" (2026-12-12):
     ghi kết quả cần JWT; đọc bảng công khai, có token thì server kèm
     hạng của chính người xem. */
  async function gameResultSubmit(input) {
    return request("/api/db/game/result", { method: "POST", body: input || {} });
  }
  async function gameNodeBoard(level, kind, nodeIndex) {
    return request("/api/db/game/board", {
      method: "POST",
      body: { level: level, kind: kind, node_index: nodeIndex }
    });
  }
  async function gameHotBoards() {
    return request("/api/db/game/hot", { method: "POST", auth: false, body: {} });
  }

  window.ttcApi = {
    baseUrl: TTC_API_BASE,
    tokenKey: TTC_TOKEN_KEY,
    getToken: getToken,
    setToken: setToken,
    clearToken: clearToken,
    signup: signup,
    login: login,
    forgotPassword: forgotPassword,
    resetPassword: resetPassword,
    logout: logout,
    me: me,
    premiumCheck: premiumCheck,
    paymentSubmit: paymentSubmit,
    examBoard: examBoard,
    vocabMemoryRecord: vocabMemoryRecord,
    vocabMemoryState: vocabMemoryState,
    achievementBoard: achievementBoard,
    gameResultSubmit: gameResultSubmit,
    gameNodeBoard: gameNodeBoard,
    gameHotBoards: gameHotBoards,
    wordCommentsList: wordCommentsList,
    wordCommentCreate: wordCommentCreate,
    wordCommentReact: wordCommentReact,
    wordCommentReport: wordCommentReport,
    chatRequest: chatRequest,
    chatUpload: chatUpload,
    query: query
  };
})();
