/**
 * Otter2 VietQR — tự dựng mã VietQR ngay trên web (chuẩn NAPAS/EMVCo),
 * KHÔNG qua dịch vụ bên thứ ba: payload được tạo bằng JS thuần tại máy
 * khách, thư viện vẽ QR là otter2-qrcode.js (MIT, Kazuhiko Arase).
 * Tài khoản nhận: AGRIBANK (BIN 970405) · TRAN DINH HUY · 2310236222236.
 * Mã chứa sẵn số tiền + nội dung chuyển khoản (mã TTC-xxxx) của gói đang
 * chọn — khách quét bằng app ngân hàng là mọi ô tự điền, chỉ bấm xác nhận.
 */
(function () {
  "use strict";

  var BANK_BIN = "970405"; // AGRIBANK
  var ACCOUNT_NO = "2310236222236";
  var ACCOUNT_NAME = "TRAN DINH HUY";

  function tlv(id, value) {
    var v = String(value);
    return id + (v.length < 10 ? "0" : "") + v.length + v;
  }

  function crc16(str) {
    var crc = 0xffff;
    for (var i = 0; i < str.length; i++) {
      crc ^= str.charCodeAt(i) << 8;
      for (var b = 0; b < 8; b++) {
        crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
      }
    }
    var hex = crc.toString(16).toUpperCase();
    while (hex.length < 4) hex = "0" + hex;
    return hex;
  }

  function buildPayload(amount, info) {
    var mai =
      tlv("00", "A000000727") +
      tlv("01", tlv("00", BANK_BIN) + tlv("01", ACCOUNT_NO)) +
      tlv("02", "QRIBFTTA");
    var p = tlv("00", "01") + tlv("01", "12") + tlv("38", mai) + tlv("53", "704");
    if (amount) p += tlv("54", String(Math.round(amount)));
    p += tlv("58", "VN");
    if (info) p += tlv("62", tlv("08", String(info)));
    p += "6304";
    return p + crc16(p);
  }

  function drawQr(canvas, payload) {
    if (typeof window.qrcode !== "function") return false;
    var qr = window.qrcode(0, "M");
    qr.addData(payload);
    qr.make();
    var count = qr.getModuleCount();
    var quiet = 4;
    var total = count + quiet * 2;
    var size = canvas.width;
    var cell = Math.max(1, Math.floor(size / total));
    var drawn = cell * total;
    var off = Math.floor((size - drawn) / 2);
    var ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#000000";
    for (var r = 0; r < count; r++) {
      for (var c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(off + (c + quiet) * cell, off + (r + quiet) * cell, cell, cell);
        }
      }
    }
    return true;
  }

  function fmtMoney(n) {
    return Number(n || 0).toLocaleString("vi-VN") + " VNĐ";
  }

  function update(amount, code) {
    var card = document.getElementById("otter2VietQrCard");
    var canvas = document.getElementById("otter2VietQrCanvas");
    if (!card || !canvas) return;
    var payload = buildPayload(amount, code);
    if (!drawQr(canvas, payload)) {
      card.hidden = true;
      return;
    }
    canvas.setAttribute("data-payload", payload);
    var amt = document.getElementById("otter2VietQrAmount");
    if (amt) amt.textContent = fmtMoney(amount);
    var info = document.getElementById("otter2VietQrInfo");
    if (info) info.textContent = code || "";
    card.hidden = false;
  }

  function clear() {
    var card = document.getElementById("otter2VietQrCard");
    if (card) card.hidden = true;
  }

  function saveImage() {
    var canvas = document.getElementById("otter2VietQrCanvas");
    if (!canvas) return;
    try {
      var pad = 24;
      var out = document.createElement("canvas");
      out.width = canvas.width + pad * 2;
      out.height = canvas.height + pad * 2;
      var ctx = out.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.drawImage(canvas, pad, pad);
      var a = document.createElement("a");
      a.download = "vietqr-thich-tieng-trung.png";
      a.href = out.toDataURL("image/png");
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (e) {}
  }

  function bind() {
    var btn = document.getElementById("otter2VietQrSaveBtn");
    if (btn && !btn.__ttcBound) {
      btn.__ttcBound = true;
      btn.addEventListener("click", saveImage);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bind);
  } else {
    bind();
  }

  window.ttcVietQr = {
    buildPayload: buildPayload,
    update: update,
    clear: clear,
    ACCOUNT_NAME: ACCOUNT_NAME,
    ACCOUNT_NO: ACCOUNT_NO,
  };
})();
