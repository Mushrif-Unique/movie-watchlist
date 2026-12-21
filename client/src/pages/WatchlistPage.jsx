import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, CheckCircle2, PlayCircle, Plus } from 'lucide-react';
import { useMoviesCollection } from '../hooks/useMoviesCollection.js';
import { MovieCard } from '../components/movies/MovieCard.jsx';
import { LoadingState } from '../components/ui/LoadingState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';

export function WatchlistPage() {
  const [tab, setTab] = useState('ALL');
  const queryParams = useMemo(
    () => ({ status: 'PLANNED,WATCHING', sort: 'addedDate', order: 'desc' }),
    []
  );

  const { movies, loading, error, updatingIds, reload, toggleFavorite, changeStatus } =
    useMoviesCollection(queryParams);

  const visibleMovies = useMemo(() => {
    if (tab === 'ALL') return movies;
    return movies.filter((movie) => movie.status === tab);
  }, [movies, tab]);

  const plannedCount = movies.filter((m) => m.status === 'PLANNED').length;
  const watchingCount = movies.filter((m) => m.status === 'WATCHING').length;

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text">Watchlist</h1>
          <p className="mt-1 text-sm text-text/75">
            Movies queued to watch or currently in progress.
          </p>
        </div>

        <Link
          to="/movies/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-text hover:bg-primary/90 transition-colors self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add to Watchlist
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter watchlist by status">
        {[
          { key: 'ALL', label: `All (${movies.length})` },
          { key: 'PLANNED', label: `Planned (${plannedCount})` },
          { key: 'WATCHING', label: `Watching (${watchingCount})` },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            onClick={() => setTab(item.key)}
            className={`rounded-lg px-3.5 py-2 text-sm font-medium border transition-colors ${
              tab === item.key
                ? 'bg-primary border-primary text-text'
                : 'bg-surface border-text/15 text-text/80 hover:text-text hover:border-text/30'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState label="Loading watchlist..." />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : visibleMovies.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title={tab === 'ALL' ? 'Your watchlist is empty' : `No ${tab.toLowerCase()} movies`}
          description="Add movies you want to watch soon and track your progress here."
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
          {visibleMovies.map((movie) => {
            const busy = Boolean(updatingIds[movie.id]);
            return (
              <MovieCard
                key={movie.id}
                movie={movie}
                isUpdating={busy}
                onToggleFavorite={(target) => toggleFavorite(target)}
                footer={
                  <div className="flex flex-wrap gap-2">
                    {movie.status === 'PLANNED' ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          changeStatus(movie, 'WATCHING', {
                            allowedStatuses: ['PLANNED', 'WATCHING'],
                          })
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-status-watching/40 bg-status-watching/15 px-2.5 py-1.5 text-xs font-medium text-status-watching hover:bg-status-watching/25 transition-colors disabled:opacity-50"
                      >
                        <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Start Watching
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          changeStatus(movie, 'PLANNED', {
                            allowedStatuses: ['PLANNED', 'WATCHING'],
                          })
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-text/20 bg-background/60 px-2.5 py-1.5 text-xs font-medium text-text/80 hover:text-text transition-colors disabled:opacity-50"
                      >
                        <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                        Move to Planned
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        changeStatus(movie, 'WATCHED', {
                          allowedStatuses: ['PLANNED', 'WATCHING'],
                        })
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-status-watched/40 bg-status-watched/15 px-2.5 py-1.5 text-xs font-medium text-status-watched hover:bg-status-watched/25 transition-colors disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Mark Watched
                    </button>
                  </div>
                }
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
