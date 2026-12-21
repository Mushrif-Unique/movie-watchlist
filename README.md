# CineLog — Movie Watchlist & Review Management

A single-user personal web application to organize movies, track viewing status (`PLANNED`, `WATCHING`, `WATCHED`), record ratings and personal reviews, manage favorites, and visualize viewing statistics. All movie records are entered manually and persisted in a local JSON file managed exclusively by the backend.

## Features

- **Dashboard (`/`)**: Summary cards (total movies, watched count, watchlist count, average rating), recently added movies, and quick Add Movie CTA.
- **All Movies (`/movies`)**: Responsive poster grid with debounced case-insensitive title search, filters for genre, release year, status, minimum rating, and favorites, multi-field sorting, and URL query parameter persistence across refreshes and browser navigation.
- **Watchlist (`/watchlist`)**: Dedicated queue of `PLANNED` and `WATCHING` movies with status tabs and one-click status transitions (`Start Watching`, `Move to Planned`, `Mark Watched`).
- **Watched (`/watched`)**: Completed movies showing completion dates, ratings, and quick review links.
- **Favorites (`/favorites`)**: Highlighted favorites collection with one-click unfavorite.
- **Movie Details (`/movies/:id`)**: Full movie metadata, fallback poster artwork, interactive viewing status controls, editable watched date, 1–10 rating selector, personal review editor, edit link, and delete confirmation dialog.
- **Add / Edit Movie (`/movies/new`, `/movies/:id/edit`)**: Reusable form with live poster preview, inline validation, and submit-lock while saving.
- **Statistics (`/statistics`)**: Total watch time, average rating, completion rate, top genre, status breakdown, genre distribution chart, and 12-month viewing activity chart.
- **Safe JSON Storage**: Mutex-serialized read-modify-write operations, atomic temp-file-and-rename writes, automatic `[]` initialization, and non-destructive 500 error handling if the JSON file is corrupted.

## Tech Stack

| Layer          | Technology                                           |
| -------------- | ---------------------------------------------------- |
| Frontend       | React 18, Vite, Tailwind CSS v4, React Router, Axios |
| Charts & Icons | Recharts, Lucide React                               |
| Backend        | Node.js, Express.js (ES modules)                     |
| Storage        | Local JSON file (`server/data/movies.json`)          |
| Testing        | Vitest, Supertest, React Testing Library, Postman    |
| Code Quality   | ESLint, Prettier                                     |

## Prerequisites

- **Node.js**: Current LTS (verified on `v24.11.0`)
- **npm**: `10+` / `11+` (verified on `11.6.1`)

## Setup

1. Clone the repository and move into the project directory:

   ```bash
   git clone <repository-url>
   cd movie-watchlist
   ```

2. Install all workspace dependencies (`root`, `client`, and `server`):

   ```bash
   npm install
   ```

3. (Optional) Create a `.env` file from `.env.example` if you want to customize defaults:

   ```bash
   cp .env.example .env
   ```

   Default values work out of the box (`PORT=5000`, `CLIENT_ORIGIN=http://localhost:5173`, `DATA_FILE=server/data/movies.json`, `VITE_API_BASE_URL=/api`).

4. (Optional) Seed demo movies into `server/data/movies.json` (safe opt-in script that skips if any movies already exist):
   ```bash
   npm run seed
   ```

## Running the App

Start both the Express backend (`http://localhost:5000`) and the Vite React frontend (`http://localhost:5173`) with a single command:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### Other Run Commands

- **Start backend only**: `npm start` (or `npm run dev --workspace=server`)
- **Start frontend dev server only**: `npm run dev --workspace=client`
- **Build frontend for production**: `npm run build` (outputs to `client/dist/`)

## Testing & Quality Checks

- **Run all automated backend and frontend tests**:
  ```bash
  npm test
  ```
- **Run backend tests only**: `npm run test:server`
- **Run frontend tests only**: `npm run test:client`
- **Run ESLint**: `npm run lint`
- **Check Prettier formatting**: `npm run format:check`

Recorded test output is stored in [docs/TEST_RESULTS.md](docs/TEST_RESULTS.md). A Postman collection for manual API checks is available at [docs/movie-watchlist.postman_collection.json](docs/movie-watchlist.postman_collection.json).

## REST API Reference

Base URL: `http://localhost:5000/api` (or `/api` via Vite dev proxy)

| Method & Route           | Description                                                                                                                                                                                                                                                        | Success | Error Codes         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- | ------------------- |
| `GET /api/health`        | Service health check                                                                                                                                                                                                                                               | `200`   | —                   |
| `GET /api/movies`        | List movies. Query params: `search`, `genre`, `year`, `status` (comma-separated), `minRating`, `favorite` (`true`/`false`), `sort` (`addedDate`, `title`, `releaseYear`, `rating`, `watchedDate`, `duration`), `order` (`asc`/`desc`). Filters combine with `AND`. | `200`   | `400`, `500`        |
| `GET /api/movies/:id`    | Fetch a single movie by UUID                                                                                                                                                                                                                                       | `200`   | `404`, `500`        |
| `POST /api/movies`       | Create a new movie (`id` and `addedDate` are server-generated)                                                                                                                                                                                                     | `201`   | `400`, `500`        |
| `PUT /api/movies/:id`    | Partial/full update merged into existing movie; explicit `null` clears optional fields                                                                                                                                                                             | `200`   | `400`, `404`, `500` |
| `DELETE /api/movies/:id` | Delete a movie                                                                                                                                                                                                                                                     | `204`   | `404`, `500`        |
| `GET /api/statistics`    | Aggregated counts, average rating, genre distribution, last-12-month watched counts, total watch time                                                                                                                                                              | `200`   | `500`               |

### Standard Error Format

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [{ "field": "rating", "message": "Must be an integer from 1 to 10" }]
  }
}
```

### Status & `watchedDate` Rules

- Moving status to `WATCHED` without supplying `watchedDate` defaults `watchedDate` to today (`YYYY-MM-DD`). Users can later edit or clear it (`null`).
- Moving status away from `WATCHED` sets `watchedDate` to `null` while preserving existing `rating` and `review`.

## Folder Structure

```text
movie-watchlist/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── api/            # Axios client & movies/statistics API wrappers
│       ├── components/
│       │   ├── charts/     # Recharts visualizations (genre & monthly activity)
│       │   ├── layout/     # Responsive sidebar, mobile drawer, bottom nav
│       │   ├── movies/     # MovieCard, MovieForm, RatingPicker
│       │   └── ui/         # ToastProvider, ConfirmDialog, StatusBadge, MoviePoster, states
│       ├── hooks/          # useMoviesCollection, useDebounce, useToast
│       ├── pages/          # Dashboard, Movies, Watchlist, Watched, Favorites, Details, Form, Stats, 404
│       ├── tests/          # Vitest + React Testing Library suites
│       ├── utils/          # Date & duration formatters, status display config
│       ├── App.jsx
│       ├── index.css       # Tailwind v4 theme tokens & base styles
│       └── main.jsx
├── server/
│   ├── data/               # Local JSON storage directory (movies.json auto-created at runtime)
│   ├── package.json
│   ├── src/
│   │   ├── controllers/    # Thin HTTP request/response handlers
│   │   ├── middleware/     # 404 & centralized error handler
│   │   ├── repositories/   # Atomic mutex-protected JSON file repository
│   │   ├── routes/         # Express route definitions
│   │   ├── services/       # Business logic, state transitions, statistics
│   │   ├── utils/          # Custom error classes & date helpers
│   │   ├── validators/     # Request body & query parameter validation
│   │   ├── app.js
│   │   ├── seed.js         # Opt-in demo data seeder
│   │   └── server.js
│   └── tests/              # Vitest + Supertest API & storage tests
├── shared/
│   └── movieConstants.js   # Shared genres, statuses, and validation limits
├── docs/
│   ├── movie-watchlist.postman_collection.json
│   └── TEST_RESULTS.md
├── .env.example
├── .gitignore
├── eslint.config.js
├── package.json
└── README.md
```

## Assumptions

- **Single-user local usage**: No authentication, accounts, or multi-user permissions are implemented, matching the specification.
- **Genre catalog**: A fixed shared list of 15 genres is defined in `shared/movieConstants.js` (`Action`, `Adventure`, `Animation`, `Comedy`, `Crime`, `Documentary`, `Drama`, `Fantasy`, `Horror`, `Mystery`, `Romance`, `Sci-Fi`, `Thriller`, `Western`, `Other`).
- **Date validation**: `watchedDate` (`YYYY-MM-DD`) is validated against the server's local calendar date so today's date in the user's local timezone is never rejected as "in the future".
- **Empty optional strings**: On `POST` and `PUT`, empty or whitespace-only strings for optional fields (`director`, `posterUrl`, `description`, `review`, `genre`, `releaseYear`, `duration`, `rating`, `watchedDate`) are normalized to `null`.
- **Null sorting**: When sorting by optional fields (`rating`, `releaseYear`, `watchedDate`, `duration`), movies with `null` values are placed after populated values for both ascending and descending orders.
- **Runtime data file**: `server/data/movies.json` is listed in `.gitignore` so personal records or local demo seeds do not dirty version control; the backend creates it as `[]` automatically on first read/write.
- **Screenshots**: Live headless Chrome DevTools verification could not be run in this environment because Chrome remote debugging (`DevToolsActivePort`) was unavailable, so screenshots are omitted rather than fabricated.
