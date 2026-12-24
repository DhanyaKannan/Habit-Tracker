import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Platform,
  StatusBar,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useHabits } from '../context/HabitContext';
import { BADGES } from '../constants/badges';
import Header from '../components/common/Header';
import ProgressBar from '../components/common/ProgressBar';
import PremiumButton from '../components/premium/PremiumButton';
import StreakCard from '../components/premium/StreakCard';
import { usePremium } from '../context/premiumState';

const TIER_RANK = {
  Platinum: 4,
  Gold: 3,
  Silver: 2,
  Bronze: 1,
};

const TIER_META = [
  { tier: 'Bronze', color: '#CD7F32' },
  { tier: 'Silver', color: '#5E9C76' },
  { tier: 'Gold', color: '#7E69AB' },
  { tier: 'Platinum', color: '#D4AF37' },
];

function getMasteryRank(unlockedCount, totalBadges) {
  if (unlockedCount === 0) return { key: 'fresh', icon: 'sparkles-outline' };
  const ratio = unlockedCount / totalBadges;
  if (ratio >= 1) return { key: 'legend', icon: 'diamond' };
  if (ratio >= 0.7) return { key: 'master', icon: 'trophy' };
  if (ratio >= 0.4) return { key: 'builder', icon: 'flame' };
  return { key: 'explorer', icon: 'compass' };
}

export default function AchievementsScreen({ navigation }) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { stats, habits } = useHabits();
  const { hasPlus } = usePremium();
  const [showStreakCard, setShowStreakCard] = useState(false);
  const insets = useSafeAreaInsets();

  const [selectedBadge, setSelectedBadge] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all' | 'unlocked' | 'locked'

  const { unlockedBadges, lockedBadges, tierCounts } = useMemo(() => {
    const evaluated = BADGES.map((badge, index) => {
      const result = badge.check({
        totalHabitsCount: habits.length,
        totalCompletions: stats.totalCompletions,
        currentStreak: stats.currentStreak,
        longestStreak: stats.longestStreak,
        hasPerfectDay: stats.hasPerfectDay,
        activeCategoriesCount: stats.activeCategoriesCount,
      });
      return {
        ...badge,
        orderIndex: index,
        unlocked: result.unlocked,
        current: result.current,
        target: result.target,
        progress: result.progress,
      };
    });

    const unlocked = evaluated
      .filter((b) => b.unlocked)
      .sort((a, b) => {
        const tierDiff = (TIER_RANK[b.tier] || 0) - (TIER_RANK[a.tier] || 0);
        return tierDiff !== 0 ? tierDiff : a.orderIndex - b.orderIndex;
      });

    const locked = evaluated
      .filter((b) => !b.unlocked)
      .sort((a, b) => {
        const progressDiff = b.progress - a.progress;
        return progressDiff !== 0 ? progressDiff : a.orderIndex - b.orderIndex;
      });

    const counts = TIER_META.map(({ tier, color }) => {
      const total = evaluated.filter((b) => b.tier === tier).length;
      const earned = unlocked.filter((b) => b.tier === tier).length;
      return { tier, color, earned, total };
    });

    return { unlockedBadges: unlocked, lockedBadges: locked, tierCounts: counts };
  }, [habits.length, stats]);

  const unlockedCount = unlockedBadges.length;
  const totalBadges = BADGES.length;
  const overallBadgePercent = Math.round((unlockedCount / totalBadges) * 100);
  const rank = getMasteryRank(unlockedCount, totalBadges);
  const streakLabel = `${stats.longestStreak} ${
    stats.longestStreak === 1 ? t('common.daySingular') : t('common.dayPlural')
  }`;

  const getBadgeTitle = (badge) => {
    const val = t(`achievements.badges.${badge.id}.title`);
    return typeof val === 'string' && !val.startsWith('achievements.') ? val : badge.title;
  };
  const getBadgeSubtitle = (badge) => {
    const val = t(`achievements.badges.${badge.id}.subtitle`);
    return typeof val === 'string' && !val.startsWith('achievements.') ? val : badge.subtitle;
  };
  const getTierLabel = (tier) => {
    const val = t(`achievements.tiers.${tier}`);
    return typeof val === 'string' && !val.startsWith('achievements.') ? val : tier;
  };
  const getCategoryLabel = (cat) => {
    const val = t(`achievements.badgeCategories.${cat}`);
    return typeof val === 'string' && !val.startsWith('achievements.') ? val : cat;
  };

  const showUnlockedSection = filter === 'all' || filter === 'unlocked';
  const showLockedSection = filter === 'all' || filter === 'locked';

  const bannerGradient = colors.isDark
    ? ['#221F33', '#191C26']
    : ['#F4EFFB', '#EEF6F1'];

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <Header
        title={t('achievements.title')}
        subtitle={t('achievements.subtitle', { unlocked: unlockedCount, total: totalBadges })}
        leftIcon={navigation.canGoBack() ? 'arrow-back' : undefined}
        onLeftPress={() => navigation.goBack()}
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: Math.max(insets.bottom, 16) + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {hasPlus && (
          <PremiumButton label={t('premium.streakCard')} onPress={() => setShowStreakCard(true)} />
        )}

        {/* Unique Gradient Showcase Banner */}
        <LinearGradient
          colors={bannerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.bannerCard, { borderColor: colors.border }]}
        >
          <View style={styles.bannerTopRow}>
            <View style={[styles.trophyRing, { borderColor: `${colors.lavender}55`, backgroundColor: colors.cardBackground }]}>
              <Ionicons name={rank.icon} size={28} color="#D4AF37" />
            </View>

            <View style={styles.bannerTextWrap}>
              <View style={[styles.rankPill, { backgroundColor: `${colors.lavender}20` }]}>
                <Text style={[styles.rankPillText, { color: colors.lavender }]}>
                  {t(`achievements.ranks.${rank.key}`).toUpperCase()}
                </Text>
              </View>
              <Text style={[styles.bannerTitle, { color: colors.textPrimary }]}>
                {t('achievements.milestoneMastery')}
              </Text>
              <Text style={[styles.bannerSub, { color: colors.textSecondary }]}>
                {t('achievements.bestStreakLabel')}{' '}
                <Text style={{ fontWeight: '800', color: colors.lavender }}>{streakLabel}</Text>
              </Text>
            </View>

            <View style={[styles.percentBadge, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
              <Text style={[styles.percentValue, { color: colors.lavender }]}>
                {overallBadgePercent}%
              </Text>
              <Text style={[styles.percentCaption, { color: colors.textMuted }]}>
                {unlockedCount}/{totalBadges}
              </Text>
            </View>
          </View>

          <View style={styles.bannerProgressWrap}>
            <ProgressBar
              progress={unlockedCount / totalBadges}
              color={colors.lavender}
              height={8}
            />
          </View>

          {/* Tier Breakdown Strip */}
          <View style={styles.tierStrip}>
            {tierCounts.map((item) => (
              <View
                key={item.tier}
                style={[styles.tierChip, { backgroundColor: colors.cardBackground, borderColor: colors.borderLight }]}
              >
                <View style={[styles.tierDot, { backgroundColor: item.color }]} />
                <Text style={[styles.tierChipText, { color: colors.textSecondary }]}>
                  {getTierLabel(item.tier)} {item.earned}/{item.total}
                </Text>
              </View>
            ))}
          </View>
        </LinearGradient>

        {/* Filter Tabs */}
        <View style={[styles.filterBar, { backgroundColor: colors.cardBackgroundSubtle, borderColor: colors.borderLight }]}>
          {[
            { key: 'all', label: t('achievements.filterAll', { count: totalBadges }) },
            { key: 'unlocked', label: t('achievements.filterUnlocked', { count: unlockedCount }) },
            { key: 'locked', label: t('achievements.filterLocked', { count: lockedBadges.length }) },
          ].map((tab) => {
            const active = filter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[
                  styles.filterTab,
                  active && [styles.filterTabActive, { backgroundColor: colors.cardBackground, borderColor: colors.border }],
                ]}
                onPress={() => setFilter(tab.key)}
                activeOpacity={0.75}
              >
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                  style={[
                    styles.filterTabText,
                    { color: active ? colors.lavender : colors.textSecondary },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Unlocked Section (Always First) */}
        {showUnlockedSection && (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="checkmark-circle" size={18} color={colors.sage} />
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  {t('achievements.unlockedBadges')}
                </Text>
              </View>
              <View style={[styles.countPill, { backgroundColor: `${colors.sage}20` }]}>
                <Text style={[styles.countPillText, { color: colors.sage }]}>
                  {t('achievements.earnedCount', { count: unlockedCount })}
                </Text>
              </View>
            </View>

            {unlockedBadges.length > 0 ? (
              <View style={styles.unlockedGrid}>
                {unlockedBadges.map((b) => (
                  <TouchableOpacity
                    key={b.id}
                    style={[
                      styles.unlockedCard,
                      {
                        backgroundColor: colors.cardBackground,
                        borderColor: b.color,
                      },
                    ]}
                    onPress={() => setSelectedBadge(b)}
                    activeOpacity={0.75}
                  >
                    {/* Subtle tinted top accent */}
                    <View style={[styles.cardAccentStrip, { backgroundColor: `${b.color}18` }]} />

                    {/* Top-right earned check */}
                    <View style={[styles.earnedSeal, { backgroundColor: `${colors.sage}20` }]}>
                      <Ionicons name="checkmark" size={12} color={colors.sage} />
                    </View>

                    <View
                      style={[
                        styles.unlockedIconCircle,
                        {
                          backgroundColor: `${b.color}22`,
                          borderColor: b.color,
                        },
                      ]}
                    >
                      <Ionicons
                        name={b.icon.replace('-outline', '')}
                        size={26}
                        color={b.color}
                      />
                    </View>

                    <View style={[styles.tierBadge, { backgroundColor: `${b.color}1F` }]}>
                      <Text style={[styles.tierText, { color: b.color }]}>
                        {getTierLabel(b.tier).toUpperCase()}
                      </Text>
                    </View>

                    <Text
                      style={[styles.badgeTitle, { color: colors.textPrimary }]}
                      numberOfLines={1}
                    >
                      {getBadgeTitle(b)}
                    </Text>

                    <Text
                      style={[styles.badgeSub, { color: colors.textSecondary }]}
                      numberOfLines={2}
                    >
                      {getBadgeSubtitle(b)}
                    </Text>

                    <View style={[styles.unlockedFooterPill, { backgroundColor: `${colors.sage}1A` }]}>
                      <Ionicons name="sparkles" size={11} color={colors.sage} />
                      <Text style={[styles.unlockedFooterText, { color: colors.sage }]}>
                        {t('achievements.unlockedTag')}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View style={[styles.emptyBox, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}>
                <Ionicons name="trophy-outline" size={28} color={colors.textMuted} />
                <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                  {t('achievements.noUnlockedTitle')}
                </Text>
                <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                  {t('achievements.noUnlockedDesc')}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Locked Milestones Section (Sorted by Closest Progress) */}
        {showLockedSection && (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="compass-outline" size={18} color={colors.lavender} />
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  {t('achievements.nextMilestones')}
                </Text>
              </View>
              <View style={[styles.countPill, { backgroundColor: `${colors.lavender}1A` }]}>
                <Text style={[styles.countPillText, { color: colors.lavender }]}>
                  {t('achievements.remainingCount', { count: lockedBadges.length })}
                </Text>
              </View>
            </View>

            {lockedBadges.length > 0 ? (
              <View style={styles.lockedList}>
                {lockedBadges.map((b) => {
                  const percent = Math.round(b.progress * 100);
                  return (
                    <TouchableOpacity
                      key={b.id}
                      style={[
                        styles.questCard,
                        {
                          backgroundColor: colors.cardBackground,
                          borderColor: colors.border,
                        },
                      ]}
                      onPress={() => setSelectedBadge(b)}
                      activeOpacity={0.75}
                    >
                      <View style={styles.questLeft}>
                        <View
                          style={[
                            styles.questIconCircle,
                            {
                              backgroundColor: colors.cardBackgroundSubtle,
                              borderColor: colors.border,
                            },
                          ]}
                        >
                          <Ionicons
                            name={b.icon}
                            size={24}
                            color={colors.textMuted}
                          />
                          <View
                            style={[
                              styles.miniLockBadge,
                              { backgroundColor: colors.cardBackground, borderColor: colors.border },
                            ]}
                          >
                            <Ionicons name="lock-closed" size={10} color={colors.textMuted} />
                          </View>
                        </View>
                      </View>

                      <View style={styles.questContent}>
                        <View style={styles.questTitleRow}>
                          <Text
                            style={[styles.questTitle, { color: colors.textPrimary }]}
                            numberOfLines={1}
                          >
                            {getBadgeTitle(b)}
                          </Text>
                          <View style={[styles.questTierChip, { backgroundColor: `${b.color}18` }]}>
                            <Text style={[styles.questTierText, { color: b.color }]}>
                              {getTierLabel(b.tier)}
                            </Text>
                          </View>
                        </View>

                        <Text
                          style={[styles.questSubtitle, { color: colors.textSecondary }]}
                          numberOfLines={2}
                        >
                          {getBadgeSubtitle(b)}
                        </Text>

                        <View style={styles.questProgressRow}>
                          <View style={styles.questBarWrap}>
                            <ProgressBar
                              progress={b.progress}
                              color={colors.lavender}
                              height={6}
                            />
                          </View>
                          <Text style={[styles.questProgressText, { color: colors.textMuted }]}>
                            {b.current}/{b.target} ({percent}%)
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : (
              <View style={[styles.emptyBox, { backgroundColor: colors.cardBackground, borderColor: colors.sage }]}>
                <Ionicons name="sparkles" size={28} color={colors.sage} />
                <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                  {t('achievements.everyUnlockedTitle')}
                </Text>
                <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                  {t('achievements.everyUnlockedDesc')}
                </Text>
              </View>
            )}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Badge Detail Modal */}
      {selectedBadge && (
        <Modal
          visible={Boolean(selectedBadge)}
          transparent
          statusBarTranslucent
          navigationBarTranslucent
          animationType="fade"
          onRequestClose={() => setSelectedBadge(null)}
        >
          <View
            style={[
              styles.modalOverlay,
              {
                paddingTop: Math.max(insets.top, 20),
                paddingBottom: Math.max(insets.bottom, 20),
                paddingLeft: Math.max(insets.left, 20),
                paddingRight: Math.max(insets.right, 20),
              },
            ]}
          >
            <View
              style={[
                styles.modalDialog,
                { backgroundColor: colors.cardBackground, borderColor: selectedBadge.unlocked ? selectedBadge.color : colors.border },
              ]}
            >
              <View
                style={[
                  styles.modalIconBox,
                  {
                    backgroundColor: selectedBadge.unlocked
                      ? `${selectedBadge.color}25`
                      : colors.cardBackgroundSubtle,
                    borderColor: selectedBadge.unlocked ? selectedBadge.color : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={
                    selectedBadge.unlocked
                      ? selectedBadge.icon.replace('-outline', '')
                      : selectedBadge.icon
                  }
                  size={40}
                  color={selectedBadge.unlocked ? selectedBadge.color : colors.textMuted}
                />
              </View>

              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                {getBadgeTitle(selectedBadge)}
              </Text>
              <Text style={[styles.modalTier, { color: selectedBadge.color }]}>
                {t('achievements.badgeLabel', {
                  tier: getTierLabel(selectedBadge.tier).toUpperCase(),
                  category: getCategoryLabel(selectedBadge.category).toUpperCase(),
                })}
              </Text>

              <Text style={[styles.modalDesc, { color: colors.textSecondary }]}>
                {getBadgeSubtitle(selectedBadge)}
              </Text>

              <View style={[styles.modalStatusBox, { backgroundColor: colors.cardBackgroundSubtle }]}>
                <Text style={[styles.statusLabel, { color: colors.textSecondary }]}>
                  {selectedBadge.unlocked
                    ? t('achievements.achievementStatus')
                    : t('achievements.currentProgress')}
                </Text>
                <Text
                  style={[
                    styles.statusValue,
                    { color: selectedBadge.unlocked ? colors.sage : colors.lavender },
                  ]}
                >
                  {selectedBadge.unlocked
                    ? t('achievements.completedUnlocked')
                    : `${selectedBadge.current} / ${selectedBadge.target} (${Math.round(selectedBadge.progress * 100)}%)`}
                </Text>
                {!selectedBadge.unlocked && (
                  <View style={styles.modalBarWrap}>
                    <ProgressBar
                      progress={selectedBadge.progress}
                      color={colors.lavender}
                      height={7}
                    />
                    <Text style={[styles.remainingText, { color: colors.textMuted }]}>
                      {t('achievements.moreToUnlock', {
                        count: Math.max(0, selectedBadge.target - selectedBadge.current),
                      })}
                    </Text>
                  </View>
                )}
              </View>

              <TouchableOpacity
                style={[
                  styles.closeModalBtn,
                  { backgroundColor: selectedBadge.unlocked ? selectedBadge.color : colors.lavender },
                ]}
                onPress={() => setSelectedBadge(null)}
              >
                <Text style={[styles.closeModalText, { color: selectedBadge.unlocked ? '#FFFFFF' : colors.onAccent }]}>
                  {selectedBadge.unlocked ? t('achievements.awesome') : t('achievements.keepGoing')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
      {hasPlus && showStreakCard && (
        <StreakCard
          current={stats.currentStreak}
          longest={stats.longestStreak}
          onClose={() => setShowStreakCard(false)}
        />
      )}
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
  bannerCard: {
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    marginBottom: 16,
  },
  bannerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trophyRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTextWrap: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  rankPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 4,
  },
  rankPillText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  bannerTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  bannerSub: {
    fontSize: 12.5,
    marginTop: 2,
  },
  percentBadge: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    minWidth: 56,
  },
  percentValue: {
    fontSize: 15,
    fontWeight: '800',
  },
  percentCaption: {
    fontSize: 10.5,
    fontWeight: '700',
    marginTop: 1,
  },
  bannerProgressWrap: {
    marginTop: 14,
  },
  tierStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 12,
  },
  tierChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  tierDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 5,
  },
  tierChipText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  filterBar: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 18,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  filterTabActive: {
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sectionBlock: {
    marginBottom: 22,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  countPillText: {
    fontSize: 11,
    fontWeight: '800',
  },
  unlockedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  unlockedCard: {
    width: '48.2%',
    padding: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  cardAccentStrip: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 44,
  },
  earnedSeal: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unlockedIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    marginBottom: 10,
  },
  tierBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 6,
  },
  tierText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  badgeTitle: {
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 4,
  },
  badgeSub: {
    fontSize: 11,
    lineHeight: 15,
    textAlign: 'center',
    marginBottom: 10,
    minHeight: 30,
  },
  unlockedFooterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  unlockedFooterText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  lockedList: {
    gap: 10,
  },
  questCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  questLeft: {
    marginRight: 14,
  },
  questIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  miniLockBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questContent: {
    flex: 1,
  },
  questTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  questTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    flex: 1,
  },
  questTierChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  questTierText: {
    fontSize: 10,
    fontWeight: '800',
  },
  questSubtitle: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 3,
    marginBottom: 8,
  },
  questProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  questBarWrap: {
    flex: 1,
  },
  questProgressText: {
    fontSize: 11,
    fontWeight: '700',
    minWidth: 70,
    textAlign: 'right',
  },
  emptyBox: {
    padding: 24,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 8,
  },
  emptySub: {
    fontSize: 12.5,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalDialog: {
    width: '100%',
    maxWidth: 320,
    padding: 24,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  modalIconBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  modalTier: {
    fontSize: 11.5,
    fontWeight: '800',
    marginTop: 4,
    letterSpacing: 0.6,
  },
  modalDesc: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 12,
    marginBottom: 16,
  },
  modalStatusBox: {
    width: '100%',
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 20,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 4,
  },
  modalBarWrap: {
    width: '100%',
    marginTop: 10,
  },
  remainingText: {
    fontSize: 11.5,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 6,
  },
  closeModalBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  closeModalText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
