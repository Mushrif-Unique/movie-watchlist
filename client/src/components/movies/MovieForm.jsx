import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Loader2, Save } from 'lucide-react';
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_REVIEW_LENGTH,
  MAX_TITLE_LENGTH,
  MIN_RELEASE_YEAR,
  MOVIE_GENRES,
  MOVIE_STATUSES,
  getMaxReleaseYear,
} from '../../../../shared/movieConstants.js';
import { STATUS_CONFIG, getTodayDateString } from '../../utils/formatters.js';
import { MoviePoster } from '../ui/MoviePoster.jsx';
import { RatingPicker } from './RatingPicker.jsx';

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function buildInitialState(initialData) {
  return {
    title: initialData?.title ?? '',
    releaseYear: initialData?.releaseYear != null ? String(initialData.releaseYear) : '',
    genre: initialData?.genre ?? '',
    duration: initialData?.duration != null ? String(initialData.duration) : '',
    director: initialData?.director ?? '',
    posterUrl: initialData?.posterUrl ?? '',
    description: initialData?.description ?? '',
    status: initialData?.status ?? 'PLANNED',
    rating: initialData?.rating ?? null,
    review: initialData?.review ?? '',
    isFavorite: Boolean(initialData?.isFavorite),
    watchedDate: initialData?.watchedDate ?? '',
  };
}

export function MovieForm({
  initialData = null,
  isSubmitting = false,
  serverErrors = [],
  onSubmit,
  cancelTo = '/movies',
  submitLabel = 'Save Movie',
}) {
  const [form, setForm] = useState(() => buildInitialState(initialData));
  const [errors, setErrors] = useState({});

  const maxYear = getMaxReleaseYear();
  const today = getTodayDateString();

  // Merge server validation details if present
  const mergedErrors = { ...errors };
  for (const item of serverErrors) {
    if (item?.field && !mergedErrors[item.field]) {
      mergedErrors[item.field] = item.message;
    }
  }

  function updateField(field, value) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'status' && value !== 'WATCHED') {
        next.watchedDate = '';
      }
      return next;
    });
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  }

  function validateForm() {
    const nextErrors = {};
    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      nextErrors.title = 'Title is required.';
    } else if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      nextErrors.title = `Title must be at most ${MAX_TITLE_LENGTH} characters.`;
    }

    if (form.releaseYear.trim() !== '') {
      const yr = Number(form.releaseYear);
      if (!Number.isInteger(yr) || yr < MIN_RELEASE_YEAR || yr > maxYear) {
        nextErrors.releaseYear = `Release year must be between ${MIN_RELEASE_YEAR} and ${maxYear}.`;
      }
    }

    if (form.duration.trim() !== '') {
      const dur = Number(form.duration);
      if (!Number.isInteger(dur) || dur <= 0) {
        nextErrors.duration = 'Duration must be a positive whole number in minutes.';
      }
    }

    if (form.posterUrl.trim() !== '' && !isValidHttpUrl(form.posterUrl.trim())) {
      nextErrors.posterUrl = 'Poster URL must be a valid http or https URL.';
    }

    if (form.description.trim().length > MAX_DESCRIPTION_LENGTH) {
      nextErrors.description = `Description must be at most ${MAX_DESCRIPTION_LENGTH} characters.`;
    }

    if (form.review.trim().length > MAX_REVIEW_LENGTH) {
      nextErrors.review = `Review must be at most ${MAX_REVIEW_LENGTH} characters.`;
    }

    if (form.status === 'WATCHED' && form.watchedDate && form.watchedDate > today) {
      nextErrors.watchedDate = 'Watched date cannot be in the future.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!validateForm()) return;

    const payload = {
      title: form.title.trim(),
      releaseYear: form.releaseYear.trim() === '' ? null : Number(form.releaseYear),
      genre: form.genre || null,
      duration: form.duration.trim() === '' ? null : Number(form.duration),
      director: form.director.trim() === '' ? null : form.director.trim(),
      posterUrl: form.posterUrl.trim() === '' ? null : form.posterUrl.trim(),
      description: form.description.trim() === '' ? null : form.description.trim(),
      status: form.status,
      rating: form.rating,
      review: form.review.trim() === '' ? null : form.review.trim(),
      isFavorite: form.isFavorite,
    };

    if (form.status === 'WATCHED') {
      if (form.watchedDate) {
        payload.watchedDate = form.watchedDate;
      } else if (initialData?.status === 'WATCHED') {
        // Explicit null clears an existing watchedDate if the user cleared it
        payload.watchedDate = null;
      }
    } else {
      payload.watchedDate = null;
    }

    onSubmit(payload);
  }

  const inputClass = (hasError) =>
    `w-full rounded-lg bg-background border px-3.5 py-2.5 text-sm text-text placeholder:text-text/45 transition-colors ${
      hasError ? 'border-danger' : 'border-text/20 focus:border-rating'
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5 rounded-xl bg-surface border border-text/10 p-5 sm:p-6">
          <div>
            <label htmlFor="movie-title" className="block text-sm font-medium text-text mb-1.5">
              Title <span className="text-primary">*</span>
            </label>
            <input
              id="movie-title"
              name="title"
              type="text"
              required
              maxLength={MAX_TITLE_LENGTH}
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="e.g., Interstellar"
              aria-invalid={Boolean(mergedErrors.title)}
              aria-describedby={mergedErrors.title ? 'movie-title-error' : undefined}
              className={inputClass(mergedErrors.title)}
            />
            {mergedErrors.title ? (
              <p id="movie-title-error" className="mt-1.5 text-xs text-danger">
                {mergedErrors.title}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="movie-year" className="block text-sm font-medium text-text mb-1.5">
                Release Year
              </label>
              <input
                id="movie-year"
                name="releaseYear"
                type="number"
                min={MIN_RELEASE_YEAR}
                max={maxYear}
                value={form.releaseYear}
                onChange={(e) => updateField('releaseYear', e.target.value)}
                placeholder="2014"
                aria-invalid={Boolean(mergedErrors.releaseYear)}
                aria-describedby={mergedErrors.releaseYear ? 'movie-year-error' : undefined}
                className={inputClass(mergedErrors.releaseYear)}
              />
              {mergedErrors.releaseYear ? (
                <p id="movie-year-error" className="mt-1.5 text-xs text-danger">
                  {mergedErrors.releaseYear}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="movie-genre" className="block text-sm font-medium text-text mb-1.5">
                Genre
              </label>
              <select
                id="movie-genre"
                name="genre"
                value={form.genre}
                onChange={(e) => updateField('genre', e.target.value)}
                className={inputClass(mergedErrors.genre)}
              >
                <option value="">Select genre</option>
                {MOVIE_GENRES.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="movie-duration"
                className="block text-sm font-medium text-text mb-1.5"
              >
                Duration (minutes)
              </label>
              <input
                id="movie-duration"
                name="duration"
                type="number"
                min={1}
                value={form.duration}
                onChange={(e) => updateField('duration', e.target.value)}
                placeholder="169"
                aria-invalid={Boolean(mergedErrors.duration)}
                aria-describedby={mergedErrors.duration ? 'movie-duration-error' : undefined}
                className={inputClass(mergedErrors.duration)}
              />
              {mergedErrors.duration ? (
                <p id="movie-duration-error" className="mt-1.5 text-xs text-danger">
                  {mergedErrors.duration}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="movie-director"
                className="block text-sm font-medium text-text mb-1.5"
              >
                Director
              </label>
              <input
                id="movie-director"
                name="director"
                type="text"
                value={form.director}
                onChange={(e) => updateField('director', e.target.value)}
                placeholder="e.g., Christopher Nolan"
                className={inputClass(mergedErrors.director)}
              />
            </div>

            <div>
              <label
                htmlFor="movie-poster-url"
                className="block text-sm font-medium text-text mb-1.5"
              >
                Poster URL
              </label>
              <input
                id="movie-poster-url"
                name="posterUrl"
                type="url"
                value={form.posterUrl}
                onChange={(e) => updateField('posterUrl', e.target.value)}
                placeholder="https://example.com/poster.jpg"
                aria-invalid={Boolean(mergedErrors.posterUrl)}
                aria-describedby={mergedErrors.posterUrl ? 'movie-poster-error' : undefined}
                className={inputClass(mergedErrors.posterUrl)}
              />
              {mergedErrors.posterUrl ? (
                <p id="movie-poster-error" className="mt-1.5 text-xs text-danger">
                  {mergedErrors.posterUrl}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="movie-description" className="block text-sm font-medium text-text">
                Synopsis / Notes
              </label>
              <span className="text-xs text-text/55">
                {form.description.length}/{MAX_DESCRIPTION_LENGTH}
              </span>
            </div>
            <textarea
              id="movie-description"
              name="description"
              rows={3}
              maxLength={MAX_DESCRIPTION_LENGTH}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Brief overview of the movie..."
              className={inputClass(mergedErrors.description)}
            />
            {mergedErrors.description ? (
              <p className="mt-1.5 text-xs text-danger">{mergedErrors.description}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-text/10">
            <div>
              <label htmlFor="movie-status" className="block text-sm font-medium text-text mb-1.5">
                Viewing Status
              </label>
              <select
                id="movie-status"
                name="status"
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
                className={inputClass(mergedErrors.status)}
              >
                {MOVIE_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_CONFIG[status].label}
                  </option>
                ))}
              </select>
            </div>

            {form.status === 'WATCHED' ? (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="movie-watched-date"
                    className="block text-sm font-medium text-text"
                  >
                    Watched Date
                  </label>
                  {form.watchedDate ? (
                    <button
                      type="button"
                      onClick={() => updateField('watchedDate', '')}
                      className="text-xs text-text/70 hover:text-text"
                    >
                      Clear date
                    </button>
                  ) : null}
                </div>
                <input
                  id="movie-watched-date"
                  name="watchedDate"
                  type="date"
                  max={today}
                  value={form.watchedDate}
                  onChange={(e) => updateField('watchedDate', e.target.value)}
                  aria-invalid={Boolean(mergedErrors.watchedDate)}
                  className={inputClass(mergedErrors.watchedDate)}
                />
                {mergedErrors.watchedDate ? (
                  <p className="mt-1.5 text-xs text-danger">{mergedErrors.watchedDate}</p>
                ) : (
                  <p className="mt-1 text-xs text-text/60">
                    {initialData?.status !== 'WATCHED' && !form.watchedDate
                      ? 'Defaults to today when saved as Watched.'
                      : 'Optional completion date.'}
                  </p>
                )}
              </div>
            ) : (
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.isFavorite}
                    onChange={(e) => updateField('isFavorite', e.target.checked)}
                    className="h-4 w-4 rounded accent-primary"
                  />
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-text">
                    <Heart
                      className={`h-4 w-4 ${form.isFavorite ? 'fill-primary text-primary' : 'text-text/60'}`}
                      aria-hidden="true"
                    />
                    Mark as favorite
                  </span>
                </label>
              </div>
            )}
          </div>

          {form.status === 'WATCHED' ? (
            <div>
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.isFavorite}
                  onChange={(e) => updateField('isFavorite', e.target.checked)}
                  className="h-4 w-4 rounded accent-primary"
                />
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-text">
                  <Heart
                    className={`h-4 w-4 ${form.isFavorite ? 'fill-primary text-primary' : 'text-text/60'}`}
                    aria-hidden="true"
                  />
                  Mark as favorite
                </span>
              </label>
            </div>
          ) : null}

          <div className="pt-2 border-t border-text/10 space-y-4">
            <RatingPicker
              value={form.rating}
              onChange={(val) => updateField('rating', val)}
              disabled={isSubmitting}
            />

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="movie-review" className="block text-sm font-medium text-text">
                  Personal Review
                </label>
                <span className="text-xs text-text/55">
                  {form.review.length}/{MAX_REVIEW_LENGTH}
                </span>
              </div>
              <textarea
                id="movie-review"
                name="review"
                rows={4}
                maxLength={MAX_REVIEW_LENGTH}
                value={form.review}
                onChange={(e) => updateField('review', e.target.value)}
                placeholder="Share your thoughts, favorite scenes, or takeaways..."
                className={inputClass(mergedErrors.review)}
              />
              {mergedErrors.review ? (
                <p className="mt-1.5 text-xs text-danger">{mergedErrors.review}</p>
              ) : null}
            </div>
          </div>
        </div>

        {/* Poster preview sidebar */}
        <div className="space-y-4">
          <div className="rounded-xl bg-surface border border-text/10 p-5">
            <p className="text-sm font-medium text-text mb-3">Poster Preview</p>
            <div className="mx-auto max-w-[220px]">
              <MoviePoster
                posterUrl={form.posterUrl.trim() || null}
                title={form.title.trim() || 'Untitled Movie'}
                releaseYear={form.releaseYear.trim() || null}
                className="aspect-[2/3] w-full rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
        <Link
          to={cancelTo}
          className="inline-flex items-center justify-center rounded-lg border border-text/20 px-5 py-2.5 text-sm font-medium text-text hover:bg-text/10 transition-colors"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-text hover:bg-primary/90 transition-colors disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
