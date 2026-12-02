export const BASELINE_NOW = 8 * 60; // 08:00

/** Format integer minutes-after-midnight as HH:MM (24h). */
export function formatTime(minutes: number): string {
  const m = Math.max(0, Math.min(1440, Math.round(minutes)));
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

/** Parse an "HH:MM" string into minutes after midnight. Returns null if invalid. */
export function parseTime(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  if (h < 0 || h > 24 || m < 0 || m > 59) return null;
  const total = h * 60 + m;
  if (total < 0 || total > 1440) return null;
  return total;
}

/** Calculate duration in minutes between two HH:MM strings. Returns null if invalid. */
export function getBookingDuration(startTime: string, endTime: string): number | null {
  const start = parseTime(startTime);
  const end = parseTime(endTime);
  if (start === null || end === null || end <= start) return null;
  return end - start;
}

/** Check if booking duration is valid (between 1 and 120 minutes). */
export function isValidDuration(startTime: string, endTime: string): boolean {
  const duration = getBookingDuration(startTime, endTime);
  return duration !== null && duration <= 120;
}