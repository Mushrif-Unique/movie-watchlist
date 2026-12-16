import { Link } from 'react-router-dom';
import { Film, Home } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl bg-surface border border-text/10 py-16 px-6 text-center">
      <div className="rounded-full bg-primary/15 p-4 text-primary mb-4">
        <Film className="h-9 w-9" aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold uppercase tracking-wider text-primary">404</p>
      <h1 className="mt-1 text-2xl font-bold text-text">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-text/75">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-text hover:bg-primary/90 transition-colors"
      >
        <Home className="h-4 w-4" aria-hidden="true" />
        Back to Dashboard
      </Link>
    </div>
  );
}
