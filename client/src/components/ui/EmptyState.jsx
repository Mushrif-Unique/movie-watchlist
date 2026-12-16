import { Film } from 'lucide-react';

export function EmptyState({ icon: Icon = Film, title, description, action = null }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl bg-surface/60 border border-text/10 py-14 px-6 text-center">
      <div className="rounded-full bg-surface p-4 border border-text/10 mb-4">
        <Icon className="h-8 w-8 text-text/70" aria-hidden="true" />
      </div>
      <h2 className="text-lg font-semibold text-text">{title}</h2>
      {description ? <p className="mt-2 max-w-md text-sm text-text/70">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
