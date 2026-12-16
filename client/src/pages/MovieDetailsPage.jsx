import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Edit3,
  Heart,
  Loader2,
  Save,
  Trash2,
  User,
} from 'lucide-react';
import { MAX_REVIEW_LENGTH, MOVIE_STATUSES } from '../../../shared/movieConstants.js';
import { moviesApi } from '../api/moviesApi.js';
import { getApiError } from '../api/client.js';
import { useToast } from '../hooks/useToast.js';
import {
  STATUS_CONFIG,
  formatDisplayDate,
  formatDuration,
  getTodayDateString,
} from '../utils/formatters.js';
import { MoviePoster } from '../components/ui/MoviePoster.jsx';
import { StatusBadge } from '../components/ui/StatusBadge.jsx';
import { RatingBadge, RatingPicker } from '../components/movies/RatingPicker.jsx';
import { LoadingState } from '../components/ui/LoadingState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';

export function MovieDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isMutating, setIsMutating] = useState(false);

  const [reviewDraft, setReviewDraft] = useState('');
  const [isSavingReview, setIsSavingReview] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadMovie = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await moviesApi.getById(id);
      setMovie(data);
      setReviewDraft(data.review || '');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadMovie();
  }, [loadMovie]);

  async function patchMovie(payload, successMessage) {
    setIsMutating(true);
    try {
      const updated = await moviesApi.update(movie.id, payload);
      setMovie(updated);
      if (successMessage) {
        showToast(successMessage, 'success');
      }
    } catch (err) {
      showToast(getApiError(err).message, 'error');
    } finally {
      setIsMutating(false);
    }
  }

  async function handleReviewSubmit(event) {
    event.preventDefault();
    const trimmed = reviewDraft.trim();
    setIsSavingReview(true);
    try {
      const updated = await moviesApi.update(movie.id, {
        review: trimmed === '' ? null : trimmed,
      });
      setMovie(updated);
      setReviewDraft(updated.review || '');
      showToast(trimmed === '' ? 'Review cleared' : 'Review saved', 'success');
    } catch (err) {
      showToast(getApiError(err).message, 'error');
    } finally {
      setIsSavingReview(false);
    }
  }

  async function handleConfirmDelete() {
    setIsDeleting(true);
    try {
      await moviesApi.remove(movie.id);
      showToast(`Deleted "${movie.title}"`, 'success');
      navigate('/movies', { replace: true });
    } catch (err) {
      showToast(getApiError(err).message, 'error');
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  }

  if (loading) {
    return <LoadingState label="Loading movie details..." />;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Link
          to="/movies"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-text/75 hover:text-text"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to All Movies
        </Link>
        <ErrorState
          title={error.code === 'NOT_FOUND' ? 'Movie not found' : 'Could not load movie'}
          message={error.message}
          onRetry={error.code === 'NOT_FOUND' ? undefined : loadMovie}
        />
      </div>
    );
  }

  if (!movie) return null;

  const durationLabel = formatDuration(movie.duration);
  const today = getTodayDateString();
  const reviewChanged = (reviewDraft.trim() || '') !== (movie.review || '');

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/movies"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-text/75 hover:text-text transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to All Movies
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to={`/movies/${movie.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-text/20 bg-surface px-3.5 py-2 text-sm font-medium text-text hover:bg-text/10 transition-colors"
          >
            <Edit3 className="h-4 w-4" aria-hidden="true" />
            Edit
          </Link>
          <button
            type="button"
            onClick={() => setShowDeleteDialog(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-danger/50 bg-danger/10 px-3.5 py-2 text-sm font-medium text-danger hover:bg-danger/20 transition-colors"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete
          </button>
        </div>
      </div>

      {/* Hero / Metadata Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 rounded-xl bg-surface border border-text/10 p-5 sm:p-6">
        <div className="mx-auto w-full max-w-[260px] md:max-w-none">
          <MoviePoster
            posterUrl={movie.posterUrl}
            title={movie.title}
            releaseYear={movie.releaseYear}
            className="aspect-[2/3] w-full rounded-xl"
          />
        </div>

        <div className="md:col-span-2 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-text">{movie.title}</h1>
                <div className="mt-2 flex flex-wrap items-center gap-2.5 text-sm text-text/75">
                  {movie.releaseYear ? <span>{movie.releaseYear}</span> : null}
                  {movie.genre ? (
                    <span className="rounded-md bg-background/70 px-2.5 py-0.5 text-xs font-medium border border-text/10">
                      {movie.genre}
                    </span>
                  ) : null}
                  {durationLabel ? (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-4 w-4" aria-hidden="true" />
                      {durationLabel}
                    </span>
                  ) : null}
                  {movie.director ? (
                    <span className="inline-flex items-center gap-1">
                      <User className="h-4 w-4" aria-hidden="true" />
                      {movie.director}
                    </span>
                  ) : null}
                </div>
              </div>

              <button
                type="button"
                disabled={isMutating}
                aria-pressed={movie.isFavorite}
                onClick={() =>
                  patchMovie(
                    { isFavorite: !movie.isFavorite },
                    !movie.isFavorite ? 'Added to favorites' : 'Removed from favorites'
                  )
                }
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors disabled:opacity-50 ${
                  movie.isFavorite
                    ? 'border-primary bg-primary/20 text-text'
                    : 'border-text/20 bg-background/60 text-text/85 hover:border-text/40'
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${movie.isFavorite ? 'fill-primary text-primary' : ''}`}
                  aria-hidden="true"
                />
                {movie.isFavorite ? 'Favorited' : 'Favorite'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={movie.status} size="md" />
              <RatingBadge rating={movie.rating} />
              <span className="inline-flex items-center gap-1 text-xs text-text/65">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                Added {formatDisplayDate(movie.addedDate)}
              </span>
            </div>

            {movie.description ? (
              <p className="text-sm sm:text-base text-text/85 leading-relaxed whitespace-pre-line">
                {movie.description}
              </p>
            ) : (
              <p className="text-sm italic text-text/55">No synopsis provided.</p>
            )}
          </div>

          {/* Quick Status & Watched Date Controls */}
          <div className="space-y-4 pt-4 border-t border-text/10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-text/65 mb-2">
                Viewing Status
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Change viewing status">
                {MOVIE_STATUSES.map((statusOption) => {
                  const isActive = movie.status === statusOption;
                  return (
                    <button
                      key={statusOption}
                      type="button"
                      disabled={isMutating || isActive}
                      aria-pressed={isActive}
                      onClick={() =>
                        patchMovie(
                          { status: statusOption },
                          `Status updated to ${STATUS_CONFIG[statusOption].label}`
                        )
                      }
                      className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-primary border-primary text-text cursor-default'
                          : 'bg-background/60 border-text/20 text-text/80 hover:text-text hover:border-text/40 disabled:opacity-50'
                      }`}
                    >
                      {STATUS_CONFIG[statusOption].label}
                    </button>
                  );
                })}
              </div>
            </div>

            {movie.status === 'WATCHED' ? (
              <div className="flex flex-wrap items-end gap-3">
                <div>
                  <label
                    htmlFor="detail-watched-date"
                    className="block text-xs font-medium text-text/75 mb-1"
                  >
                    Watched Date
                  </label>
                  <input
                    id="detail-watched-date"
                    type="date"
                    max={today}
                    disabled={isMutating}
                    value={movie.watchedDate || ''}
                    onChange={(e) =>
                      patchMovie(
                        { watchedDate: e.target.value || null },
                        e.target.value ? 'Watched date updated' : 'Watched date cleared'
                      )
                    }
                    className="rounded-lg bg-background border border-text/20 px-3 py-1.5 text-sm text-text"
                  />
                </div>
                {movie.watchedDate ? (
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => patchMovie({ watchedDate: null }, 'Watched date cleared')}
                    className="rounded-lg border border-text/20 px-3 py-1.5 text-xs font-medium text-text/75 hover:text-text hover:bg-text/10 transition-colors"
                  >
                    Clear date
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Rating & Review Card */}
      <div className="rounded-xl bg-surface border border-text/10 p-5 sm:p-6 space-y-6">
        <RatingPicker
          value={movie.rating}
          disabled={isMutating}
          label="Your Rating"
          onChange={(nextRating) =>
            patchMovie(
              { rating: nextRating },
              nextRating ? `Rated ${nextRating}/10` : 'Rating cleared'
            )
          }
        />

        <form onSubmit={handleReviewSubmit} className="space-y-3 pt-4 border-t border-text/10">
          <div className="flex items-center justify-between">
            <label htmlFor="detail-review" className="text-sm font-medium text-text">
              Your Review
            </label>
            <span className="text-xs text-text/55">
              {reviewDraft.length}/{MAX_REVIEW_LENGTH}
            </span>
          </div>
          <textarea
            id="detail-review"
            rows={4}
            maxLength={MAX_REVIEW_LENGTH}
            value={reviewDraft}
            onChange={(e) => setReviewDraft(e.target.value)}
            placeholder="Write your review and personal takeaways..."
            className="w-full rounded-lg bg-background border border-text/20 px-3.5 py-2.5 text-sm text-text placeholder:text-text/45"
          />
          <div className="flex flex-wrap items-center justify-end gap-3">
            {movie.review ? (
              <button
                type="button"
                disabled={isSavingReview}
                onClick={async () => {
                  setReviewDraft('');
                  setIsSavingReview(true);
                  try {
                    const updated = await moviesApi.update(movie.id, { review: null });
                    setMovie(updated);
                    showToast('Review cleared', 'success');
                  } catch (err) {
                    showToast(getApiError(err).message, 'error');
                  } finally {
                    setIsSavingReview(false);
                  }
                }}
                className="rounded-lg border border-text/20 px-4 py-2 text-sm font-medium text-text/80 hover:bg-text/10 transition-colors disabled:opacity-50"
              >
                Clear Review
              </button>
            ) : null}
            <button
              type="submit"
              disabled={isSavingReview || !reviewChanged}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-text hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {isSavingReview ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Save Review
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Delete movie?"
        message={`Are you sure you want to delete "${movie.title}"? This action cannot be undone.`}
        confirmLabel="Delete Movie"
        isBusy={isDeleting}
        onCancel={() => setShowDeleteDialog(false)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
