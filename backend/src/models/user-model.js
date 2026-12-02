import mongoose from "mongoose";

// Parola hiçbir zaman düz yazılmaz: sadece bcrypt hash'i (passwordHash) saklanır
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // unique: aynı e-postayla ikinci hesap yok; lowercase + trim: "Ayse@X.com " ile "ayse@x.com" aynı
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  {
    timestamps: true, // createdAt ve updatedAt kendiliğinden
    toJSON: {
      // res.json(user) her yerde bu ayardan geçer: hash ve __v yanıta sızmaz
      transform(doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Model adı "User" → MongoDB'de collection adı "users"
export const User = mongoose.model("User", userSchema);
