import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user-model.js";

// Kullanıcı yok da parola yanlış da aynı mesaj: kimin kayıtlı olduğu anlaşılmasın
const GIRIS_HATASI = "Invalid email or password";

function badRequest(res, message) {
  return res.status(400).json({ error: { message } });
}

// Metin değilse ya da boşsa "" döner; böylece eksik alan kontrolü tek yerde
function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

// POST /auth/register  { name, email, password } → 201 { _id, name, email }
export async function register(req, res, next) {
  try {
    const body = req.body ?? {};
    const name = text(body.name);
    const email = text(body.email).toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";

    if (!name || !email || !password) {
      return badRequest(res, "name, email and password are required");
    }
    if (password.length < 6) {
      return badRequest(res, "Password must be at least 6 characters");
    }

    // Aynı e-posta ikinci kez → 409 Conflict (400 değil)
    if (await User.findOne({ email })) {
      return res.status(409).json({ error: { message: "Email is already registered" } });
    }

    const passwordHash = await bcrypt.hash(password, 10); // await yoksa Promise yazılır
    const user = await User.create({ name, email, passwordHash });
    res.status(201).json(user); // toJSON passwordHash'i siler
  } catch (err) {
    // Aynı anda gelen iki kayıtta unique index yakalar
    if (err.code === 11000) {
      return res.status(409).json({ error: { message: "Email is already registered" } });
    }
    if (err.name === "ValidationError") return badRequest(res, err.message);
    next(err);
  }
}

// POST /auth/login  { email, password } → 200 { token, user }
export async function login(req, res, next) {
  try {
    const body = req.body ?? {};
    const email = text(body.email).toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";

    // Eksik e-posta da olmayan e-posta gibi: aynı 401, aynı mesaj
    const user = email ? await User.findOne({ email }) : null;
    if (!user) {
      return res.status(401).json({ error: { message: GIRIS_HATASI } });
    }
    // Hash'ler === ile karşılaştırılamaz (salt); compare true/false verir
    const dogru = await bcrypt.compare(password, user.passwordHash);
    if (!dogru) {
      return res.status(401).json({ error: { message: GIRIS_HATASI } });
    }

    // Payload'da sadece kullanıcının _id'si (sub); secret her zaman .env'den
    const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    });
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

// GET /auth/me  (auth middleware'inden sonra) → 200 { _id, name, email }
export async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    // Token geçerli ama kullanıcı silinmiş: artık tanımıyoruz
    if (!user) {
      return res.status(401).json({ error: { message: "User not found" } });
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
}
