import { Bookmark, CheckCircle2, PlayCircle } from 'lucide-react';
import { STATUS_CONFIG } from '../../utils/formatters.js';

const STATUS_ICONS = {
  PLANNED: Bookmark,
  WATCHING: PlayCircle,
  WATCHED: CheckCircle2,
};

export function StatusBadge({ status, size = 'sm' }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.PLANNED;
  const Icon = STATUS_ICONS[status] || Bookmark;
  const paddingClass = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${paddingClass} ${config.badgeClass}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
}
