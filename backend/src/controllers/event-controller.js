import mongoose from "mongoose";
import { Event } from "../models/event-model.js";
import { todayStart } from "../utils/date.js";

// PATCH ile değiştirilemeyen alanlar
const KORUNAN_ALANLAR = ["_id", "owner", "createdAt", "updatedAt", "__v"];

// Aynı 404 yanıtı tek yerde
function notFound(res) {
  return res.status(404).json({ error: { message: "Event not found" } });
}

// Token geçerli ama etkinlik başkasının: "seni tanıyorum ama bu senin değil"
function forbidden(res) {
  return res.status(403).json({ error: { message: "You are not the owner of this event" } });
}

// owner bir ObjectId, req.user.id metin: === için ikisi de metne çevrilir
function isOwner(event, user) {
  return String(event.owner) === String(user.id);
}

// Schema kuralı (ValidationError) ya da yanlış tip (CastError, ör. tarih) → 400
function isBadRequest(err) {
  return err.name === "ValidationError" || err.name === "CastError";
}

// GET /events  (?search=atölye ve ?category=Atölye isteğe bağlı, ikisi birlikte de olur)
export async function getEvents(req, res, next) {
  try {
    const { category, search } = req.query;
    const filter = {};
    if (typeof category === "string" && category) filter.category = category;
    if (typeof search === "string" && search) {
      // ( * ? gibi işaretler regex'i bozmasın diye kaçırılır
      const guvenli = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: guvenli, $options: "i" }; // büyük/küçük harf fark etmez
    }
    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/upcoming  (bugün ve sonrası, en yakın önce)
export async function getUpcomingEvents(req, res, next) {
  try {
    const events = await Event.find({ date: { $gte: todayStart() } }).sort({ date: 1, time: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/:id
export async function getEventById(req, res, next) {
  try {
    // Biçimi yanlış id ("yok") için CastError → 500 yerine 404
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const event = await Event.findById(req.params.id);
    if (!event) return notFound(res);
    res.json(event);
  } catch (err) {
    next(err);
  }
}

// POST /events  (token gerekir; kurallar schema'da: title, category, date zorunlu)
export async function createEvent(req, res, next) {
  try {
    // Önce body, sonra owner: body'de sahte bir owner olsa bile token'daki kazanır
    const event = await Event.create({ ...(req.body ?? {}), owner: req.user.id });
    res.status(201).json(event);
  } catch (err) {
    if (isBadRequest(err)) {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}

// PATCH /events/:id  (sadece sahibi; sadece gönderilen alanlar değişir)
export async function updateEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);

    // Önce bul, sonra değiştir: yoksa 404, başkasınınsa 403
    const mevcut = await Event.findById(req.params.id);
    if (!mevcut) return notFound(res);
    if (!isOwner(mevcut, req.user)) return forbidden(res);

    const body = req.body ?? {};
    if (Object.keys(body).length === 0) {
      return res.status(400).json({ error: { message: "Body is empty" } });
    }

    const korunan = Object.keys(body).filter((k) => KORUNAN_ALANLAR.includes(k));
    if (korunan.length > 0) {
      return res
        .status(400)
        .json({ error: { message: `${korunan.join(", ")} cannot be changed` } });
    }

    const event = await Event.findByIdAndUpdate(req.params.id, body, {
      returnDocument: "after", // güncellenmiş kaydı döndür
      runValidators: true, // schema kuralları güncellemede de çalışsın
    });
    if (!event) return notFound(res);
    res.json(event);
  } catch (err) {
    if (isBadRequest(err)) {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}

// DELETE /events/:id  (sadece sahibi; silindi: 204, gövde yok)
export async function deleteEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const event = await Event.findById(req.params.id);
    if (!event) return notFound(res); // ikinci silme de buraya düşer
    if (!isOwner(event, req.user)) return forbidden(res);
    await event.deleteOne();
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
