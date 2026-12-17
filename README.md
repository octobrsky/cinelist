# CineList

Web Programming 2026 final project. CineList is a full-stack web app where users discover movies, keep a personal watchlist, mark what they have watched, and write ratings and reviews.

**GitHub repository:** https://github.com/octobrsky/cinelist

**Team**

| Member | Student ID | Role |
| --- | --- | --- |
| Zeynep Şevval Pulatkan | 240408013 | Frontend (React UI) + Reviews feature |
| Aslı Yazıcı | 240408031 | Backend (Express API, MongoDB, auth) + Watchlist feature |

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, React Router, Axios, Tailwind CSS |
| Backend | Node.js, Express, Mongoose, bcryptjs, JWT (httpOnly cookie), express-validator |
| Database | MongoDB Atlas |
| External API | TMDB (The Movie Database) |

---

## 1. Requirements

- **Node.js 18 or newer** – https://nodejs.org (LTS). Check with `node -v`.
- A **MongoDB connection string** and a **TMDB API key**, placed in `server/.env` (see step 2).

> **Note for the instructor:** the submitted ZIP already contains a filled-in `server/.env`, so you can skip to step 3.
> The `.env` file is not in the GitHub repository on purpose, because it contains secrets.

## 2. Configure the backend (only if `server/.env` is missing)

```bash
cd server
cp .env.example .env
```

Open `server/.env` and fill in:

```
PORT=5050
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/cinelist
JWT_SECRET=any-long-random-string
TMDB_API_KEY=your-tmdb-api-key
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

- **MongoDB:** create a free M0 cluster on https://www.mongodb.com/atlas, add a database user,
  allow access from anywhere (`0.0.0.0/0`) under *Network Access*, then copy the connection string
  from *Connect → Drivers* and add `cinelist` after `.net/`.
- **TMDB:** create an account on https://www.themoviedb.org, then go to *Settings → API* and copy the **API Key**.

## 3. Run the backend

```bash
cd server
npm install
npm run dev
```

You should see `MongoDB connected` and `CineList API running on http://localhost:5050`.
Health check: http://localhost:5050/api/health returns `{"ok":true}`.

## 4. Run the frontend (in a second terminal)

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173. During development, Vite forwards all `/api` requests to port 5050.

## 5. Tests

```bash
cd server
npm test
```

The tests need no database or internet connection (TMDB is mocked). They check input validation,
that protected routes return 401, TMDB caching, and error handling.

---

## Features

- Register, log in, log out (passwords hashed with bcrypt, 7-day JWT in an httpOnly cookie)
- Discover page: trending movies of the week, popular movies, genre filter, pagination
- Search: live suggestions in the navbar (400 ms debounce) and a full results page
- Movie detail page: poster, runtime, genres, top 6 cast, TMDB score and average CineList rating
- Watchlist: add/remove, *Want to Watch* / *Watched* status, genre filter, sort by date, title or rating
- Reviews: 1–5 stars plus text, edit/delete your own review, one review per movie per user
- Profile: movies watched, average rating given, favourite genre (MongoDB aggregation), recent reviews, editable avatar and bio
- Light/dark theme, responsive layout with a mobile menu, toast notifications, 404 page

## Pages

| Route | Page | Access |
| --- | --- | --- |
| `/` | Discover (trending, popular, genres) | Public |
| `/search?q=` | Search results | Public |
| `/movie/:id` | Movie detail + reviews | Public (reviewing needs login) |
| `/watchlist` | My watchlist | Logged in |
| `/profile/:username` | Profile and stats | Public; editing only your own |
| `/login`, `/register` | Auth forms | Guests |
| `*` | 404 | Public |

## REST API

| Method | Endpoint | Description | Login |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Create account | – |
| POST | `/api/auth/login` | Log in (`login` = email or username) | – |
| POST | `/api/auth/logout` | Log out | – |
| GET | `/api/auth/me` | Current user (`null` for guests) | – |
| GET | `/api/movies/trending?page=` | Trending this week | – |
| GET | `/api/movies/popular?page=` | Popular movies | – |
| GET | `/api/movies/search?q=&page=` | Search | – |
| GET | `/api/movies/genres` | Genre list | – |
| GET | `/api/movies/genre/:genreId?page=` | Movies by genre | – |
| GET | `/api/movies/:id` | Details + CineList average rating | – |
| GET | `/api/movies/:id/reviews` | Reviews of a movie | – |
| GET | `/api/watchlist?status=&genre=&sort=` | My list (sort: `added`, `title`, `rating`) | ✓ |
| GET | `/api/watchlist/genres` | Genres in my list | ✓ |
| POST | `/api/watchlist` | Add `{ movieId, status? }` | ✓ |
| PATCH | `/api/watchlist/:id` | Change `{ status }` | ✓ |
| DELETE | `/api/watchlist/:id` | Remove from list | ✓ |
| POST | `/api/reviews` | Write review `{ movieId, rating, text }` | ✓ |
| PUT | `/api/reviews/:id` | Edit own review | ✓ |
| DELETE | `/api/reviews/:id` | Delete own review | ✓ |
| GET | `/api/users/:username` | Profile + stats + recent reviews | – |
| PUT | `/api/users/:username` | Update own profile `{ avatarUrl, bio }` | ✓ |

## Project structure

```
cinelist/
├── server/                    Express API
│   ├── src/
│   │   ├── index.js           Starts the server
│   │   ├── app.js             Express setup and routes
│   │   ├── config/db.js       MongoDB connection
│   │   ├── models/            User, WatchlistItem, Review (Mongoose)
│   │   ├── routes/            URL → validation → controller
│   │   ├── controllers/       Business logic
│   │   ├── middleware/        auth (JWT), validate, errorHandler
│   │   ├── services/tmdb.js   TMDB calls + 10-minute cache
│   │   └── utils/
│   └── tests/api.test.js
└── client/                    React app
    └── src/
        ├── api/client.js      All API calls (axios)
        ├── context/           Auth, Theme, Toast, Watchlist
        ├── components/        MovieCard, MovieGrid, SearchBar, StarRating, ReviewCard,
        │                      ReviewForm, StatusToggle, FilterBar, ProtectedRoute, Navbar, ...
        ├── pages/             Home, Search, MovieDetail, Watchlist, Profile, Login, Register, NotFound
        └── utils/format.js
```

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `MONGODB_URI is missing` | `server/.env` is missing or empty. Copy `.env.example` to `.env`. |
| `querySrv EBADRESP` / `ENOTFOUND` | Some routers can't resolve MongoDB's DNS records. The server retries with public DNS automatically; if it still fails, try another network (e.g. a phone hotspot). |
| `bad auth` | Wrong MongoDB username or password in `MONGODB_URI`. |
| `EADDRINUSE :5050` | Another program uses the port. Change `PORT` in `server/.env` and the proxy target in `client/vite.config.js`. |
| No movies, "TMDB error (401)" | `TMDB_API_KEY` is wrong. |

Movie data is provided by [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.
