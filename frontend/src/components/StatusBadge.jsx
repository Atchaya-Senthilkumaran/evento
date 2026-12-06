import { EVENT_STATUS_META } from '../utils/formatters';

function StatusBadge({ status }) {
  const normalized = String(status || 'upcoming').toLowerCase();
  const meta = EVENT_STATUS_META[normalized] || EVENT_STATUS_META.upcoming;

  return (
    <span className={meta.badgeClass}>
      <i className={`bi ${meta.icon}`} />
      <span>{meta.label}</span>
    </span>
  );
}

export default StatusBadge;
