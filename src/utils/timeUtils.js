/**
 * Parse a 24-hour "HH:MM" string into 12-hour components.
 * Defaults to 08:00 AM if input is missing or malformed.
 */
export function parse24hTime(time24) {
  if (typeof time24 !== 'string' || !time24.includes(':')) {
    return { hour12: 8, minute: 0, period: 'AM' };
  }
  const [hStr, mStr] = time24.split(':');
  const h24 = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (Number.isNaN(h24) || Number.isNaN(m) || h24 < 0 || h24 > 23 || m < 0 || m > 59) {
    return { hour12: 8, minute: 0, period: 'AM' };
  }
  const period = h24 >= 12 ? 'PM' : 'AM';
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return { hour12, minute: m, period };
}

/**
 * Convert 12-hour components (hour 1-12, minute 0-59, 'AM'|'PM') to 24-hour "HH:MM".
 */
export function to24hTime(hour12, minute, period) {
  const safeHour = Math.min(12, Math.max(1, parseInt(hour12, 10) || 12));
  const safeMinute = Math.min(59, Math.max(0, parseInt(minute, 10) || 0));
  let h24 = safeHour % 12;
  if (period === 'PM') {
    h24 += 12;
  }
  return `${String(h24).padStart(2, '0')}:${String(safeMinute).padStart(2, '0')}`;
}

/**
 * Format a 24-hour "HH:MM" string as "h:mm AM/PM".
 */
export function formatTime12h(time24) {
  const { hour12, minute, period } = parse24hTime(time24);
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}
