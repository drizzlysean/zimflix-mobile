export function formatDuration(totalSeconds: number) {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '0:00';
  const seconds = Math.floor(totalSeconds % 60);
  const minutes = Math.floor((totalSeconds / 60) % 60);
  const hours = Math.floor(totalSeconds / 3600);
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function formatCount(value: number) {
  if (!Number.isFinite(value) || value < 0) return '0';
  return new Intl.NumberFormat('en-ZW', { notation: 'compact', maximumFractionDigits: 1 }).format(
    value,
  );
}

export function formatMoney(cents: number, currency = 'USD') {
  const safeCurrency = currency?.toUpperCase?.() || 'USD';
  try {
    return new Intl.NumberFormat('en-ZW', {
      style: 'currency',
      currency: safeCurrency,
      maximumFractionDigits: 2,
    }).format(cents / 100);
  } catch {
    return `${safeCurrency} ${(cents / 100).toFixed(2)}`;
  }
}

export function calculateCartTotal(items: { priceCents: number; quantity: number }[]) {
  return items.reduce((total, item) => total + item.priceCents * item.quantity, 0);
}

export function getInitials(name?: string | null) {
  if (!name?.trim()) return 'Z';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function formatDate(value?: string | null) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatBytes(bytes?: number) {
  if (!bytes || bytes <= 0) return '0 MB';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function percentage(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function truncate(value: string, length = 140) {
  if (value.length <= length) return value;
  return `${value.slice(0, Math.max(0, length - 1)).trimEnd()}…`;
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function normaliseError(error: unknown, fallback: string) {
  if (!error) return fallback;
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message || fallback;
  if (typeof error === 'object' && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim()) return message;
  }
  return fallback;
}

export function normaliseHandle(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_.]/g, '')
    .slice(0, 24);
}

export function formatRelativeDate(value?: string | null) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(value);
}
