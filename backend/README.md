# Kampüs Etkinlikleri — Backend (Express + MongoDB)

Etkinlikleri JSON olarak veren Express sunucusu. Sprint 8'den itibaren veri MongoDB'de (Mongoose ile) duruyor: sunucu kapanıp açılınca POST ile eklenen kayıtlar kaybolmuyor. Sprint 9'da tam CRUD (PATCH, DELETE), arama/filtre ve yaklaşan etkinlikler eklendi.

## Çalıştırma

```bash
cd backend
npm install
cp .env.example .env   # sonra .env'de MONGODB_URI'yi kendi adresinle değiştir
npm run seed           # veritabanına 6 örnek etkinlik, 2'si geçmiş tarihli (her çalıştırmada önce siler, yine 6 kayıt)
npm run dev            # http://localhost:3000 (node --watch ile)
npm start              # izlemeden çalıştırma
```

Sunucu önce veritabanına bağlanır, sonra portu dinler. Bağlantı başarılıysa terminalde `MongoDB bağlandı (Atlas): ...mongodb.net/kampus` ya da `(yerel): 127.0.0.1/kampus` yazar. Bağlantı adresi hiçbir zaman ekrana yazdırılmaz.

## Ortam değişkenleri

| Değişken | Örnek (`.env.example`) | Açıklama |
| --- | --- | --- |
| `PORT` | `3000` | Sunucunun dinlediği port; yoksa 3000. |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/kampus` | MongoDB bağlantı adresi. Gerçek değer (Atlas: `mongodb+srv://...mongodb.net/kampus`) sadece `.env`'de durur. |

`.env` GitHub'a gönderilmez (`.gitignore`). Gerçek Atlas adresi ya da şifresi kodda, README'de, `.env.example`'da veya Postman collection'ında yer almaz.

## REST sözleşmesi

| Method | Endpoint | Amaç | Başarılı | Hata | Durum |
| --- | --- | --- | --- | --- | --- |
| GET | `/health` | Sunucu ayakta mı | 200 | — | çalışıyor |
| GET | `/events` | Listeyi getir, tarihe göre sıralı | 200 | — | çalışıyor |
| GET | `/events?search=&category=` | Başlıkta ara (büyük/küçük harf duyarsız) ve/veya kategoriye göre süz | 200 | — | çalışıyor |
| GET | `/events/upcoming` | Bugün ve sonrası, tarihe göre sıralı (en yakın önce) | 200 | — | çalışıyor |
| GET | `/events/:id` | Tek etkinlik (`:id` = MongoDB `_id`) | 200 | 404 | çalışıyor |
| POST | `/events` | Yeni etkinlik (`title`, `category`, `date` zorunlu) | 201 | 400 | çalışıyor |
| PATCH | `/events/:id` | Sadece gönderilen alanları güncelle, güncel kaydı döndür | 200 | 400, 404 | çalışıyor |
| DELETE | `/events/:id` | Sil, yanıt gövdesi yok | 204 | 404 | çalışıyor |

Status code'lar: 200 tamam · 201 oluşturuldu · 204 içerik yok · 400 eksik/yanlış veri · 404 bulunamadı · 500 beklenmeyen sunucu hatası.

Bütün hatalar aynı biçimde döner:

```json
{ "error": { "message": "Event not found" } }
```

- `/events/yok` gibi biçimi yanlış bir id de, biçimi doğru ama kaydı olmayan ya da silinmiş bir id de her endpoint'te **404** döner (500 değil).
- Schema kuralına uymayan POST ya da PATCH (eksik alan, listede olmayan kategori, 3 harften kısa başlık, `GG-AA-YYYY` olmayan tarih) **400** döner.
- PATCH'te boş body (`Body is empty`) ve `_id`, `createdAt`, `updatedAt`, `__v` değiştirme denemesi (`_id cannot be changed`) **400** döner.
- `/upcoming` route'u `/:id`'den önce yazıldı; yoksa Express "upcoming"i id sanar ve 404 döner.
- Aramadaki `( * ?` gibi işaretler regex'e konmadan önce kaçırılır; `?search=(` 500 değil boş liste verir.
- Beklenmeyen bir hata sunucuyu durdurmaz: yanıt `500 · Server error`, ayrıntı sadece terminalde.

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
| `_id`, `createdAt`, `updatedAt` | — | MongoDB ve `timestamps` kendiliğinden ekler |

## Dosyalar

| Dosya | İşi |
| --- | --- |
| `src/app.js` | Express uygulaması, middleware (`cors`, `express.json`), `/health`, route'lar, 404 ve hata middleware'i |
| `src/server.js` | `.env`'i okur, önce veritabanına bağlanır, sonra portu dinler |
| `src/config/database.js` | `MONGODB_URI` ile MongoDB bağlantısı |
| `src/utils/date.js` | `parseDate` ("15-10-2026" → Date), `formatDate` (Date → "15-10-2026"), `todayStart` |
| `src/models/event-model.js` | Event schema'sı ve modeli |
| `src/routes/event-routes.js` | Hangi adres hangi fonksiyona gider (`/upcoming` önce, `/:id` sonra) |
| `src/controllers/event-controller.js` | `find`, `findById`, `create`, `findByIdAndUpdate`, `findByIdAndDelete` ile isteği işler |
| `src/data/seed-events.js` | 6 örnek etkinlik (id'siz, 2'si geçmiş tarihli) |
| `src/seed.js` | `npm run seed`: önce `deleteMany`, sonra `insertMany` |
| `requests/kampus-api.json` | Postman collection (v2.1): 12 test isteği |
| `requests/run-results.json` | Ders collection'ının (`webdersi.vercel.app/test.json`) newman sonucu: 18 istek, 45 test, 0 hata |

## Test istekleri (`requests/kampus-api.json`)

| # | İstek | Beklenen |
| --- | --- | --- |
| 1 | `GET /health` | 200 · `status: "ok"`, `student: "2311012067"` |
| 2 | `GET /events` | 200 · en az 6 kayıt, `_id`/`createdAt`/`updatedAt`, tarihler `GG-AA-YYYY`; ilk `_id` → `eventId` |
| 3 | `GET /events/{{eventId}}` | 200 · aynı `_id` |
| 4 | `GET /events/yok` | 404 · error |
| 5 | `POST /events` (tam body, `"date": "01-12-2026"`) | 201 · yeni `_id` → `newId` |
| 6 | `POST /events` (sadece title) | 400 · error |
| 7 | `PATCH /events/{{newId}}` `{ "capacity": 45 }` | 200 · capacity 45, başlık aynı |
| 8 | `PATCH /events/{{newId}}` `{ "category": "Konser" }` | 400 · error (enum, `runValidators`) |
| 9 | `GET /events?search=git` | 200 · başlıklarında "git" geçen kayıtlar |
| 10 | `GET /events/upcoming` | 200 · geçmiş tarih yok, en yakın önce |
| 11 | `DELETE /events/{{newId}}` | 204 · gövde yok |
| 12 | `DELETE /events/{{newId}}` (tekrar) | 404 · error |

PATCH ve DELETE 5. istekte oluşan kayıtla çalışır; seed verisi bozulmaz, collection istendiği kadar tekrar çalıştırılabilir.

Ders collection'ı (18 istek, 45 test), backend açıkken:

```bash
newman run https://webdersi.vercel.app/test.json
```

Kalıcılık testi: `npm run seed` → `npm run dev` → 5. istek (POST) → sunucuyu Ctrl+C ile durdur → tekrar `npm run dev` → `GET /events` 7 kayıt, yeni etkinlik listede.
