https://ismailkervankiran-frontend.vercel.app

# Kampüs Etkinlikleri

Web Programlama dersi projesi. Fakültedeki seminer, atölye ve söyleşileri listeleyen bir uygulama.

- **Canlı adres (vize):** https://ismailkervankiran-frontend.vercel.app
- **Sprint 1–5 adresi:** https://web-programming-ismail.vercel.app
- **Hazırlayan:** İsmail Kervankıran

## Sprint 1 — HTML, Git ve Yayına Alma

`sprint1/` klasöründe yalnızca HTML ile yazılmış sayfalar (CSS ve JavaScript yok):

- `index.html` — ana sayfa, etkinlik listesi
- `etkinlik-detay.html` — etkinlik detayı
- `etkinlik-ekle.html` — etkinlik ekleme formu
- `etkinlik-guncelle.html` — etkinlik güncelleme formu

## Sprint 2 — CSS ve Responsive Tasarım

`sprint2/` klasörü Sprint 1'in kopyası üzerine CSS giydirilmiş hali:

- `css/2311012067.css` — numaradan türetilen renk (ton 347) ve font (Palatino Linotype)
- `etkinlikler.html` — tüm etkinlikler kart olarak (yeni sayfa)
- Ana sayfada tablo yerine yaklaşan 2 etkinlik kartı
- Telefonda tek sütun, geniş ekranda birden fazla sütun

## Görsel kaynağı

`afis.jpg`: "2019 University of Michigan Green Career Fair" — University of Michigan School for Environment and Sustainability, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0), [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:2019_University_of_Michigan_Green_Career_Fair_(48727056903).jpg)

## Sprint 3 — JavaScript ve DOM

`sprint3/` klasörü Sprint 2'nin kopyası üzerine JavaScript modülleri eklenmiş hali (Live Server ile açılmalı: `http://127.0.0.1:5500/sprint3/`):

- `js/data.js` — 6 etkinliklik veri dizisi
- `js/event-list.js` — kartları veriden üretir; ana sayfada yaklaşan 2 etkinlik, liste sayfasında arama + kategori filtresi
- `js/event-detail.js` — `?id=` ile doğru etkinliği açar, geçersiz id'de hata kutusu
- `js/event-form.js` — ekleme/güncelleme formu doğrulaması, hata ve başarı mesajı

## Sprint 4 — Vite, TypeScript ve React

`frontend/` klasöründe Vite ile kurulmuş React + TypeScript projesi. Çalıştırmak için: `cd frontend && npm install && npm run dev` (http://localhost:5173).

| Dosya | Görevi |
| --- | --- |
| `package.json` | Proje adını, `dev`/`build` komutlarını ve kullanılan paketleri tanımlar. |
| `package-lock.json` | Yüklenen paketlerin tam sürümlerini kilitler. |
| `node_modules/` | İndirilen paketlerdir; GitHub'a gönderilmez. |
| `tsconfig*.json` | TypeScript derleyici ayarlarıdır. |
| `vite.config.ts` | Vite ayarlarıdır; React eklentisini yükler. |
| `index.html` | Tek HTML sayfasıdır; React'in çizim yaptığı boş `div#root`'u içerir. |
| `src/main.tsx` | React'i başlatır ve `App` bileşenini `#root`'a çizer. |
| `src/App.tsx` | Beş sayfanın (ana sayfa, etkinlikler, detay, ekle, güncelle) hepsini içeren ana bileşendir. |
| `src/App.css` | Sprint 3'teki numaraya göre renk ve font veren CSS'tir. |
| `src/index.css` | Tüm sayfaya genel stil dosyasıdır; bu sprintte boştur. |
| `src/types/campus-event.ts` | Bir etkinliğin tipini (`CampusEvent`) ve kategorileri tarif eder. |
| `src/data/events.ts` | Bu tipe uyan 6 etkinliğin verisidir. |
| `src/utils/filter-events.ts` | Arama, kategori filtresi ve id ile bulma yapan saf fonksiyonlardır. |
| `public/` | Olduğu gibi kopyalanan dosyalardır (`afis.svg`, `favicon.svg`). |

## Sprint 5 — React Bileşenleri

Sprint 4'teki tek parça `App.tsx` dokuz bileşene bölündü; ekran Sprint 4 ile aynı. State (`page`, `selectedId`, `searchText`, `category`) `App.tsx`'te kalır, bileşenler veriyi props ile alır, olayları callback ile bildirir.

| Bileşen | Props |
| --- | --- |
| `components/layout/Header.tsx` | `title`, `text?` |
| `components/layout/Navigation.tsx` | `current`, `onNavigate` |
| `components/layout/Footer.tsx` | — |
| `components/events/EventCard.tsx` | `event`, `onShowDetail` |
| `components/events/EventList.tsx` | `events`, `onShowDetail`, `emptyText?` |
| `components/events/EventFilter.tsx` | `searchText`, `category`, `categories`, `onSearchChange`, `onCategoryChange` |
| `components/events/EventDetail.tsx` | `event`, `onBack`, `onEdit` |
| `components/forms/EventForm.tsx` | `onSubmit` |

Yardımcı dosyalar: `src/types/page.ts` (`PageName` tipi), `src/utils/format-date.ts` (`formatDate`).

## Sprint 6 + Vize — Router, Context ve Yönetim

Canlı adres: **https://ismailkervankiran-frontend.vercel.app**

### Kurulum

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/ klasörüne üretim çıktısı
```

### Route listesi

| Adres | Sayfa | Görevi |
| --- | --- | --- |
| `/` | `HomePage` | Yaklaşan 2 etkinlik |
| `/events` | `EventsPage` | Tüm etkinlikler, arama ve kategori filtresi |
| `/events/:id` | `EventDetailPage` | Etkinlik detayı (`useParams` ile id okunur) |
| `/login` | `LoginPage` | Giriş formu (e-posta, şifre doğrulaması) |
| `/register` | `RegisterPage` | Kayıt formu (ad soyad, e-posta, iki şifre) |
| `/forgot-password` | `ForgotPasswordPage` | Şifremi unuttum formu |
| `/admin` | `AdminPage` | Yönetim tablosu: Düzenle, Sil (onaylı), Yeni etkinlik |
| `/admin/new` | `AddEventPage` | Etkinlik ekleme formu |
| `/admin/:id/edit` | `EditEventPage` | Etkinlik güncelleme formu |
| `*` | `NotFoundPage` | Sayfa bulunamadı |

### Yapı

- `src/main.tsx` — `App`'i `BrowserRouter` ve `EventsProvider` ile sarar.
- `src/App.tsx` — sadece `Header`, `Navigation`, `Routes` ve `Footer`; state yok.
- `src/context/EventsContext.tsx` — etkinlik listesi ve `addEvent`, `updateEvent`, `deleteEvent`; sayfalar `useEvents()` ile okur. Ekle/güncelle/sil Ana Sayfa ve Etkinlikler'e de yansır (sayfa yenilenince veri başa döner).
- `src/pages/` — 10 sayfa bileşeni.
- `src/components/forms/EventForm.tsx` — controlled form; `initialData`, `submitText`, `onSubmit` props'ları.
- `src/utils/validate-event.ts` — etkinlik formu doğrulaması (ad ≥ 3, kategori seçili, tarih/saat/yer dolu, kontenjan 1–1000 tam sayı, açıklama ≥ 10).
- `frontend/vercel.json` — her adresi `index.html`'e yönlendirir; `/events/event-2` gibi adresler yenilenince de açılır.
- Menü `NavLink`, sayfa içi bağlantılar `Link`, kayıttan sonra geçiş `useNavigate` ile yapılır. `types/page.ts` silindi.

## Sprint 7 — Express ile REST API

Repo artık iki uygulama içerir: `frontend/` (React + Vite, değişmedi) ve `backend/` (Node + Express, `http://localhost:3000`). Backend bu sprintte canlıya alınmaz.

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Endpoint'ler: `GET /health`, `GET /events`, `GET /events/:id`, `POST /events`. REST sözleşmesi ve ayrıntılar: [`backend/README.md`](backend/README.md). Postman collection: `backend/requests/kampus-api.json`.

## Sprint 8 — MongoDB ve Mongoose

Adresler aynı kaldı, verinin yeri değişti: controller'lar artık bellekteki dizi yerine Mongoose `Event` modelini (`find`, `findById`, `create`) kullanıyor; kayıtlar MongoDB'de kalıcı. Etkinlik id'si artık MongoDB'nin `_id`'si.

```bash
cd backend
npm install
cp .env.example .env   # MONGODB_URI'yi kendi Atlas adresinle değiştir
npm run seed           # 6 örnek etkinlik
npm run dev
```

Ayrıntılar (schema kuralları, REST sözleşmesi, test istekleri): [`backend/README.md`](backend/README.md).

## Sprint 9 — Tam CRUD ve sorgular

Sözleşmeye dört satır eklendi: `PATCH /events/:id` (200, sadece gönderilen alanlar değişir), `DELETE /events/:id` (204, gövde yok), `GET /events?search=&category=` (başlıkta arama, büyük/küçük harf duyarsız) ve `GET /events/upcoming` (bugün ve sonrası, en yakın önce). Tarih API'de `GG-AA-YYYY` ("15-10-2026"), veritabanında gerçek `Date`. Seed'deki 6 etkinlikten 2'si geçmiş tarihli.

```bash
cd backend
npm run seed   # 6 etkinlik (2'si geçmiş tarihli)
npm run dev
newman run https://webdersi.vercel.app/test.json   # 18 istek, 45 test
```

Ayrıntılar: [`backend/README.md`](backend/README.md). Ders collection'ının Sprint 9 newman sonucu (18 istek, 45 test, 0 hata): `backend/requests/run-results.json`.

## Sprint 10 — Kayıt, giriş ve JWT

Kullanıcı kaydolur (`POST /auth/register`, parola bcrypt hash'i olarak saklanır), giriş yapar (`POST /auth/login` → `{ token, user }`) ve `GET /auth/me` ile kim olduğunu öğrenir. Etkinlik `POST`, `PATCH`, `DELETE` istekleri artık `Authorization: Bearer <token>` ister (yoksa 401); her etkinliğin bir `owner`'ı var ve başkasının etkinliğini değiştirmeye çalışan 403 alır. GET istekleri Sprint 9'daki gibi token'sız çalışır.

```bash
cd backend
npm install
cp .env.example .env   # MONGODB_URI ve JWT_SECRET'ı doldur
npm run seed           # 1 seed kullanıcısı, 6 etkinlik
npm run dev
newman run requests/kampus-api.json   # 27 istek, 57 test
```

Ayrıntılar (sözleşme, kimlik ve yetki kuralları, ortam değişkenleri): [`backend/README.md`](backend/README.md).

## Sprint 11 — Frontend ile backend'i bağlama

Sahte veri (`frontend/src/data`) silindi; React arayüzü artık kendi API'mizle konuşuyor. Bütün istekler Axios ile, tek ortak istemciden (`src/api/client.ts`) geçiyor; `fetch` ve kodda sabit adres yok, adres yalnızca `VITE_API_BASE_URL`'den geliyor.

İki terminal, ikisi de açık olmalı:

```bash
# 1. terminal — backend (http://localhost:3000)
cd backend
npm install
cp .env.example .env   # MONGODB_URI, JWT_SECRET doldur; CORS_ORIGIN=http://localhost:5173
npm run seed
npm run dev

# 2. terminal — frontend (http://localhost:5173)
cd frontend
npm install
cp .env.example .env   # VITE_API_BASE_URL=http://localhost:3000
npm run dev
```

| Ortam değişkeni | Dosya | Örnek |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `frontend/.env` | `http://localhost:3000` |
| `CORS_ORIGIN` | `backend/.env` | `http://localhost:5173` |

`.env` dosyaları repoda yok, sadece `.env.example`'lar var.

| Ne | Nasıl |
| --- | --- |
| Liste | `EventsContext` açılışta `GET /events` (başta boş dizi, `loading`, `error`) |
| Arama, kategori | `GET /events?search=…&category=…` — süzmeyi backend yapar |
| Ana sayfa | `GET /events/upcoming` |
| Detay, düzenleme formu | Sayfa kendi verisini `GET /events/:id` ile ister (adres doğrudan açılabilir) |
| Durumlar | "Yükleniyor…", "Henüz etkinlik yok.", API'ye ulaşılamazsa `role="alert"` hata mesajı, olmayan etkinlikte "Kayıt bulunamadı." |
| Kayıt, giriş | `POST /auth/register` → `POST /auth/login`; 401 → "E-posta ya da şifre hatalı.", 409 → "Bu e-posta zaten kayıtlı." |
| Oturum | Token `localStorage`'da; request interceptor her isteğe `Authorization: Bearer …` ekler. Yenilemede `GET /auth/me`, 401 gelirse token silinir. Menüde ad ve "Çıkış" |
| Korumalı sayfalar | `/admin`, `/admin/new`, `/admin/:id/edit` — token kontrolü bitene kadar "Yükleniyor…", giriş yoksa `/login` |
| Ekleme, düzenleme, silme | Önce API, sonra state (backend'in yanıtı listeye yazılır, sayfa yenilenmeden görünür). İstek sürerken düğme kilitli ("Gönderiliyor…"), çift tıklama tek kayıt |
| Sahiplik | Düzenle ve Sil (ve detaydaki "Bu etkinliği güncelle") yalnızca `owner === user._id` ise; asıl kontrol backend'de (403 → "Bu etkinlik size ait değil.") |
| Tarih | API `GG-AA-YYYY`, `input type="date"` `YYYY-AA-GG`: `utils/format-date.ts`'teki iki dönüştürücü |

| Yeni / değişen dosya | İşi |
| --- | --- |
| `frontend/src/api/client.ts` | `axios.create({ baseURL })`, token interceptor'ı, `getErrorMessage` |
| `frontend/src/api/event-service.ts` | `getEvents`, `getUpcomingEvents`, `getEventById`, `createEvent`, `updateEvent`, `deleteEvent` |
| `frontend/src/api/auth-service.ts` | `register`, `login`, `getCurrentUser` |
| `frontend/src/context/AuthContext.tsx` | `user`, `loading`, `login`, `logout` |
| `frontend/src/context/EventsContext.tsx` | Liste API'den; ekle/güncelle/sil async |
| `frontend/src/components/layout/ProtectedRoute.tsx` | Giriş isteyen sayfaların sarmalayıcısı |
| `frontend/src/types/` | `_id`, `owner`, `User` |
| `backend/src/app.js` | `cors({ origin: process.env.CORS_ORIGIN })` |
