export const STATUS_OPTIONS = [
  { value: 'all', label: 'All Events' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const EVENT_STATUS_META = {
  upcoming: {
    label: 'Upcoming',
    badgeClass: 'status-pill status-upcoming',
    icon: 'bi-calendar-event',
  },
  completed: {
    label: 'Completed',
    badgeClass: 'status-pill status-completed',
    icon: 'bi-check-circle',
  },
  cancelled: {
    label: 'Cancelled',
    badgeClass: 'status-pill status-cancelled',
    icon: 'bi-x-circle',
  },
};

export const formatDateTime = (isoString) => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
};

export const toDateTimeLocalInput = (isoString) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const pad = (n) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());

  return `${year}-${month}-${day}T${hours}:${minutes}`;
};
