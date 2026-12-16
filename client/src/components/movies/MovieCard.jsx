import { Link } from 'react-router-dom';
import { Calendar, Clock, Heart } from 'lucide-react';
import { MoviePoster } from '../ui/MoviePoster.jsx';
import { StatusBadge } from '../ui/StatusBadge.jsx';
import { RatingBadge } from './RatingPicker.jsx';
import { formatDisplayDate, formatDuration } from '../../utils/formatters.js';

export function MovieCard({
  movie,
  onToggleFavorite,
  isUpdating = false,
  showWatchedDate = false,
  footer = null,
}) {
  const durationLabel = formatDuration(movie.duration);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl bg-surface border border-text/10 shadow-md hover:border-text/25 transition-colors">
      <div className="relative aspect-[2/3] w-full overflow-hidden">
        <Link to={`/movies/${movie.id}`} className="block h-full w-full">
          <MoviePoster
            posterUrl={movie.posterUrl}
            title={movie.title}
            releaseYear={movie.releaseYear}
            className="h-full w-full border-0 transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </Link>

        {onToggleFavorite ? (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onToggleFavorite(movie)}
            aria-label={
              movie.isFavorite
                ? `Remove ${movie.title} from favorites`
                : `Add ${movie.title} to favorites`
            }
            aria-pressed={movie.isFavorite}
            className={`absolute top-2.5 right-2.5 rounded-full p-2 backdrop-blur-sm border transition-colors disabled:opacity-50 ${
              movie.isFavorite
                ? 'bg-primary/90 border-primary text-text'
                : 'bg-background/75 border-text/20 text-text/80 hover:text-text hover:bg-background/90'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${movie.isFavorite ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </button>
        ) : null}

        {typeof movie.rating === 'number' ? (
          <div className="absolute bottom-2.5 left-2.5">
            <RatingBadge rating={movie.rating} />
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-base font-semibold text-text leading-snug line-clamp-2">
            <Link to={`/movies/${movie.id}`} className="hover:text-primary transition-colors">
              {movie.title}
            </Link>
          </h2>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text/70">
          {movie.releaseYear ? <span>{movie.releaseYear}</span> : null}
          {movie.genre ? (
            <span className="rounded bg-background/70 px-2 py-0.5 text-text/80 border border-text/10">
              {movie.genre}
            </span>
          ) : null}
          {durationLabel ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {durationLabel}
            </span>
          ) : null}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <StatusBadge status={movie.status} />
          {showWatchedDate ? (
            <span className="inline-flex items-center gap-1 text-xs text-text/70">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {movie.watchedDate ? formatDisplayDate(movie.watchedDate) : 'Date not set'}
            </span>
          ) : null}
        </div>

        {footer ? <div className="mt-4 pt-3 border-t border-text/10">{footer}</div> : null}
      </div>
    </article>
  );
}
