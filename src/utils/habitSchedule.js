/**
 * Frequency and day-of-week scheduling helpers.
 * JavaScript Date.getDay(): 0 = Sunday, 1 = Monday, ..., 6 = Saturday.
 */

export function getTargetDaysArray(frequency) {
  if (frequency === 'weekdays') return [1, 2, 3, 4, 5];
  if (frequency === 'weekends') return [0, 6];
  return [0, 1, 2, 3, 4, 5, 6];
}

export function getTargetDaysForFrequency(frequency) {
  return JSON.stringify(getTargetDaysArray(frequency));
}

export function parseLocalDate(dateOrStr) {
  if (dateOrStr instanceof Date) return dateOrStr;
  if (typeof dateOrStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateOrStr)) {
    const [y, m, d] = dateOrStr.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date();
}

export function isHabitScheduledForDate(habit, dateOrStr) {
  if (!habit) return false;
  const dateObj = parseLocalDate(dateOrStr);
  const dayOfWeek = dateObj.getDay();

  if (habit.frequency === 'weekdays') {
    return dayOfWeek >= 1 && dayOfWeek <= 5;
  }
  if (habit.frequency === 'weekends') {
    return dayOfWeek === 0 || dayOfWeek === 6;
  }
  if (habit.frequency === 'daily') {
    return true;
  }

  if (typeof habit.target_days === 'string') {
    try {
      const parsed = JSON.parse(habit.target_days);
      if (Array.isArray(parsed)) {
        return parsed.includes(dayOfWeek);
      }
    } catch (_e) {
      return true;
    }
  }
  return true;
}

export function getScheduledHabitsForDate(habits = [], dateOrStr) {
  return habits.filter((h) => isHabitScheduledForDate(h, dateOrStr));
}
