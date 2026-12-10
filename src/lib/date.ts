export function localDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Parses a `YYYY-MM-DD` date-only string as local midnight, not UTC midnight
 * (which `new Date(key)` would do, shifting the date by a day in local time
 * for anyone west of UTC). */
export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/**
 * Computes age in whole years from a `YYYY-MM-DD` date-of-birth string,
 * evaluated against local "today" (via `parseDateKey`, not `new Date(dobStr)`,
 * which parses as UTC midnight and can misreport the age by a day for
 * anyone west of UTC around the birthday boundary — the exact bug a prior
 * timezone audit fixed here). Returns null for a missing/invalid/out-of-range
 * (negative or 130+) date of birth.
 */
export function calculateAge(dobStr?: string | null): number | null {
  if (!dobStr || !/^\d{4}-\d{2}-\d{2}$/.test(dobStr)) return null;
  const birthDate = parseDateKey(dobStr);
  if (isNaN(birthDate.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age >= 0 && age < 130 ? age : null;
}

/** Hours elapsed since an ISO timestamp. Returns 0 for a missing/invalid one. */
export function hoursSince(iso?: string | null): number {
  if (!iso) return 0;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 0;
  return (Date.now() - date.getTime()) / (1000 * 60 * 60);
}

/** Formats an ISO timestamp as a short relative string ("10 minutes ago",
 * "yesterday"), falling back to a calendar date once it's more than a week
 * old. Returns '' for a missing/invalid timestamp. */
export function formatRelativeTime(iso?: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = Date.now() - date.getTime();
  const diffSec = Math.round(diffMs / 1000);
  if (diffSec < 60) return 'just now';

  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin} minute${diffMin === 1 ? '' : 's'} ago`;

  const diffHour = Math.round(diffMin / 60);
  if (diffHour < 24) return `${diffHour} hour${diffHour === 1 ? '' : 's'} ago`;

  const diffDay = Math.round(diffHour / 24);
  if (diffDay === 1) return 'yesterday';
  if (diffDay < 7) return `${diffDay} days ago`;

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
