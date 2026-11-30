// api/tts.js — Cầu TTS cho thichtiengtrung.io.vn (voice round 8, 2026-11-30)
//
// VÌ SAO CÓ FILE NÀY: panel Test từ vựng + thẻ Học từ vựng gọi thẳng trạm
// TTS https://xucup.com/api/tts từ trình duyệt. Trạm đó chỉ cho phép CORS
// origin https://xucup.com, nên MỌI fetch từ thichtiengtrung.io.vn đều bị
// trình duyệt chặn -> hai khu này lặng lẽ rơi về giọng máy speechSynthesis
// (trên laptop Windows của anh Huy giọng máy bé tí dù bật max) — đây là
// gốc rễ thật của các báo "giọng bé" bấy lâu. Hàm serverless này (chạy
// trên Vercel, CÙNG origin với web nên không còn CORS) gọi trạm từ phía
// máy chủ rồi trả WAV về, đồng thời CHUẨN HOÁ ÂM LƯỢNG: file của trạm có
// RMS ≈ -22.5 dBFS (hơi nhỏ) nên PCM được nâng đỉnh lên -1 dBFS (khuếch
// đại tối đa x2.5, không bao giờ giảm, kẹp cứng chống vỡ tiếng).
// Khi nào trạm xucup cho phép thêm origin của web thì có thể bỏ cầu này.

const UPSTREAM = "https://xucup.com/api/tts";
const VOICE_RE = /^[A-Za-z][A-Za-z0-9_-]{0,31}$/;
const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

// Cache trong bộ nhớ của instance (trùng từ trong lúc instance còn ấm)
const memCache = new Map();
const MEM_CACHE_MAX = 200;

function normalizeWavPeak(buf) {
  try {
    if (!Buffer.isBuffer(buf) || buf.length < 44) return buf;
    if (buf.toString("ascii", 0, 4) !== "RIFF") return buf;
    if (buf.toString("ascii", 8, 12) !== "WAVE") return buf;
    let off = 12;
    let dataOff = -1;
    let dataLen = 0;
    let fmtOk = false;
    while (off + 8 <= buf.length) {
      const id = buf.toString("ascii", off, off + 4);
      const size = buf.readUInt32LE(off + 4);
      if (id === "fmt ") {
        fmtOk = buf.readUInt16LE(off + 8) === 1 && buf.readUInt16LE(off + 22) === 16;
      } else if (id === "data") {
        dataOff = off + 8;
        dataLen = Math.min(size, buf.length - dataOff);
        break;
      }
      off += 8 + size + (size % 2);
    }
    if (!fmtOk || dataOff < 0 || dataLen < 2) return buf;
    const n = Math.floor(dataLen / 2);
    let peak = 0;
    for (let i = 0; i < n; i++) {
      const v = buf.readInt16LE(dataOff + i * 2);
      const a = v < 0 ? -v : v;
      if (a > peak) peak = a;
    }
    if (peak < 1000) return buf; // gần như im lặng: giữ nguyên
    let gain = 29204 / peak; // đỉnh đích -1 dBFS
    if (gain <= 1.02) return buf;
    if (gain > 2.5) gain = 2.5;
    const out = Buffer.from(buf);
    for (let i = 0; i < n; i++) {
      let v = Math.round(out.readInt16LE(dataOff + i * 2) * gain);
      if (v > 32767) v = 32767;
      else if (v < -32768) v = -32768;
      out.writeInt16LE(v, dataOff + i * 2);
    }
    return out;
  } catch (e) {
    return buf;
  }
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch (e) {
      return null;
    }
  }
  // Dự phòng: tự đọc stream khi runtime chưa parse sẵn
  try {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    if (!chunks.length) return null;
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch (e) {
    return null;
  }
}

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  if (req.method !== "POST") {
    res.status(405).json({ error: { message: "Method not allowed" } });
    return;
  }

  const body = await readJsonBody(req);
  if (!body) {
    res.status(400).json({ error: { message: "Invalid JSON body" } });
    return;
  }
  const text = String(body.text || "").trim().slice(0, 300);
  if (!text) {
    res.status(400).json({ error: { message: "Missing text" } });
    return;
  }
  const voice = String(body.voice || "Kore");
  if (!VOICE_RE.test(voice)) {
    res.status(400).json({ error: { message: "Invalid voice" } });
    return;
  }
  const lang = String(body.lang || "zh");
  if (lang !== "zh" && lang !== "vi") {
    res.status(400).json({ error: { message: "Invalid lang" } });
    return;
  }

  const cacheKey = lang + "|" + voice + "|" + text;
  const cached = memCache.get(cacheKey);
  if (cached) {
    res.setHeader("Content-Type", "audio/wav");
    res.setHeader("Cache-Control", "public, max-age=604800");
    res.status(200).send(cached);
    return;
  }

  let up;
  try {
    up = await fetch(UPSTREAM, {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": BROWSER_UA },
      body: JSON.stringify({ text, voice, lang }),
      signal: AbortSignal.timeout(20000),
    });
  } catch (e) {
    res.status(502).json({ error: { message: "TTS upstream unreachable" } });
    return;
  }
  if (!up.ok) {
    res.status(502).json({ error: { message: "TTS upstream " + up.status } });
    return;
  }

  const raw = Buffer.from(await up.arrayBuffer());
  const audio = normalizeWavPeak(raw);

  if (memCache.size >= MEM_CACHE_MAX) {
    const firstKey = memCache.keys().next().value;
    if (firstKey) memCache.delete(firstKey);
  }
  memCache.set(cacheKey, audio);

  res.setHeader("Content-Type", up.headers.get("content-type") || "audio/wav");
  res.setHeader("Cache-Control", "public, max-age=604800");
  res.status(200).send(audio);
}
