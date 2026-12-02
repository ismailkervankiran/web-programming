import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";

const PORT = process.env.PORT || 3000;

// Token'lar bu anahtarla imzalanır; yedek değer yok, yoksa sunucu açılmaz
if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET tanımlı değil: .env dosyasına ekleyin (.env.example'a bakın)");
  process.exit(1);
}

try {
  await connectDatabase();
  app.listen(PORT, () => console.log(`API: http://localhost:${PORT}`));
} catch (err) {
  console.error(`Bağlanılamadı: ${err.message}`);
  process.exit(1);
}
