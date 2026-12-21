import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowDownUp, Film, Plus, RotateCcw, Search, X } from 'lucide-react';
import {
  MIN_RATING,
  MIN_RELEASE_YEAR,
  MOVIE_GENRES,
  MOVIE_STATUSES,
  getMaxReleaseYear,
} from '../../../shared/movieConstants.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useMoviesCollection } from '../hooks/useMoviesCollection.js';
import { STATUS_CONFIG } from '../utils/formatters.js';
import { MovieCard } from '../components/movies/MovieCard.jsx';
import { LoadingState } from '../components/ui/LoadingState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';

const SORT_OPTIONS = [
  { value: 'addedDate', label: 'Recently Added' },
  { value: 'title', label: 'Title' },
  { value: 'releaseYear', label: 'Release Year' },
  { value: 'rating', label: 'Rating' },
  { value: 'watchedDate', label: 'Watched Date' },
  { value: 'duration', label: 'Duration' },
];

export function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const maxYear = getMaxReleaseYear();

  const urlSearch = searchParams.get('search') || '';
  const genre = searchParams.get('genre') || '';
  const urlYear = searchParams.get('year') || '';
  const status = searchParams.get('status') || '';
  const minRating = searchParams.get('minRating') || '';
  const favorite = searchParams.get('favorite') || '';
  const sort = searchParams.get('sort') || 'addedDate';
  const order = searchParams.get('order') || 'desc';

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [yearInput, setYearInput] = useState(urlYear);
  const lastCommittedSearch = useRef(urlSearch);
  const lastCommittedYear = useRef(urlYear);

  const debouncedSearch = useDebounce(searchInput, 300);
  const debouncedYear = useDebounce(yearInput, 300);

  const updateParam = useCallback(
    (key, value) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value === '' || value === null || value === undefined) {
            next.delete(key);
          } else {
            next.set(key, value);
          }
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  // Sync external URL changes (e.g. Back navigation, Clear Filters) into local inputs
  useEffect(() => {
    if (urlSearch !== lastCommittedSearch.current) {
      setSearchInput(urlSearch);
      lastCommittedSearch.current = urlSearch;
    }
  }, [urlSearch]);

  useEffect(() => {
    if (urlYear !== lastCommittedYear.current) {
      setYearInput(urlYear);
      lastCommittedYear.current = urlYear;
    }
  }, [urlYear]);

  // Push debounced search to URL query params
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed !== urlSearch) {
      lastCommittedSearch.current = trimmed;
      updateParam('search', trimmed);
    }
  }, [debouncedSearch, urlSearch, updateParam]);

  // Push valid debounced year to URL query params
  useEffect(() => {
    const trimmed = debouncedYear.trim();
    if (trimmed === '') {
      if (urlYear !== '') {
        lastCommittedYear.current = '';
        updateParam('year', '');
      }
      return;
    }
    const parsed = Number(trimmed);
    if (Number.isInteger(parsed) && parsed >= MIN_RELEASE_YEAR && parsed <= maxYear) {
      const normalized = String(parsed);
      if (normalized !== urlYear) {
        lastCommittedYear.current = normalized;
        updateParam('year', normalized);
      }
    }
  }, [debouncedYear, urlYear, maxYear, updateParam]);

  const yearWarning =
    yearInput.trim() !== '' &&
    (!Number.isInteger(Number(yearInput)) ||
      Number(yearInput) < MIN_RELEASE_YEAR ||
      Number(yearInput) > maxYear)
      ? `Enter a year from ${MIN_RELEASE_YEAR} to ${maxYear}`
      : null;

  const queryParams = useMemo(
    () => ({
      search: urlSearch,
      genre,
      year: urlYear,
      status,
      minRating,
      favorite,
      sort,
      order,
    }),
    [urlSearch, genre, urlYear, status, minRating, favorite, sort, order]
  );

  const { movies, loading, error, updatingIds, reload, toggleFavorite } =
    useMoviesCollection(queryParams);

  const hasActiveFilters = Boolean(
    urlSearch ||
    yearInput ||
    genre ||
    status ||
    minRating ||
    favorite ||
    sort !== 'addedDate' ||
    order !== 'desc'
  );

  function handleClearFilters() {
    lastCommittedSearch.current = '';
    lastCommittedYear.current = '';
    setSearchInput('');
    setYearInput('');
    setSearchParams(new URLSearchParams(), { replace: true });
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text">All Movies</h1>
          <p className="mt-1 text-sm text-text/75">
            {loading
              ? 'Loading your catalog...'
              : `${movies.length} movie${movies.length === 1 ? '' : 's'} shown`}
          </p>
        </div>

        <Link
          to="/movies/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-text hover:bg-primary/90 transition-colors self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Movie
        </Link>
      </div>

      {/* Filters & Sorting Bar */}
      <div className="rounded-xl bg-surface border border-text/10 p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search */}
          <div className="sm:col-span-2">
            <label htmlFor="filter-search" className="block text-xs font-medium text-text/75 mb-1">
              Search by title
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text/50"
                aria-hidden="true"
              />
              <input
                id="filter-search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search movie titles..."
                className="w-full rounded-lg bg-background border border-text/20 pl-9 pr-9 py-2 text-sm text-text placeholder:text-text/45"
              />
              {searchInput ? (
                <button
                  type="button"
                  onClick={() => {
                    lastCommittedSearch.current = '';
                    setSearchInput('');
                    updateParam('search', '');
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-text/60 hover:text-text"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          {/* Genre */}
          <div>
            <label htmlFor="filter-genre" className="block text-xs font-medium text-text/75 mb-1">
              Genre
            </label>
            <select
              id="filter-genre"
              value={genre}
              onChange={(e) => updateParam('genre', e.target.value)}
              className="w-full rounded-lg bg-background border border-text/20 px-3 py-2 text-sm text-text"
            >
              <option value="">All genres</option>
              {MOVIE_GENRES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <label htmlFor="filter-status" className="block text-xs font-medium text-text/75 mb-1">
              Status
            </label>
            <select
              id="filter-status"
              value={status}
              onChange={(e) => updateParam('status', e.target.value)}
              className="w-full rounded-lg bg-background border border-text/20 px-3 py-2 text-sm text-text"
            >
              <option value="">All statuses</option>
              <option value="PLANNED,WATCHING">Watchlist (Planned + Watching)</option>
              {MOVIE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_CONFIG[s].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          {/* Year */}
          <div>
            <label htmlFor="filter-year" className="block text-xs font-medium text-text/75 mb-1">
              Release Year
            </label>
            <input
              id="filter-year"
              type="number"
              min={MIN_RELEASE_YEAR}
              max={maxYear}
              value={yearInput}
              onChange={(e) => setYearInput(e.target.value)}
              placeholder="Any year"
              className="w-full rounded-lg bg-background border border-text/20 px-3 py-2 text-sm text-text placeholder:text-text/45"
            />
            {yearWarning ? <p className="mt-1 text-[11px] text-rating">{yearWarning}</p> : null}
          </div>

          {/* Min Rating */}
          <div>
            <label htmlFor="filter-rating" className="block text-xs font-medium text-text/75 mb-1">
              Minimum Rating
            </label>
            <select
              id="filter-rating"
              value={minRating}
              onChange={(e) => updateParam('minRating', e.target.value)}
              className="w-full rounded-lg bg-background border border-text/20 px-3 py-2 text-sm text-text"
            >
              <option value="">Any rating</option>
              {Array.from({ length: 10 - MIN_RATING + 1 }, (_, idx) => 10 - idx).map((r) => (
                <option key={r} value={String(r)}>
                  {r}+ / 10
                </option>
              ))}
            </select>
          </div>

          {/* Sort field */}
          <div>
            <label htmlFor="filter-sort" className="block text-xs font-medium text-text/75 mb-1">
              Sort by
            </label>
            <select
              id="filter-sort"
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="w-full rounded-lg bg-background border border-text/20 px-3 py-2 text-sm text-text"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Sort order & Favorites */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateParam('order', order === 'asc' ? 'desc' : 'asc')}
              aria-label={`Sort order: ${order === 'asc' ? 'Ascending' : 'Descending'}. Click to toggle.`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-background border border-text/20 px-3 py-2 text-sm font-medium text-text hover:border-text/40 transition-colors"
            >
              <ArrowDownUp className="h-4 w-4" aria-hidden="true" />
              <span>{order === 'asc' ? 'Asc' : 'Desc'}</span>
            </button>

            <button
              type="button"
              aria-pressed={favorite === 'true'}
              onClick={() => updateParam('favorite', favorite === 'true' ? '' : 'true')}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                favorite === 'true'
                  ? 'border-primary bg-primary/20 text-text'
                  : 'border-text/20 bg-background text-text/80 hover:border-text/40'
              }`}
            >
              Favorites
            </button>
          </div>

          {/* Clear filters */}
          <div className="flex justify-end">
            <button
              type="button"
              disabled={!hasActiveFilters}
              onClick={handleClearFilters}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-text/20 px-3 py-2 text-sm font-medium text-text hover:bg-text/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Clear filters
            </button>
          </div>
        </div>
      </div>

      {/* Movie Grid States */}
      {loading ? (
        <LoadingState label="Loading movies..." />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : movies.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            icon={Search}
            title="No movies match your filters"
            description="Try adjusting your search query or clearing active filters."
            action={
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-text hover:bg-primary/90 transition-colors"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Clear all filters
              </button>
            }
          />
        ) : (
          <EmptyState
            icon={Film}
            title="Your movie catalog is empty"
            description="Start building your personal collection by adding your first movie."
            action={
              <Link
                to="/movies/new"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-text hover:bg-primary/90 transition-colors"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add your first movie
              </Link>
            }
          />
        )
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              isUpdating={Boolean(updatingIds[movie.id])}
              onToggleFavorite={(target) => toggleFavorite(target)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
