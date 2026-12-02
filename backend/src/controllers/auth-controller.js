import bcrypt from "bcryptjs";
import { User } from "../models/user-model.js";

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
