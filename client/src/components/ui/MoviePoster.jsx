import { useEffect, useState } from 'react';
import { Film } from 'lucide-react';

export function MoviePoster({ posterUrl, title, releaseYear, className = '' }) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [posterUrl]);

  const showImage = Boolean(posterUrl) && !hasError;

  return (
    <div
      className={`relative overflow-hidden bg-background/70 border border-text/10 flex items-center justify-center ${className}`}
    >
      {showImage ? (
        <img
          src={posterUrl}
          alt={`${title} poster`}
          loading="lazy"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-surface via-background to-surface">
          <div className="rounded-full bg-primary/15 p-3 mb-3 border border-primary/25">
            <Film className="h-7 w-7 text-primary" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold text-text line-clamp-3 leading-snug">{title}</p>
          {releaseYear ? <p className="mt-1 text-xs text-text/60">{releaseYear}</p> : null}
        </div>
      )}
    </div>
  );
}
