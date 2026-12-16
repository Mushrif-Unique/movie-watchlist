import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Star } from 'lucide-react';
import { useMoviesCollection } from '../hooks/useMoviesCollection.js';
import { MovieCard } from '../components/movies/MovieCard.jsx';
import { LoadingState } from '../components/ui/LoadingState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';

export function WatchedPage() {
  const queryParams = useMemo(
    () => ({ status: 'WATCHED', sort: 'watchedDate', order: 'desc' }),
    []
  );

  const { movies, loading, error, updatingIds, reload, toggleFavorite } =
    useMoviesCollection(queryParams);

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text">Watched</h1>
          <p className="mt-1 text-sm text-text/75">
            {loading
              ? 'Loading completed movies...'
              : `${movies.length} completed movie${movies.length === 1 ? '' : 's'}`}
          </p>
        </div>

        <Link
          to="/watchlist"
          className="inline-flex items-center justify-center rounded-lg border border-text/20 px-4 py-2 text-sm font-medium text-text hover:bg-text/10 transition-colors self-start sm:self-auto"
        >
          View Watchlist
        </Link>
      </div>

      {loading ? (
        <LoadingState label="Loading watched movies..." />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : movies.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No watched movies yet"
          description="Once you finish a movie from your watchlist, mark it as Watched to track completion dates and ratings."
          action={
            <Link
              to="/watchlist"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-text hover:bg-primary/90 transition-colors"
            >
              Go to Watchlist
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              showWatchedDate
              isUpdating={Boolean(updatingIds[movie.id])}
              onToggleFavorite={(target) => toggleFavorite(target)}
              footer={
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 text-text/75">
                    <Star
                      className={`h-3.5 w-3.5 ${
                        typeof movie.rating === 'number'
                          ? 'fill-rating text-rating'
                          : 'text-text/40'
                      }`}
                      aria-hidden="true"
                    />
                    {typeof movie.rating === 'number' ? `Rated ${movie.rating}/10` : 'Not rated'}
                  </span>
                  <Link
                    to={`/movies/${movie.id}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {movie.review ? 'View review' : 'Rate & review'}
                  </Link>
                </div>
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
