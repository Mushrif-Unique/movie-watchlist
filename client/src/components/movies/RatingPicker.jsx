import { Star, X } from 'lucide-react';
import { MAX_RATING, MIN_RATING } from '../../../../shared/movieConstants.js';

export function RatingBadge({ rating }) {
  if (typeof rating !== 'number') return null;

  return (
    <span
      className="inline-flex items-center gap-1 rounded-md bg-background/80 px-2 py-0.5 text-xs font-semibold text-rating border border-rating/30"
      aria-label={`Rated ${rating} out of ${MAX_RATING}`}
    >
      <Star className="h-3.5 w-3.5 fill-rating text-rating shrink-0" aria-hidden="true" />
      <span>{rating}/10</span>
    </span>
  );
}

export function RatingPicker({ value, onChange, disabled = false, label = 'Rating (1 to 10)' }) {
  const ratings = Array.from(
    { length: MAX_RATING - MIN_RATING + 1 },
    (_, idx) => MIN_RATING + idx
  );

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-sm font-medium text-text">{label}</span>
        {typeof value === 'number' ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange(null)}
            className="inline-flex items-center gap-1 text-xs text-text/70 hover:text-text transition-colors disabled:opacity-50"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Clear rating
          </button>
        ) : (
          <span className="text-xs text-text/60">Not rated</span>
        )}
      </div>

      <div
        role="radiogroup"
        aria-label={label}
        className="grid grid-cols-5 sm:grid-cols-10 gap-1.5"
      >
        {ratings.map((num) => {
          const isSelected = value === num;
          const isFilled = typeof value === 'number' && num <= value;
          return (
            <button
              key={num}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`Rate ${num} out of ${MAX_RATING}`}
              disabled={disabled}
              onClick={() => onChange(isSelected ? null : num)}
              className={`flex items-center justify-center gap-1 rounded-lg border py-2 text-xs font-semibold transition-colors disabled:opacity-50 ${
                isSelected
                  ? 'border-rating bg-rating/20 text-rating'
                  : isFilled
                    ? 'border-rating/40 bg-rating/10 text-rating hover:border-rating'
                    : 'border-text/15 bg-background/50 text-text/75 hover:border-text/35 hover:text-text'
              }`}
            >
              <Star
                className={`h-3.5 w-3.5 ${isFilled ? 'fill-rating text-rating' : 'text-text/45'}`}
                aria-hidden="true"
              />
              <span>{num}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
