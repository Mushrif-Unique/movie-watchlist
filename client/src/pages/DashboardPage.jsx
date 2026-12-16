import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, CheckCircle2, Film, Plus, Star } from 'lucide-react';
import { moviesApi } from '../api/moviesApi.js';
import { statisticsApi } from '../api/statisticsApi.js';
import { getApiError } from '../api/client.js';
import { useToast } from '../hooks/useToast.js';
import { MovieCard } from '../components/movies/MovieCard.jsx';
import { LoadingState } from '../components/ui/LoadingState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';

export function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [recentMovies, setRecentMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingIds, setUpdatingIds] = useState({});
  const { showToast } = useToast();

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsData, moviesData] = await Promise.all([
        statisticsApi.get(),
        moviesApi.list({ sort: 'addedDate', order: 'desc' }),
      ]);
      setStats(statsData);
      setRecentMovies(moviesData.slice(0, 8));
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleToggleFavorite(movie) {
    const nextFavorite = !movie.isFavorite;
    setUpdatingIds((prev) => ({ ...prev, [movie.id]: true }));
    try {
      const updated = await moviesApi.update(movie.id, { isFavorite: nextFavorite });
      setRecentMovies((prev) => prev.map((item) => (item.id === movie.id ? updated : item)));
      showToast(
        nextFavorite
          ? `Added "${movie.title}" to favorites`
          : `Removed "${movie.title}" from favorites`,
        'success'
      );
    } catch (err) {
      showToast(getApiError(err).message, 'error');
    } finally {
      setUpdatingIds((prev) => {
        const copy = { ...prev };
        delete copy[movie.id];
        return copy;
      });
    }
  }

  const watchlistTotal = stats
    ? (stats.statusCounts.PLANNED || 0) + (stats.statusCounts.WATCHING || 0)
    : 0;

  return (
    <section className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text">Dashboard</h1>
          <p className="mt-1 text-sm text-text/75">
            Track your personal movie collection, watchlist progress, and ratings.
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

      {loading ? (
        <LoadingState label="Loading dashboard..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadDashboard} />
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <Link
              to="/movies"
              className="rounded-xl bg-surface border border-text/10 p-5 hover:border-text/25 transition-colors"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-text/65">
                  Total Movies
                </p>
                <Film className="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <p className="mt-3 text-3xl font-bold text-text">{stats?.totalMovies ?? 0}</p>
              <p className="mt-1 text-xs text-text/65">
                {stats?.favoriteCount ?? 0} favorite{stats?.favoriteCount === 1 ? '' : 's'}
              </p>
            </Link>

            <Link
              to="/watched"
              className="rounded-xl bg-surface border border-text/10 p-5 hover:border-text/25 transition-colors"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-text/65">
                  Watched
                </p>
                <CheckCircle2 className="h-5 w-5 text-status-watched" aria-hidden="true" />
              </div>
              <p className="mt-3 text-3xl font-bold text-text">
                {stats?.statusCounts?.WATCHED ?? 0}
              </p>
              <p className="mt-1 text-xs text-text/65">
                {stats?.completionRate ?? 0}% of collection
              </p>
            </Link>

            <Link
              to="/watchlist"
              className="rounded-xl bg-surface border border-text/10 p-5 hover:border-text/25 transition-colors"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-text/65">
                  Watchlist
                </p>
                <Bookmark className="h-5 w-5 text-status-watching" aria-hidden="true" />
              </div>
              <p className="mt-3 text-3xl font-bold text-text">{watchlistTotal}</p>
              <p className="mt-1 text-xs text-text/65">
                {stats?.statusCounts?.PLANNED ?? 0} planned · {stats?.statusCounts?.WATCHING ?? 0}{' '}
                watching
              </p>
            </Link>

            <Link
              to="/statistics"
              className="rounded-xl bg-surface border border-text/10 p-5 hover:border-text/25 transition-colors"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-text/65">
                  Average Rating
                </p>
                <Star className="h-5 w-5 text-rating fill-rating" aria-hidden="true" />
              </div>
              <p className="mt-3 text-3xl font-bold text-text">
                {stats?.averageRating !== null && stats?.averageRating !== undefined
                  ? `${stats.averageRating}/10`
                  : '—'}
              </p>
              <p className="mt-1 text-xs text-text/65">
                {stats?.ratedCount
                  ? `Across ${stats.ratedCount} rated movie${stats.ratedCount === 1 ? '' : 's'}`
                  : 'No ratings recorded yet'}
              </p>
            </Link>
          </div>

          {/* Recently Added Movies */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-text">Recently Added</h2>
              <Link
                to="/movies"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                View all
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {recentMovies.length === 0 ? (
              <EmptyState
                icon={Film}
                title="No movies added yet"
                description="Add your first movie to start tracking your watchlist, ratings, and viewing statistics."
                action={
                  <Link
                    to="/movies/new"
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-text hover:bg-primary/90 transition-colors"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add Movie
                  </Link>
                }
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {recentMovies.map((movie) => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    isUpdating={Boolean(updatingIds[movie.id])}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
