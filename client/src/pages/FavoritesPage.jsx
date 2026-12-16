import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Heart, HeartOff } from 'lucide-react';
import { useMoviesCollection } from '../hooks/useMoviesCollection.js';
import { MovieCard } from '../components/movies/MovieCard.jsx';
import { LoadingState } from '../components/ui/LoadingState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';

export function FavoritesPage() {
  const queryParams = useMemo(() => ({ favorite: 'true', sort: 'addedDate', order: 'desc' }), []);

  const { movies, loading, error, updatingIds, reload, toggleFavorite } =
    useMoviesCollection(queryParams);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Favorites</h1>
        <p className="mt-1 text-sm text-text/75">
          {loading
            ? 'Loading favorite movies...'
            : `${movies.length} favorite movie${movies.length === 1 ? '' : 's'}`}
        </p>
      </div>

      {loading ? (
        <LoadingState label="Loading favorites..." />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : movies.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favorite movies yet"
          description="Tap the heart icon on any movie to highlight your all-time favorites here."
          action={
            <Link
              to="/movies"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-text hover:bg-primary/90 transition-colors"
            >
              Browse All Movies
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {movies.map((movie) => {
            const busy = Boolean(updatingIds[movie.id]);
            return (
              <MovieCard
                key={movie.id}
                movie={movie}
                isUpdating={busy}
                onToggleFavorite={(target) =>
                  toggleFavorite(target, { removeOnUnfavorite: true })
                }
                footer={
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => toggleFavorite(movie, { removeOnUnfavorite: true })}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-text/20 bg-background/60 px-3 py-1.5 text-xs font-medium text-text/85 hover:bg-text/10 transition-colors disabled:opacity-50"
                  >
                    <HeartOff className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove from favorites
                  </button>
                }
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
