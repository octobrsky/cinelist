# CineList

Web Programming 2026 final projesi. Film arayıp izleme listesine ekleme, izlediklerini işaretleme ve puan/yorum bırakma uygulaması.

**Ekip:** Zeynep Şevval Pulatkan (240408013) – Frontend · Aslı Yazıcı (240408031) – Backend

| Katman | Teknoloji |
| --- | --- |
| Frontend | React 18, Vite, React Router, Axios, Tailwind CSS |
| Backend | Node.js, Express, Mongoose, bcryptjs, JWT (httpOnly cookie), express-validator |
| Veritabanı | MongoDB Atlas |
| Dış API | TMDB (The Movie Database) |

---

## 1. Gerekenler (bir kere)

1. **Node.js 18 veya üstü** – https://nodejs.org (LTS sürümünü kurun). Kontrol: `node -v`
2. **MongoDB Atlas hesabı (ücretsiz)** – https://www.mongodb.com/atlas
   - Ücretsiz (M0) bir cluster oluşturun.
   - *Database Access* → kullanıcı adı ve şifre ile bir kullanıcı ekleyin.
   - *Network Access* → `0.0.0.0/0` ekleyin (her yerden erişim).
   - *Connect → Drivers* → bağlantı adresini kopyalayın. `<password>` yerine şifrenizi yazın, `.net/` sonrasına `cinelist` ekleyin:
     `mongodb+srv://kullanici:sifre@cluster0.xxxxx.mongodb.net/cinelist`
3. **TMDB API anahtarı (ücretsiz)** – https://www.themoviedb.org/signup ile hesap açın, sonra
   *Settings → API* sayfasından "API Key" alın.

## 2. Backend'i çalıştırma

```bash
cd server
npm install
cp .env.example .env        # Windows: copy .env.example .env
```

`server/.env` dosyasını açıp doldurun:

```
MONGODB_URI=mongodb+srv://...      # Atlas adresiniz
JWT_SECRET=uzun-rastgele-bir-yazi  # herhangi bir uzun metin
TMDB_API_KEY=...                   # TMDB anahtarınız
CLIENT_URL=http://localhost:5173
```

```bash
npm run dev
```

`MongoDB connected` ve `CineList API running on http://localhost:5000` yazısını görmelisiniz.
Kontrol: tarayıcıda http://localhost:5000/api/health → `{"ok":true}`

## 3. Frontend'i çalıştırma (ikinci terminal)

```bash
cd client
npm install
npm run dev
```

http://localhost:5173 adresini açın. Geliştirme sırasında `/api` istekleri otomatik olarak 5000 portuna gider.

## 4. Testler

```bash
cd server
npm test
```

Testler internete ve veritabanına ihtiyaç duymaz (TMDB taklit edilir): doğrulama kuralları, giriş gerektiren
yolların 401 döndürmesi, TMDB önbelleği vb. kontrol edilir. Postman ile tüm uç noktaları da deneyebilirsiniz (aşağıdaki tablo).

---

## Özellikler

- Kayıt, giriş, çıkış (şifreler bcrypt ile hashlenir, JWT 7 gün geçerli, httpOnly cookie)
- Keşfet sayfası: haftanın trendleri, popüler filmler, türe göre filtre, sayfalama
- Arama: navbar'da 400 ms gecikmeli canlı öneriler + tam sonuç sayfası
- Film detayı: afiş, süre, türler, ilk 6 oyuncu, TMDB puanı ve CineList kullanıcı ortalaması
- İzleme listesi: ekle/çıkar, *Want to Watch* / *Watched*, tür filtresi, tarih/başlık/puan sıralaması
- Yorumlar: 1–5 yıldız + metin, kendi yorumunu düzenleme/silme, film başına bir yorum
- Profil: izlenen film sayısı, verilen ortalama puan, favori tür (MongoDB aggregation), son yorumlar, avatar ve bio düzenleme
- Açık/koyu tema, mobil uyumlu tasarım, bildirim (toast) mesajları, 404 sayfası

## Sayfalar

| Yol | Sayfa | Erişim |
| --- | --- | --- |
| `/` | Keşfet (trend, popüler, türler) | Herkes |
| `/search?q=` | Arama sonuçları | Herkes |
| `/movie/:id` | Film detayı + yorumlar | Herkes (yorum için giriş) |
| `/watchlist` | İzleme listem | Giriş gerekli |
| `/profile/:username` | Profil ve istatistikler | Herkes, düzenleme sadece kendi |
| `/login`, `/register` | Giriş / kayıt | Misafir |
| `*` | 404 | Herkes |

## REST API

| Metot | Uç nokta | Açıklama | Giriş |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Hesap oluştur | – |
| POST | `/api/auth/login` | Giriş (`login` = e-posta veya kullanıcı adı) | – |
| POST | `/api/auth/logout` | Çıkış | – |
| GET | `/api/auth/me` | Giriş yapmış kullanıcı (yoksa `null`) | – |
| GET | `/api/movies/trending?page=` | Haftanın trendleri | – |
| GET | `/api/movies/popular?page=` | Popüler filmler | – |
| GET | `/api/movies/search?q=&page=` | Arama | – |
| GET | `/api/movies/genres` | Tür listesi | – |
| GET | `/api/movies/genre/:genreId?page=` | Türe göre filmler | – |
| GET | `/api/movies/:id` | Detay + CineList ortalaması | – |
| GET | `/api/movies/:id/reviews` | Filmin yorumları | – |
| GET | `/api/watchlist?status=&genre=&sort=` | Listem (sort: `added`, `title`, `rating`) | ✓ |
| GET | `/api/watchlist/genres` | Listemdeki türler | ✓ |
| POST | `/api/watchlist` | `{ movieId, status? }` ekle | ✓ |
| PATCH | `/api/watchlist/:id` | `{ status }` değiştir | ✓ |
| DELETE | `/api/watchlist/:id` | Listeden çıkar | ✓ |
| POST | `/api/reviews` | `{ movieId, rating, text }` yorum yaz | ✓ |
| PUT | `/api/reviews/:id` | Kendi yorumunu düzenle | ✓ |
| DELETE | `/api/reviews/:id` | Kendi yorumunu sil | ✓ |
| GET | `/api/users/:username` | Profil + istatistik + son yorumlar | – |
| PUT | `/api/users/:username` | `{ avatarUrl, bio }` kendi profilini güncelle | ✓ |

## Klasör yapısı

```
cinelist/
├── server/                    Express API
│   ├── src/
│   │   ├── index.js           Sunucuyu başlatır
│   │   ├── app.js             Express ayarları ve route'lar
│   │   ├── config/db.js       MongoDB bağlantısı
│   │   ├── models/            User, WatchlistItem, Review (Mongoose)
│   │   ├── routes/            URL → doğrulama → controller
│   │   ├── controllers/       İş mantığı
│   │   ├── middleware/        auth (JWT), validate, errorHandler
│   │   ├── services/tmdb.js   TMDB çağrıları + 10 dk önbellek
│   │   └── utils/
│   └── tests/api.test.js
└── client/                    React uygulaması
    └── src/
        ├── api/client.js      Tüm API çağrıları (axios)
        ├── context/           Auth, Theme, Toast, Watchlist
        ├── components/        MovieCard, MovieGrid, SearchBar, StarRating, ReviewCard,
        │                      ReviewForm, StatusToggle, FilterBar, ProtectedRoute, Navbar, ...
        ├── pages/             Home, Search, MovieDetail, Watchlist, Profile, Login, Register, NotFound
        └── utils/format.js
```

## Yayına alma (Render + Vercel)

**Backend – Render** (https://render.com → New → Web Service → GitHub reposu):
- Root directory: `server` · Build: `npm install` · Start: `npm start`
- Environment: `MONGODB_URI`, `JWT_SECRET`, `TMDB_API_KEY`, `NODE_ENV=production`,
  `CLIENT_URL=https://<vercel-adresiniz>.vercel.app`

**Frontend – Vercel** (https://vercel.com → New Project → aynı repo):
- Root directory: `client` · Framework: Vite
- Environment: `VITE_API_URL=https://<render-adresiniz>.onrender.com/api`

Not: Production'da cookie `SameSite=None; Secure` olarak gönderilir, iki farklı domain arasında giriş çalışır.
Bazı tarayıcılar (ör. Safari) üçüncü taraf cookie'leri engelleyebilir; sorun olursa tek sunucu seçeneğini kullanın:

**Tek sunucu (alternatif):** `client` içinde `npm run build`, sonra backend'i `SERVE_CLIENT=true` ile başlatın.
Express hem API'yi hem de React uygulamasını aynı adresten sunar.

## Sık karşılaşılan hatalar

| Hata | Çözüm |
| --- | --- |
| `MONGODB_URI is missing` | `server/.env` dosyası yok ya da boş. `.env.example`'ı kopyalayın. |
| `querySrv ENOTFOUND` / bağlanamıyor | Atlas adresi yanlış ya da *Network Access*'te IP izni yok. |
| `bad auth` | Atlas kullanıcı adı/şifresi yanlış. Şifrede `@` gibi karakter varsa değiştirin. |
| Filmler gelmiyor, "TMDB error (401)" | `TMDB_API_KEY` yanlış. |
| Giriş yapınca hemen çıkış oluyor (yayında) | Render'da `NODE_ENV=production` ve doğru `CLIENT_URL` ayarlı mı kontrol edin. |

Film verileri [TMDB](https://www.themoviedb.org/) tarafından sağlanır. Bu ürün TMDB API'sini kullanır ancak TMDB tarafından onaylanmamıştır.
