# Kampüs Etkinlikleri — Backend (Express + MongoDB)

Etkinlikleri JSON olarak veren Express sunucusu. Sprint 8'den itibaren veri MongoDB'de (Mongoose ile) duruyor: sunucu kapanıp açılınca POST ile eklenen kayıtlar kaybolmuyor. Sprint 9'da tam CRUD (PATCH, DELETE), arama/filtre ve yaklaşan etkinlikler eklendi. Sprint 10'da kayıt, giriş ve JWT geldi: etkinlik yazma istekleri token ister, etkinliği yalnızca sahibi değiştirebilir. Sprint 11'de React arayüzü bu API'ye bağlandı; CORS yalnızca `CORS_ORIGIN` adresine izin veriyor.

## Çalıştırma

```bash
cd backend
npm install
cp .env.example .env   # sonra .env'de MONGODB_URI'yi kendi adresinle, JWT_SECRET'ı uzun rastgele bir değerle değiştir; CORS_ORIGIN frontend adresi
npm run seed           # 1 seed kullanıcısı + 6 örnek etkinlik, 2'si geçmiş tarihli (her çalıştırmada önce siler)
npm run dev            # http://localhost:3000 (node --watch ile)
npm start              # izlemeden çalıştırma
```

Sunucu önce veritabanına bağlanır, sonra portu dinler. Bağlantı başarılıysa terminalde `MongoDB bağlandı (Atlas): ...mongodb.net/kampus` ya da `(yerel): 127.0.0.1/kampus` yazar. Bağlantı adresi hiçbir zaman ekrana yazdırılmaz.

## Ortam değişkenleri

| Değişken | Örnek (`.env.example`) | Açıklama |
| --- | --- | --- |
| `PORT` | `3000` | Sunucunun dinlediği port; yoksa 3000. |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/kampus` | MongoDB bağlantı adresi. Gerçek değer (Atlas: `mongodb+srv://...mongodb.net/kampus`) sadece `.env`'de durur. |
| `JWT_SECRET` | `buraya-uzun-rastgele-bir-deger-yazin` | Token'ları imzalayan gizli anahtar. Yoksa sunucu açılmaz; kodda yedek değer yok. |
| `JWT_EXPIRES_IN` | `1h` | Token'ın geçerlilik süresi. Süresi dolan token 401 alır. |
| `CORS_ORIGIN` | `http://localhost:5173` | Tarayıcıda API'ye istek atmasına izin verilen tek adres (frontend). Harfi harfine eşleşmeli: sonunda `/` yok, `localhost` ile `127.0.0.1` farklı. Yoksa sunucu açılmaz (origin verilmezse `cors` her siteye izin verirdi). |

Rastgele secret üretmek için: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

`.env` GitHub'a gönderilmez (`.gitignore`). Gerçek Atlas adresi, şifresi ya da `JWT_SECRET` değeri kodda, README'de, `.env.example`'da veya Postman collection'ında yer almaz.

## REST sözleşmesi

| Method | Endpoint | Amaç | Başarılı | Hata | Durum |
| --- | --- | --- | --- | --- | --- |
| GET | `/health` | Sunucu ayakta mı | 200 | — | çalışıyor |
| GET | `/events` | Listeyi getir, tarihe göre sıralı | 200 | — | çalışıyor |
| GET | `/events?search=&category=` | Başlıkta ara (büyük/küçük harf duyarsız) ve/veya kategoriye göre süz | 200 | — | çalışıyor |
| GET | `/events/upcoming` | Bugün ve sonrası, tarihe göre sıralı (en yakın önce) | 200 | — | çalışıyor |
| GET | `/events/:id` | Tek etkinlik (`:id` = MongoDB `_id`) | 200 | 404 | çalışıyor |
| POST | `/events` | Yeni etkinlik (`title`, `category`, `date` zorunlu); **token gerekir**, `owner` token'dan gelir | 201 | 400, 401 | çalışıyor |
| PATCH | `/events/:id` | Sadece gönderilen alanları güncelle, güncel kaydı döndür; **token gerekir, sadece sahibi** | 200 | 400, 401, 403, 404 | çalışıyor |
| DELETE | `/events/:id` | Sil, yanıt gövdesi yok; **token gerekir, sadece sahibi** | 204 | 401, 403, 404 | çalışıyor |
| POST | `/auth/register` | Kayıt: `{ name, email, password }` → `{ _id, name, email }` | 201 | 400, 409 | çalışıyor |
| POST | `/auth/login` | Giriş: `{ email, password }` → `{ token, user }` | 200 | 401 | çalışıyor |
| GET | `/auth/me` | Token'ın sahibi; **token gerekir** | 200 | 401 | çalışıyor |

Status code'lar: 200 tamam · 201 oluşturuldu · 204 içerik yok · 400 eksik/yanlış veri · 401 seni tanımıyorum (token yok/geçersiz) · 403 tanıyorum ama bu senin değil · 404 bulunamadı · 409 çakışma (aynı e-posta) · 500 beklenmeyen sunucu hatası.

GET istekleri token istemez. Korumalı isteklerde başlık: `Authorization: Bearer <token>`.

Bütün hatalar aynı biçimde döner:

```json
{ "error": { "message": "Event not found" } }
```

- `/events/yok` gibi biçimi yanlış bir id de, biçimi doğru ama kaydı olmayan ya da silinmiş bir id de her endpoint'te **404** döner (500 değil).
- Schema kuralına uymayan POST ya da PATCH (eksik alan, listede olmayan kategori, 3 harften kısa başlık, `GG-AA-YYYY` olmayan tarih) **400** döner.
- PATCH'te boş body (`Body is empty`) ve `_id`, `owner`, `createdAt`, `updatedAt`, `__v` değiştirme denemesi (`owner cannot be changed`) **400** döner.
- `/upcoming` route'u `/:id`'den önce yazıldı; yoksa Express "upcoming"i id sanar ve 404 döner.
- Aramadaki `( * ?` gibi işaretler regex'e konmadan önce kaçırılır; `?search=(` 500 değil boş liste verir.
- Beklenmeyen bir hata sunucuyu durdurmaz: yanıt `500 · Server error`, ayrıntı sadece terminalde.

## Kimlik ve yetki (Sprint 10)

- **Kayıt:** `name`, `email`, `password` zorunlu (eksikse 400), parola en az 6 karakter (kısaysa 400), aynı e-posta ikinci kez 409. Parola `bcryptjs` ile hash'lenir; veritabanında sadece `passwordHash` durur.
- **Giriş:** Parola `bcrypt.compare` ile kontrol edilir. Olmayan e-posta ve yanlış parola aynı kod (401) ve aynı mesajla (`Invalid email or password`) döner; böylece kimin kayıtlı olduğu anlaşılmaz. Başarılıysa `jsonwebtoken` ile imzalı bir token verilir; payload'da sadece kullanıcının `_id`'si (`sub`) ve son geçerlilik zamanı vardır.
- **Middleware (`src/middleware/auth.js`):** `Authorization` başlığı `Bearer ` ile başlamıyorsa 401. Token `jwt.verify` ile doğrulanır (`decode` değil): bozuk, başka secret'la imzalanmış ya da süresi dolmuş token 401 alır. Geçerliyse `req.user = { id }`.
- **Sahiplik:** Etkinliğin `owner`'ı body'den değil token'dan gelir; body'de başka bir `owner` yazılsa bile sayılmaz. PATCH ve DELETE'te önce etkinlik bulunur (yoksa 404), sonra `owner` ile `req.user.id` metin olarak karşılaştırılır (farklıysa 403), sonra işlem yapılır.
- **Gizlilik:** User modelindeki `toJSON` ayarı `passwordHash` ve `__v`'yi her yanıttan siler (register, login, `/auth/me`).

## Veri modeli (`src/models/event-model.js`)

| Alan | Tip | Kural |
| --- | --- | --- |
| `title` | String | zorunlu, `trim`, 3–100 karakter |
| `category` | String | zorunlu, `Seminer` · `Atölye` · `Söyleşi` · `Yarışma` |
| `capacity` | Number | en az 0, varsayılan 0 |
| `date` | Date | zorunlu; API'de `GG-AA-YYYY` ("15-10-2026"), veritabanında `Date` (`set: parseDate`, `get: formatDate`, `toJSON: { getters: true }`) |
| `time` | String | varsayılan `""` |
| `location` | String | `trim`, varsayılan `""` |
| `description` | String | `trim`, en çok 500 karakter |
| `owner` | ObjectId (`ref: "User"`) | zorunlu; etkinliği oluşturan kullanıcının `_id`'si, token'dan gelir |
| `_id`, `createdAt`, `updatedAt` | — | MongoDB ve `timestamps` kendiliğinden ekler |

### User (`src/models/user-model.js`)

| Alan | Tip | Kural |
| --- | --- | --- |
| `name` | String | zorunlu, `trim` |
| `email` | String | zorunlu, `unique`, `lowercase`, `trim` |
| `passwordHash` | String | zorunlu; bcrypt hash'i, hiçbir yanıtta görünmez |
| `_id`, `createdAt`, `updatedAt` | — | MongoDB ve `timestamps` kendiliğinden ekler |

## Dosyalar

| Dosya | İşi |
| --- | --- |
| `src/app.js` | Express uygulaması, middleware (`cors({ origin: CORS_ORIGIN })`, `express.json`), `/health`, route'lar, 404 ve hata middleware'i |
| `src/server.js` | `.env`'i okur, `JWT_SECRET` ya da `CORS_ORIGIN` yoksa durur, önce veritabanına bağlanır, sonra portu dinler |
| `src/middleware/auth.js` | `Authorization: Bearer <token>` başlığını doğrular, `req.user.id`'yi doldurur |
| `src/models/user-model.js` | User schema'sı ve modeli |
| `src/controllers/auth-controller.js` | `register`, `login`, `me` |
| `src/routes/auth-routes.js` | `/auth/register`, `/auth/login`, `/auth/me` |
| `src/config/database.js` | `MONGODB_URI` ile MongoDB bağlantısı |
| `src/utils/date.js` | `parseDate` ("15-10-2026" → Date), `formatDate` (Date → "15-10-2026"), `todayStart` |
| `src/models/event-model.js` | Event schema'sı ve modeli |
| `src/routes/event-routes.js` | Hangi adres hangi fonksiyona gider (`/upcoming` önce, `/:id` sonra) |
| `src/controllers/event-controller.js` | `find`, `findById`, `create`, `findByIdAndUpdate`, `findByIdAndDelete` ile isteği işler |
| `src/data/seed-events.js` | 6 örnek etkinlik (id'siz, 2'si geçmiş tarihli) |
| `src/seed.js` | `npm run seed`: etkinlikleri ve kullanıcıları siler, seed kullanıcısını (rastgele parolanın hash'iyle) oluşturur, 6 etkinliği ona bağlar |
| `requests/kampus-api.json` | Postman collection (v2.1): 27 test isteği |
| `requests/run-results.json` | Ders collection'ının (`webdersi.vercel.app/test.json`) Sprint 9 newman sonucu: 18 istek, 45 test, 0 hata |

## Test istekleri (`requests/kampus-api.json`)

27 istek, 57 test. Backend açıkken: `newman run requests/kampus-api.json`

| # | İstek | Beklenen |
| --- | --- | --- |
| 1–5 | `GET /health`, `/events`, `/events/:id`, `/events/upcoming`, `/events?search=git` (token'sız) | 200 · okuma serbest |
| 6 | `POST /auth/register` (A) | 201 · `_id`, `name`, `email`; `passwordHash` yok |
| 7 | `POST /auth/register` (aynı e-posta) | 409 |
| 8 | `POST /auth/register` (parola eksik) | 400 |
| 9 | `POST /auth/register` (B) | 201 |
| 10–11 | `POST /auth/login` (A, B) | 200 · `{ token, user }`; token'lar `tokenA`, `tokenB` değişkenine |
| 12–13 | `POST /auth/login` (yanlış parola, olmayan e-posta) | 401 · ikisinde aynı mesaj |
| 14 | `GET /auth/me` (A'nın token'ı) | 200 · A |
| 15–17 | `GET /auth/me` (token'sız, bozuk token, Bearer'sız) | 401 |
| 18 | `POST /events` (token'sız) | 401 |
| 19 | `POST /events` (A; body'de `owner`: B'nin id'si) | 201 · `owner` = A |
| 20–21 | `PATCH`, `DELETE /events/:id` (B'nin token'ı) | 403 |
| 22 | `PATCH /events/:id` (A) | 200 |
| 23 | `PATCH /events/:id` `{ "owner": ... }` | 400 |
| 24 | `PATCH` seed etkinliği (A) | 403 |
| 25 | `DELETE /events/:id` (token'sız) | 401 |
| 26–27 | `DELETE /events/:id` (A), tekrar | 204, sonra 404 |

Her çalıştırmada A ve B için yeni e-posta üretilir (pre-request), A'nın etkinliği sonunda silinir; seed verisi bozulmaz, collection tekrar tekrar çalıştırılabilir. Koleksiyonda gerçek token ya da secret yoktur; token'lar çalışma sırasında değişkene yazılır.

Kalıcılık testi: `npm run seed` → `npm run dev` → kayıt, giriş, `POST /events` → sunucuyu Ctrl+C ile durdur → tekrar `npm run dev` → `GET /events` 7 kayıt, aynı token ile `GET /auth/me` hâlâ 200.
