// Small formatting helpers shared across views.

export function normalizeUrl(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return null;
  if (!/^https?:\/\//i.test(trimmed)) {
    return 'https://' + trimmed;
  }
  return trimmed;
}

export function getDomain(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return url || '';
  }
}

// Clamp a confidence to [0, 100]. The backend sends confidence as a percentage
// (e.g. 86.00); guard against strings / nulls / out-of-range values.
export function clampPct(value) {
  const n = typeof value === 'number' ? value : parseFloat(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, n));
}

// Compact "2 min ago" style relative time.
export function timeAgo(input) {
  if (!input) return '';
  const then = new Date(input).getTime();
  if (!Number.isFinite(then)) return '';
  const secs = Math.round((Date.now() - then) / 1000);
  if (secs < 5) return 'just now';
  if (secs < 60) return `${secs} sec ago`;
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  return new Date(input).toLocaleDateString();
}
