import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Platform,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useHabits } from '../context/HabitContext';
import Card from '../components/common/Card';
import InspirationCarousel from '../components/common/InspirationCarousel';
import HabitCard from '../components/habit/HabitCard';
import HabitFormModal from '../components/habit/HabitFormModal';
import AllDoneGameModal from '../components/habit/AllDoneGameModal';
import RewardGamesCarousel from '../components/habit/RewardGamesCarousel';
import ProgressRing from '../components/analytics/ProgressRing';
import EmptyState from '../components/common/EmptyState';

export default function DashboardScreen({ navigation }) {
  const { colors, toggleTheme, isDark } = useTheme();
  const { t, formatShortDate } = useLanguage();
  const { width: screenWidth } = useWindowDimensions();
  const ringSize = screenWidth < 360 ? 104 : 128;
  const {
    todayHabits,
    todayLogs,
    stats,
    userProfile,
    totalHabits,
    completedTodayCount,
    remainingTodayCount,
    todayProgressPercent,
    toggleHabitCompletion,
    addHabit,
    editHabit,
    removeHabit,
    refreshAll,
  } = useHabits();

  const [filter, setFilter] = useState('all'); // 'all' | 'pending' | 'completed'
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [gameModalVisible, setGameModalVisible] = useState(false);
  const [selectedGameId, setSelectedGameId] = useState('2048');
  const [autoStartGame, setAutoStartGame] = useState(false);
  const gameDelayRef = useRef(null);

  useEffect(() => {
    return () => {
      if (gameDelayRef.current) {
        clearTimeout(gameDelayRef.current);
      }
    };
  }, []);

  const handleToggleHabit = async (habit) => {
    const wasCompleted = Boolean(todayLogs[habit.id]);
    const willCompleteAll =
      !wasCompleted &&
      totalHabits > 0 &&
      completedTodayCount + 1 >= totalHabits;

    await toggleHabitCompletion(habit.id);
    if (willCompleteAll) {
      if (gameDelayRef.current) clearTimeout(gameDelayRef.current);
      gameDelayRef.current = setTimeout(() => {
        setSelectedGameId('2048');
        setAutoStartGame(false);
        setGameModalVisible(true);
      }, 480);
    }
  };

  const today = new Date();
  const formattedDate = formatShortDate(today);

  const getGreeting = () => {
    const hour = today.getHours();
    if (hour < 12) return t('dashboard.goodMorning');
    if (hour < 18) return t('dashboard.goodAfternoon');
    return t('dashboard.goodEvening');
  };

  // Filter today's scheduled habits
  const filteredHabits = todayHabits.filter((h) => {
    const isDone = Boolean(todayLogs[h.id]);
    if (filter === 'pending') return !isDone;
    if (filter === 'completed') return isDone;
    return true;
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshAll();
    setRefreshing(false);
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      {/* Top Bar */}
      <View style={[styles.topBar, { borderBottomColor: colors.borderLight }]}>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={styles.avatarEmoji}>{userProfile.avatar || '🌱'}</Text>
            <View style={{ marginLeft: 8 }}>
              <Text style={[styles.greeting, { color: colors.textSecondary }]}>
                {getGreeting()}
              </Text>
              <Text style={[styles.userName, { color: colors.textPrimary }]}>
                {userProfile.name}
              </Text>
            </View>
          </View>
        </View>

        {/* Action Buttons: Achievements, Theme Toggle & Add Habit */}
        <View style={styles.topActions}>
          <TouchableOpacity
            style={[styles.actionIconBtn, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
            onPress={() => navigation.navigate('Achievements')}
            activeOpacity={0.7}
          >
            <Ionicons
              name="trophy-outline"
              size={19}
              color="#D4AF37"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionIconBtn, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
            onPress={toggleTheme}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isDark ? 'sunny-outline' : 'moon-outline'}
              size={19}
              color={colors.lavender}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.addHabitBtn, { backgroundColor: colors.lavender }]}
            onPress={() => {
              setSelectedHabit(null);
              setModalVisible(true);
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={20} color={colors.onAccent} />
            <Text style={[styles.addHabitText, { color: colors.onAccent }]}>{t('dashboard.newBtn')}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.lavender} />
        }
      >
        {/* Date Header */}
        <View style={styles.dateRow}>
          <Ionicons name="calendar-outline" size={16} color={colors.lavender} style={{ marginRight: 6 }} />
          <Text style={[styles.dateText, { color: colors.textSecondary }]}>{formattedDate}</Text>
        </View>

        {/* Progress & Overview Card */}
        <Card style={styles.overviewCard}>
          <View style={styles.progressRingSection}>
            <ProgressRing percentage={todayProgressPercent} size={ringSize} />
          </View>

          <View style={styles.overviewStatsColumn}>
            <View style={styles.metricRow}>
              <View style={[styles.metricDot, { backgroundColor: colors.sage }]} />
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
                {t('dashboard.doneToday')}
              </Text>
              <Text style={[styles.metricValue, { color: colors.textPrimary }]}>
                {completedTodayCount} / {totalHabits}
              </Text>
            </View>

            <View style={styles.metricRow}>
              <View style={[styles.metricDot, { backgroundColor: colors.warning }]} />
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
                {t('dashboard.remaining')}
              </Text>
              <Text style={[styles.metricValue, { color: colors.textPrimary }]}>
                {remainingTodayCount}
              </Text>
            </View>

            <View style={styles.metricRow}>
              <View style={[styles.metricDot, { backgroundColor: colors.lavender }]} />
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
                {t('dashboard.streak')}
              </Text>
              <Text style={[styles.metricValue, { color: colors.lavender, fontWeight: '800' }]}>
                {t('dashboard.streakDays', { count: stats.currentStreak })}
              </Text>
            </View>
          </View>
        </Card>

        {/* 100% Daily Reward Games Carousel (6 Offline Games) */}
        {todayProgressPercent === 100 && totalHabits > 0 && (
          <RewardGamesCarousel
            onPlayGame={(gameId) => {
              setSelectedGameId(gameId);
              setAutoStartGame(true);
              setGameModalVisible(true);
            }}
          />
        )}

        {/* Daily Inspiration Visual Carousel */}
        <InspirationCarousel />

        {/* Today's Checklist Section */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {t('dashboard.todaysHabits')}
          </Text>

          {/* Filter Pills */}
          <View style={[styles.filterContainer, { backgroundColor: colors.cardBackgroundSubtle }]}>
            {[
              { id: 'all', label: t('dashboard.filterAll') },
              { id: 'pending', label: t('dashboard.filterPending') },
              { id: 'completed', label: t('dashboard.filterDone') },
            ].map((f) => {
              const active = filter === f.id;
              return (
                <TouchableOpacity
                  key={f.id}
                  style={[
                    styles.filterTab,
                    active && { backgroundColor: colors.cardBackground },
                  ]}
                  onPress={() => setFilter(f.id)}
                >
                  <Text
                    style={[
                      styles.filterLabel,
                      {
                        color: active ? colors.lavender : colors.textSecondary,
                        fontWeight: active ? '700' : '500',
                      },
                    ]}
                  >
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Habit List */}
        {filteredHabits.length > 0 ? (
          filteredHabits.map((habit) => {
            const isCompleted = Boolean(todayLogs[habit.id]);
            const habitStreak = stats.habitStats?.[habit.id]?.currentStreak || 0;
            return (
              <HabitCard
                key={habit.id}
                habit={habit}
                isCompleted={isCompleted}
                streak={habitStreak}
                onToggle={() => handleToggleHabit(habit)}
                onPress={() => {
                  setSelectedHabit(habit);
                  setModalVisible(true);
                }}
              />
            );
          })
        ) : (
          <EmptyState
            icon={filter === 'completed' ? 'checkmark-circle-outline' : 'sparkles-outline'}
            title={
              totalHabits === 0
                ? t('dashboard.noHabitsTitle')
                : filter === 'completed'
                ? t('dashboard.noneCompletedTitle')
                : t('dashboard.allCompletedTitle')
            }
            description={
              totalHabits === 0
                ? t('dashboard.noHabitsDesc')
                : filter === 'completed'
                ? t('dashboard.noneCompletedDesc')
                : t('dashboard.allCompletedDesc')
            }
            actionLabel={totalHabits === 0 ? t('dashboard.createFirstHabit') : undefined}
            onAction={() => {
              setSelectedHabit(null);
              setModalVisible(true);
            }}
          />
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Habit Create / Edit Modal */}
      <HabitFormModal
        visible={modalVisible}
        habit={selectedHabit}
        onClose={() => setModalVisible(false)}
        onSave={(payload) => {
          if (selectedHabit) {
            editHabit(selectedHabit.id, payload);
          } else {
            addHabit(payload);
          }
        }}
        onDelete={(id) => removeHabit(id)}
      />

      {/* All-Done Celebration & 6-Game Offline Arcade Modal */}
      <AllDoneGameModal
        visible={gameModalVisible}
        totalHabits={totalHabits}
        initialGameId={selectedGameId}
        autoStart={autoStartGame}
        onClose={() => setGameModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ? 20 : 28) : 0,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  avatarEmoji: {
    fontSize: 28,
  },
  greeting: {
    fontSize: 12,
    fontWeight: '600',
  },
  userName: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addHabitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  addHabitText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 4,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 18,
    paddingTop: 16,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  dateText: {
    fontSize: 13,
    fontWeight: '600',
  },
  overviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 22,
    marginBottom: 14,
  },
  progressRingSection: {
    marginRight: 16,
  },
  overviewStatsColumn: {
    flex: 1,
    gap: 10,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  metricLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    flex: 1,
  },
  metricValue: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: 10,
    rowGap: 8,
    marginBottom: 12,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    flexShrink: 1,
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 12,
    flexShrink: 0,
  },
  filterTab: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
  },
  filterLabel: {
    fontSize: 11.5,
  },
});
