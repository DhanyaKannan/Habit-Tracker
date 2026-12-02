import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useHabits } from '../context/HabitContext';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import CalendarView from '../components/calendar/CalendarView';
import WeeklyBarChart from '../components/analytics/WeeklyBarChart';
import EmptyState from '../components/common/EmptyState';
import { getScheduledHabitsForDate } from '../utils/habitSchedule';

export default function CalendarScreen() {
  const { colors } = useTheme();
  const { t, formatLongDate } = useLanguage();
  const {
    habits,
    selectedDate,
    selectedDateLogs,
    stats,
    changeSelectedDate,
    toggleHabitCompletion,
    todayStr,
  } = useHabits();

  const isToday = selectedDate === todayStr;

  const selectedDateParts = selectedDate.split('-').map(Number);
  const selectedDateObj = new Date(
    selectedDateParts[0],
    selectedDateParts[1] - 1,
    selectedDateParts[2]
  );
  const todayParts = todayStr.split('-').map(Number);
  const todayObj = new Date(todayParts[0], todayParts[1] - 1, todayParts[2]);
  const isPastDate = selectedDateObj < todayObj;
  const formattedSelectedDate = formatLongDate(selectedDateObj);

  const scheduledHabits = getScheduledHabitsForDate(habits, selectedDateObj);
  const completedHabits = scheduledHabits.filter((h) => Boolean(selectedDateLogs[h.id]));
  const incompleteHabits = scheduledHabits.filter((h) => !selectedDateLogs[h.id]);
  const orderedHabits = [...incompleteHabits, ...completedHabits];

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <Header
        title={t('calendar.title')}
        subtitle={t('calendar.subtitle')}
        rightComponent={
          !isToday ? (
            <TouchableOpacity
              style={[
                styles.todayButton,
                { backgroundColor: colors.lavenderLight, borderColor: colors.lavender },
              ]}
              onPress={() => changeSelectedDate(todayStr)}
              activeOpacity={0.7}
            >
              <Ionicons name="today-outline" size={14} color={colors.lavender} style={{ marginRight: 4 }} />
              <Text style={[styles.todayButtonText, { color: colors.lavender }]}>
                {t('common.today')}
              </Text>
            </TouchableOpacity>
          ) : null
        }
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Monthly Calendar Component */}
        <CalendarView
          selectedDate={selectedDate}
          onSelectDate={changeSelectedDate}
          dateCompletionMap={stats.dateCompletionMap}
          totalHabitsCount={habits.length}
          habits={habits}
        />

        {/* Weekly Activity Bar Chart */}
        <View style={styles.chartWrapper}>
          <WeeklyBarChart
            dateCompletionMap={stats.dateCompletionMap}
            totalHabitsCount={habits.length}
            habits={habits}
          />
        </View>

        {/* Selected Date Habit Status Details (Below Bar Chart) */}
        {scheduledHabits.length > 0 ? (
          <Card style={styles.detailsCard}>
            <View style={[styles.detailsHeader, { borderBottomColor: colors.borderLight }]}>
              <View style={styles.detailsTitleWrap}>
                <Text style={[styles.detailsDateTitle, { color: colors.textPrimary }]}>
                  {isToday ? t('calendar.todayPrefix') : ''}{formattedSelectedDate}
                </Text>
                <Text style={[styles.detailsDateSub, { color: colors.textSecondary }]}>
                  {t('calendar.habitsCompletedCount', {
                    done: completedHabits.length,
                    total: scheduledHabits.length,
                  })}
                </Text>
              </View>

              <View style={styles.summaryPills}>
                <View style={[styles.countChip, { backgroundColor: `${colors.sage}20` }]}>
                  <Ionicons name="checkmark-circle" size={12} color={colors.sage} style={{ marginRight: 3 }} />
                  <Text style={[styles.countChipText, { color: colors.sage }]}>
                    {completedHabits.length}
                  </Text>
                </View>

                <View
                  style={[
                    styles.countChip,
                    {
                      backgroundColor: isPastDate
                        ? `${colors.danger}18`
                        : `${colors.warning}20`,
                    },
                  ]}
                >
                  <Ionicons
                    name={isPastDate ? 'close-circle' : 'time'}
                    size={12}
                    color={isPastDate ? colors.danger : colors.warning}
                    style={{ marginRight: 3 }}
                  />
                  <Text
                    style={[
                      styles.countChipText,
                      { color: isPastDate ? colors.danger : colors.warning },
                    ]}
                  >
                    {incompleteHabits.length}
                  </Text>
                </View>
              </View>
            </View>

            {orderedHabits.map((habit, index) => {
              const isCompleted = Boolean(selectedDateLogs[habit.id]);
              const habitColor = habit.color || colors.lavender;
              const categoryLabel = t(`categories.${habit.category}`);
              const translatedCategory =
                typeof categoryLabel === 'string' && !categoryLabel.startsWith('categories.')
                  ? categoryLabel
                  : habit.category;

              const statusColor = isCompleted
                ? colors.sage
                : isPastDate
                ? colors.danger
                : colors.warning;
              const statusLabel = isCompleted
                ? t('calendar.completed')
                : isPastDate
                ? t('calendar.missed')
                : t('dashboard.filterPending');
              const statusIcon = isCompleted
                ? 'checkmark-circle'
                : isPastDate
                ? 'close-circle'
                : 'time-outline';

              return (
                <TouchableOpacity
                  key={habit.id}
                  activeOpacity={0.75}
                  onPress={() => toggleHabitCompletion(habit.id, selectedDate)}
                  style={[
                    styles.habitRow,
                    index < orderedHabits.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.borderLight,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.habitIconBox,
                      {
                        backgroundColor: `${habitColor}1A`,
                        borderColor: `${habitColor}45`,
                      },
                    ]}
                  >
                    <Ionicons
                      name={habit.icon || 'star-outline'}
                      size={18}
                      color={habitColor}
                    />
                  </View>

                  <View style={styles.habitInfo}>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.habitName,
                        {
                          color: colors.textPrimary,
                          opacity: isCompleted ? 0.85 : 1,
                        },
                      ]}
                    >
                      {habit.name}
                    </Text>
                    <Text style={[styles.habitCategory, { color: habitColor }]}>
                      {translatedCategory}
                    </Text>
                  </View>

                  <View style={[styles.statusPill, { backgroundColor: `${statusColor}1A` }]}>
                    <Ionicons
                      name={statusIcon}
                      size={13}
                      color={statusColor}
                      style={{ marginRight: 4 }}
                    />
                    <Text style={[styles.statusText, { color: statusColor }]}>
                      {statusLabel}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </Card>
        ) : (
          <EmptyState
            icon="calendar-outline"
            title={t('calendar.noHabitsTitle')}
            description={t('calendar.noHabitsDesc')}
          />
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ? 20 : 28) : 0,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 18,
    paddingTop: 8,
  },
  todayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
  },
  todayButtonText: {
    fontSize: 12,
    fontWeight: '700',
  },
  chartWrapper: {
    marginTop: 12,
  },
  detailsCard: {
    padding: 16,
    borderRadius: 20,
  },
  detailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    marginBottom: 4,
    borderBottomWidth: 1,
    gap: 10,
  },
  detailsTitleWrap: {
    flex: 1,
  },
  detailsDateTitle: {
    fontSize: 15.5,
    fontWeight: '800',
  },
  detailsDateSub: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '500',
  },
  summaryPills: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  countChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  countChipText: {
    fontSize: 12,
    fontWeight: '800',
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  habitIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  habitInfo: {
    flex: 1,
    marginRight: 10,
  },
  habitName: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  habitCategory: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
