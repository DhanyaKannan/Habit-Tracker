import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatLocalDate } from '../../database/db';
import { getScheduledHabitsForDate } from '../../utils/habitSchedule';
import Card from '../common/Card';

function parseLocalDate(dateStr) {
  if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day);
  }
  return new Date();
}

export default function CalendarView({
  selectedDate,
  onSelectDate,
  dateCompletionMap = {}, // { 'YYYY-MM-DD': Set of completed habit IDs }
  totalHabitsCount = 0,
  habits = null,
}) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const daysOfWeek = t('calendar.weekdaysShort');
  const monthNames = t('calendar.months');

  // Parse current viewing month/year from selectedDate or today in local time
  const initialDate = parseLocalDate(selectedDate);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth()); // 0-indexed
  const [prevSelectedDate, setPrevSelectedDate] = useState(selectedDate);

  if (selectedDate !== prevSelectedDate) {
    setPrevSelectedDate(selectedDate);
    if (selectedDate) {
      const parsed = parseLocalDate(selectedDate);
      setViewYear(parsed.getFullYear());
      setViewMonth(parsed.getMonth());
    }
  }

  const today = new Date();
  const todayStr = formatLocalDate(today);
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  // Generate calendar days aligned to 7-day weeks (Sun-Sat)
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const calendarDays = [];
  // Empty slots before 1st of month
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push({ key: `empty-start-${i}`, empty: true });
  }
  // Days of the month
  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(viewYear, viewMonth, d);
    const dateStr = formatLocalDate(dateObj);
    const isToday = dateStr === todayStr;
    const isSelected = dateStr === selectedDate;
    const isPast = dateObj < todayStart;

    const completionsSet = dateCompletionMap[dateStr];
    const scheduledOnDay = Array.isArray(habits)
      ? getScheduledHabitsForDate(habits, dateObj)
      : null;
    const scheduledCount = scheduledOnDay ? scheduledOnDay.length : totalHabitsCount;
    const completedCount = completionsSet
      ? scheduledOnDay
        ? scheduledOnDay.filter((h) => completionsSet.has(h.id)).length
        : completionsSet.size
      : 0;
    const hasCompleted = completedCount > 0;
    const isAllCompleted = scheduledCount > 0 && completedCount >= scheduledCount;

    calendarDays.push({
      key: dateStr,
      dayNumber: d,
      dateString: dateStr,
      empty: false,
      isToday,
      isSelected,
      isPast,
      hasCompleted,
      isAllCompleted,
      completedCount,
      scheduledCount,
    });
  }
  // Trailing empty slots so every week row has exactly 7 columns
  const trailingEmptyCount = (7 - (calendarDays.length % 7)) % 7;
  for (let i = 0; i < trailingEmptyCount; i++) {
    calendarDays.push({ key: `empty-end-${i}`, empty: true });
  }

  const weeks = [];
  for (let i = 0; i < calendarDays.length; i += 7) {
    weeks.push(calendarDays.slice(i, i + 7));
  }

  // Month summary stats
  let daysWithCompletionsThisMonth = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const dStr = formatLocalDate(new Date(viewYear, viewMonth, d));
    if (dateCompletionMap[dStr] && dateCompletionMap[dStr].size > 0) {
      daysWithCompletionsThisMonth++;
    }
  }

  return (
    <Card style={styles.card}>
      {/* Month Navigation Header */}
      <View style={styles.monthHeader}>
        <TouchableOpacity
          onPress={handlePrevMonth}
          style={[styles.arrowButton, { backgroundColor: colors.cardBackgroundSubtle, borderColor: colors.border }]}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-back" size={18} color={colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.monthTitleWrapper}>
          <Text style={[styles.monthTitle, { color: colors.textPrimary }]}>
            {monthNames[viewMonth]} {viewYear}
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleNextMonth}
          style={[styles.arrowButton, { backgroundColor: colors.cardBackgroundSubtle, borderColor: colors.border }]}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-forward" size={18} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Weekday Labels */}
      <View style={styles.weekdaysRow}>
        {daysOfWeek.map((day, idx) => (
          <Text
            key={`${day}-${idx}`}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
            style={[
              styles.weekdayLabel,
              { color: idx === 0 || idx === 6 ? colors.lavender : colors.textMuted },
            ]}
          >
            {day}
          </Text>
        ))}
      </View>

      {/* Days Grid */}
      <View style={styles.grid}>
        {weeks.map((week, weekIdx) => (
          <View key={`week-${weekIdx}`} style={styles.weekRow}>
            {week.map((cell) => {
              if (cell.empty) {
                return (
                  <View key={cell.key} style={styles.daySlot}>
                    <View style={styles.dayCell} />
                  </View>
                );
              }

              let cellBg = 'transparent';
              let textColor = colors.textPrimary;
              let borderColor = 'transparent';

              if (cell.isSelected) {
                borderColor = colors.lavender;
              }

              if (cell.isAllCompleted) {
                cellBg = colors.sage;
                textColor = '#FFFFFF';
              } else if (cell.hasCompleted) {
                cellBg = `${colors.sage}25`;
                textColor = colors.sageDark || colors.sage;
              } else if (cell.isPast && cell.scheduledCount > 0) {
                // Missed day
                cellBg = `${colors.danger}12`;
                textColor = colors.textSecondary;
              }

              return (
                <View key={cell.key} style={styles.daySlot}>
                  <TouchableOpacity
                    style={[
                      styles.dayCell,
                      {
                        backgroundColor: cellBg,
                        borderColor: borderColor,
                        borderWidth: cell.isSelected ? 2 : 0,
                      },
                    ]}
                    onPress={() => onSelectDate(cell.dateString)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        { color: cell.isAllCompleted ? '#FFFFFF' : (cell.isSelected ? colors.lavender : textColor) },
                        cell.isToday && styles.todayText,
                      ]}
                    >
                      {cell.dayNumber}
                    </Text>

                    {/* Status Dot */}
                    <View style={styles.dotContainer}>
                      {cell.isAllCompleted ? (
                        <Ionicons name="checkmark" size={10} color="#FFFFFF" />
                      ) : cell.hasCompleted ? (
                        <View style={[styles.dot, { backgroundColor: colors.sage }]} />
                      ) : cell.isToday ? (
                        <View style={[styles.dot, { backgroundColor: colors.lavender }]} />
                      ) : null}
                    </View>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        ))}
      </View>

      {/* Legend & Month Summary */}
      <View style={[styles.legendRow, { borderTopColor: colors.borderLight }]}>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: colors.sage }]} />
          <Text style={[styles.legendText, { color: colors.textSecondary }]}>
            {t('calendar.completed')}
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: `${colors.sage}25` }]} />
          <Text style={[styles.legendText, { color: colors.textSecondary }]}>
            {t('calendar.partial')}
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: `${colors.danger}15` }]} />
          <Text style={[styles.legendText, { color: colors.textSecondary }]}>
            {t('calendar.missed')}
          </Text>
        </View>
      </View>

      <View style={[styles.summaryStrip, { backgroundColor: colors.cardBackgroundSubtle }]}>
        <Ionicons name="ribbon-outline" size={16} color={colors.lavender} style={{ marginRight: 6 }} />
        <Text style={[styles.summaryText, { color: colors.textPrimary }]}>
          {t('calendar.activeHabitDays', {
            count: daysWithCompletionsThisMonth,
            month: monthNames[viewMonth],
          })}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 12,
    borderRadius: 20,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  monthTitleWrapper: {
    alignItems: 'center',
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  arrowButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdaysRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekdayLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 1,
  },
  grid: {
    width: '100%',
  },
  weekRow: {
    flexDirection: 'row',
    width: '100%',
  },
  daySlot: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 2,
  },
  dayCell: {
    width: '88%',
    maxWidth: 40,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    fontSize: 13,
    fontWeight: '600',
  },
  todayText: {
    fontWeight: '900',
  },
  dotContainer: {
    height: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 10,
    marginTop: 6,
    borderTopWidth: 1,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendColor: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    marginRight: 5,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
  },
  summaryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 11,
    marginTop: 8,
  },
  summaryText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
});
