import mongoose from "mongoose";
import { formatDate, parseDate } from "../utils/date.js";

// Kurallar schema'da: kural dışı kayıt veritabanına girmez
const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
    category: {
      type: String,
      required: true,
      enum: ["Seminer", "Atölye", "Söyleşi", "Yarışma"],
    },
    capacity: { type: Number, min: 0, default: 0 },
    // Gelen "GG-AA-YYYY" Date olarak saklanır, yanıtta yine "GG-AA-YYYY" döner
    date: { type: Date, required: true, set: parseDate, get: formatDate },
    time: { type: String, default: "" },
    location: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    // Etkinliği oluşturan kullanıcının _id'si; body'den değil token'dan gelir
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: true, // createdAt ve updatedAt kendiliğinden
    toJSON: { getters: true }, // JSON yanıtında date getter'ı çalışsın
    id: false, // getters açıkken fazladan "id" alanı eklenmesin
  }
);

// Model adı "Event" → MongoDB'de collection adı "events"
export const Event = mongoose.model("Event", eventSchema);
