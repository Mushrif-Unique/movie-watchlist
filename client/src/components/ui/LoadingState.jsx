import { Loader2 } from 'lucide-react';

export function LoadingState({ label = 'Loading movies...' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center rounded-xl bg-surface/60 border border-text/10 py-16 px-6 text-center"
    >
      <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
      <p className="mt-3 text-sm font-medium text-text/80">{label}</p>
    </div>
  );
}
