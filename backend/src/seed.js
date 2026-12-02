import "dotenv/config";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

// Önce sil, sonra ekle: kaç kez çalışırsa çalışsın 1 seed kullanıcısı ve 6 etkinlik kalır
await connectDatabase();
await Event.deleteMany({});
await User.deleteMany({}); // silinmezse ikinci çalıştırmada aynı e-posta unique hatası verir

// Örnek etkinliklerin sahibi. Parolası rastgele, kimse bilmiyor; veritabanında sadece hash'i durur.
const passwordHash = await bcrypt.hash(randomBytes(24).toString("hex"), 10);
const seedUser = await User.create({
  name: "Seed Kullanıcısı",
  email: "seed@kampus.local",
  passwordHash,
});

const created = await Event.insertMany(seedEvents.map((e) => ({ ...e, owner: seedUser._id })));
console.log(`1 seed kullanıcısı, ${created.length} etkinlik eklendi`);
await mongoose.disconnect();
