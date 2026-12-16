import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BarChart3, Clock, Film, Heart, Plus, Star } from 'lucide-react';
import { statisticsApi } from '../api/statisticsApi.js';
import { getApiError } from '../api/client.js';
import { formatDuration, formatWatchTime } from '../utils/formatters.js';
import { GenreDistributionChart } from '../components/charts/GenreDistributionChart.jsx';
import { ViewingActivityChart } from '../components/charts/ViewingActivityChart.jsx';
import { LoadingState } from '../components/ui/LoadingState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';

export function StatisticsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadStatistics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await statisticsApi.get();
      setStats(data);
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatistics();
  }, [loadStatistics]);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Statistics</h1>
        <p className="mt-1 text-sm text-text/75">
          Insights into your viewing activity, genres, ratings, and total watch time.
        </p>
      </div>

      {loading ? (
        <LoadingState label="Calculating viewing statistics..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadStatistics} />
      ) : !stats || stats.totalMovies === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No statistics yet"
          description="Add movies and mark some as watched to unlock charts and viewing insights."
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
        <>
          {/* Key Insights Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="rounded-xl bg-surface border border-text/10 p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-text/65">
                  Total Watch Time
                </p>
                <Clock className="h-5 w-5 text-status-watching" aria-hidden="true" />
              </div>
              <p className="mt-3 text-3xl font-bold text-text">
                {formatWatchTime(stats.totalWatchTimeMinutes)}
              </p>
              <p className="mt-1 text-xs text-text/65">
                {stats.totalWatchTimeMinutes.toLocaleString()} min across{' '}
                {stats.watchedWithDurationCount} timed watched movie
                {stats.watchedWithDurationCount === 1 ? '' : 's'}
              </p>
            </div>

            <div className="rounded-xl bg-surface border border-text/10 p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-text/65">
                  Average Rating
                </p>
                <Star className="h-5 w-5 text-rating fill-rating" aria-hidden="true" />
              </div>
              <p className="mt-3 text-3xl font-bold text-text">
                {stats.averageRating !== null ? `${stats.averageRating}/10` : '—'}
              </p>
              <p className="mt-1 text-xs text-text/65">
                {stats.ratedCount} rated out of {stats.totalMovies} movies
              </p>
            </div>

            <div className="rounded-xl bg-surface border border-text/10 p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-text/65">
                  Top Genre
                </p>
                <Award className="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <p className="mt-3 text-3xl font-bold text-text truncate">
                {stats.topGenre || '—'}
              </p>
              <p className="mt-1 text-xs text-text/65">
                Completion rate: {stats.completionRate}% ({stats.statusCounts.WATCHED} watched)
              </p>
            </div>

            <div className="rounded-xl bg-surface border border-text/10 p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-text/65">
                  Average Runtime
                </p>
                <Heart className="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <p className="mt-3 text-3xl font-bold text-text">
                {stats.averageDurationMinutes
                  ? formatDuration(stats.averageDurationMinutes)
                  : '—'}
              </p>
              <p className="mt-1 text-xs text-text/65">
                {stats.favoriteCount} favorite{stats.favoriteCount === 1 ? '' : 's'} saved
              </p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl bg-surface border border-text/10 p-5">
              <h2 className="text-lg font-semibold text-text">Genre Distribution</h2>
              <p className="mt-0.5 text-xs text-text/65 mb-4">
                Number of movies across categories in your collection
              </p>
              <GenreDistributionChart data={stats.genreDistribution} />
            </div>

            <div className="rounded-xl bg-surface border border-text/10 p-5">
              <h2 className="text-lg font-semibold text-text">Viewing Activity (Last 12 Months)</h2>
              <p className="mt-0.5 text-xs text-text/65 mb-4">
                Movies completed per month based on watched dates
              </p>
              <ViewingActivityChart data={stats.watchedPerMonth} />
            </div>
          </div>

          {/* Status Breakdown */}
          <div className="rounded-xl bg-surface border border-text/10 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-text">Status Breakdown</h2>
              <span className="inline-flex items-center gap-1.5 text-xs text-text/70">
                <Film className="h-4 w-4" aria-hidden="true" />
                {stats.totalMovies} total
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  key: 'PLANNED',
                  label: 'Planned',
                  count: stats.statusCounts.PLANNED,
                  barClass: 'bg-status-planned',
                },
                {
                  key: 'WATCHING',
                  label: 'Watching',
                  count: stats.statusCounts.WATCHING,
                  barClass: 'bg-status-watching',
                },
                {
                  key: 'WATCHED',
                  label: 'Watched',
                  count: stats.statusCounts.WATCHED,
                  barClass: 'bg-status-watched',
                },
              ].map((item) => {
                const pct =
                  stats.totalMovies > 0 ? Math.round((item.count / stats.totalMovies) * 100) : 0;
                return (
                  <div
                    key={item.key}
                    className="rounded-lg bg-background/60 border border-text/10 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-text">{item.label}</span>
                      <span className="font-semibold text-text">
                        {item.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-text/10">
                      <div
                        className={`h-full rounded-full ${item.barClass}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
