import jwt from "jsonwebtoken";

function unauthorized(res, message) {
  return res.status(401).json({ error: { message } });
}

// Korumalı rotalardan önce çalışır: "Bu isteği gönderen kim?"
// Başlık: Authorization: Bearer <token>
export function auth(req, res, next) {
  const header = req.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    return unauthorized(res, "Token is missing");
  }

  const token = header.slice("Bearer ".length).trim();
  try {
    // verify imzayı ve süreyi kontrol eder (decode etmez): bozuk, sahte, süresi dolmuş → hata
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload.sub) return unauthorized(res, "Token is invalid");
    req.user = { id: String(payload.sub) };
    next();
  } catch {
    return unauthorized(res, "Token is invalid or expired");
  }
}
