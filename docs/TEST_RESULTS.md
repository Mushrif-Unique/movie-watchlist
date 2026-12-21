# Test & Verification Results

Run date: 2026-12-16
Environment: Windows (`Node v24.11.0`, `npm 11.6.1`)

## Summary

- **Backend tests (`npm test --workspace=server`)**: 2 test files, **17 passed** (2.25s)
- **Frontend tests (`npm test --workspace=client`)**: 4 test files, **16 passed** (9.66s)
- **Total automated tests**: **33 passed**, 0 failed
- **ESLint (`npm run lint`)**: Passed (0 errors, 0 warnings)
- **Prettier (`npm run format:check`)**: Passed (`All matched files use Prettier code style!`)
- **Production build (`npm run build`)**: Passed (`vite build` succeeded in 5.08s)

## Backend Suite (`server/tests/`)

1. `tests/storage.test.js` (4 tests, 436ms)
   - Auto-creates missing data file as `[]`
   - Persists records across server restarts
   - Serializes concurrent writes (25 parallel `POST /api/movies` requests) without losing records
   - Preserves a corrupted data file without overwriting it and returns `500 STORAGE_ERROR`

2. `tests/movies.api.test.js` (13 tests, 762ms)
   - Full CRUD (`POST`, `GET` list, `GET` by id, `PUT`, `DELETE`)
   - `404 NOT_FOUND` on unknown IDs for `GET`, `PUT`, and `DELETE`
   - Rejects client-supplied `id` and `addedDate`
   - Rejects missing/blank `title` (`400 VALIDATION_ERROR`)
   - Rejects ratings of `0`, `11`, and `7.5` (`400 VALIDATION_ERROR`)
   - Rejects invalid `status` (`400 VALIDATION_ERROR`)
   - Rejects invalid `releaseYear`, `duration`, `posterUrl`, and future `watchedDate`
   - Handles `watchedDate` transitions (`PLANNED -> WATCHED` defaults to today, clearable via `null`, `WATCHED -> WATCHING` sets `watchedDate: null` while preserving `rating` and `review`)
   - Filters individually (`search`, `genre`, `year`, `status` single & comma-separated, `minRating`, `favorite`)
   - Combines multiple filters with AND logic and sorts results
   - Returns `400 VALIDATION_ERROR` for invalid query parameters
   - Calculates statistics on an empty collection (`averageRating: null`, 12 zeroed monthly buckets)
   - Calculates statistics accurately when ratings and durations are missing

All backend tests run against isolated temporary files under `os.tmpdir()` via `DATA_FILE` and never touch `server/data/movies.json`.

## Frontend Suite (`client/src/tests/`)

1. `src/tests/AppShell.test.jsx` (1 test, 596ms)
   - Renders every defined route (`/`, `/movies`, `/watchlist`, `/watched`, `/favorites`, `/movies/new`, `/movies/:id`, `/movies/:id/edit`, `/statistics`) and `*` 404 fallback

2. `src/tests/MovieFlows.test.jsx` (5 tests, 2953ms)
   - Validates form inputs inline before calling create API
   - Adds a new movie, disables submit while saving, and navigates to details
   - Marks a movie as watched, rates it (`9/10`), and saves a review on details page
   - Requires modal confirmation before deleting a movie
   - Applies and clears filters on All Movies page

3. `src/tests/DashboardAndStats.test.jsx` (3 tests, 461ms)
   - Displays live summary metrics and recent movies on Dashboard
   - Displays formatted watch time (`4h 35m`), insights, and charts on Statistics page
   - Shows empty state on Statistics when collection is empty

4. `src/tests/PolishAndViews.test.jsx` (7 tests, 1077ms)
   - Supports quick status change (`Mark Watched`) on Watchlist page
   - Shows watched date and rating on Watched page
   - Supports one-click unfavorite on Favorites page
   - Shows error state with `Try again` retry button when API fails
   - Falls back to placeholder artwork when poster image fails to load
   - Restores filter state from URL query parameters on load
   - Opens and closes the accessible mobile navigation drawer via Escape

*(Note: Frontend tests mock `moviesApi` and `statisticsApi` in jsdom; Recharts `ResponsiveContainer` logs a benign 0×0 dimension warning to stderr in jsdom because jsdom has no CSS layout engine.)*

## Live Verification Notes

- Verified live Express server (`http://localhost:5000`) + Vite dev proxy (`http://localhost:5173/api`) with `npm run seed` (10 demo movies) and confirmed `npm run seed` skips when data already exists.
- Live headless Chrome DevTools browser verification at `360px`, `768px`, and `1440px` could not be executed in this environment because Chrome remote debugging (`DevToolsActivePort`) was not active.
