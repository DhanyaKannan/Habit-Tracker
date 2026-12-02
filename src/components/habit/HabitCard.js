import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatTime12h } from '../../utils/timeUtils';
import Card from '../common/Card';

const BURST_ANGLES = [0, 60, 120, 180, 240, 300];

function blendHexColors(baseHex, tintHex, weight) {
  const hexRegex = /^#[0-9A-Fa-f]{6}$/;
  if (!hexRegex.test(baseHex) || !hexRegex.test(tintHex)) {
    return baseHex;
  }
  const parse = (hex) => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
  const [r1, g1, b1] = parse(baseHex);
  const [r2, g2, b2] = parse(tintHex);
  const toHex = (v) => Math.round(v).toString(16).padStart(2, '0');
  return `#${toHex(r1 + (r2 - r1) * weight)}${toHex(g1 + (g2 - g1) * weight)}${toHex(b1 + (b2 - b1) * weight)}`;
}

export default function HabitCard({
  habit,
  isCompleted = false,
  streak = 0,
  onToggle,
  onPress,
  style,
}) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const habitColor = habit.color || colors.lavender;
  const categoryLabel = t(`categories.${habit.category}`);
  const translatedCategory =
    typeof categoryLabel === 'string' && !categoryLabel.startsWith('categories.')
      ? categoryLabel
      : habit.category;
  const completedCardBg = blendHexColors(
    colors.cardBackground,
    habitColor,
    colors.isDark ? 0.12 : 0.06
  );
  const completedCardBorder = blendHexColors(
    colors.cardBackground,
    habitColor,
    colors.isDark ? 0.45 : 0.32
  );

  const [cardScale] = useState(() => new Animated.Value(1));
  const [checkScale] = useState(() => new Animated.Value(1));
  const [burstProgress] = useState(() => new Animated.Value(0));
  const prevCompletedRef = useRef(isCompleted);

  useEffect(() => {
    const wasCompleted = prevCompletedRef.current;
    prevCompletedRef.current = isCompleted;
    if (!wasCompleted && isCompleted) {
      burstProgress.setValue(0);
      Animated.parallel([
        Animated.sequence([
          Animated.timing(cardScale, { toValue: 0.96, duration: 90, useNativeDriver: true }),
          Animated.spring(cardScale, { toValue: 1, friction: 4, tension: 180, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(checkScale, { toValue: 1.28, duration: 120, useNativeDriver: true }),
          Animated.spring(checkScale, { toValue: 1, friction: 4, tension: 180, useNativeDriver: true }),
        ]),
        Animated.timing(burstProgress, { toValue: 1, duration: 420, useNativeDriver: true }),
      ]).start();
    }
  }, [isCompleted, cardScale, checkScale, burstProgress]);

  const burstOpacity = burstProgress.interpolate({
    inputRange: [0, 0.25, 1],
    outputRange: [0, 1, 0],
  });

  return (
    <Animated.View style={{ transform: [{ scale: cardScale }] }}>
      <Card
        style={[
          styles.card,
          isCompleted && {
            borderColor: completedCardBorder,
            backgroundColor: completedCardBg,
          },
          style,
        ]}
      >
      <TouchableOpacity
        style={styles.cardContent}
        onPress={onPress}
        activeOpacity={0.7}
      >
        {/* Left: Icon */}
        <View
          style={[
            styles.iconWrapper,
            {
              backgroundColor: isCompleted ? `${habitColor}25` : `${habitColor}18`,
              borderColor: isCompleted ? habitColor : `${habitColor}40`,
            },
          ]}
        >
          <Ionicons
            name={habit.icon || 'star-outline'}
            size={22}
            color={habitColor}
          />
        </View>

        {/* Center: Details */}
        <View style={styles.infoWrapper}>
          <View style={styles.titleRow}>
            <Text
              numberOfLines={1}
              style={[
                styles.habitName,
                { color: colors.textPrimary },
                isCompleted && styles.completedText,
              ]}
            >
              {habit.name}
            </Text>
          </View>

          {habit.description ? (
            <Text
              numberOfLines={1}
              style={[styles.habitDesc, { color: colors.textSecondary }]}
            >
              {habit.description}
            </Text>
          ) : null}

          {/* Badges Row */}
          <View style={styles.badgeRow}>
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: `${habitColor}18` },
              ]}
            >
              <Text style={[styles.categoryText, { color: habitColor }]}>
                {translatedCategory}
              </Text>
            </View>

            {habit.frequency && habit.frequency !== 'daily' ? (
              <View
                style={[
                  styles.reminderBadge,
                  { backgroundColor: colors.cardBackgroundSubtle },
                ]}
              >
                <Ionicons
                  name="repeat-outline"
                  size={11}
                  color={colors.textSecondary}
                  style={{ marginRight: 3 }}
                />
                <Text style={[styles.reminderText, { color: colors.textSecondary }]}>
                  {t(`frequencies.${habit.frequency}`)}
                </Text>
              </View>
            ) : null}

            {habit.reminder_enabled === 1 && habit.reminder_time ? (
              <View
                style={[
                  styles.reminderBadge,
                  { backgroundColor: colors.cardBackgroundSubtle },
                ]}
              >
                <Ionicons
                  name="notifications-outline"
                  size={11}
                  color={colors.textSecondary}
                  style={{ marginRight: 3 }}
                />
                <Text style={[styles.reminderText, { color: colors.textSecondary }]}>
                  {formatTime12h(habit.reminder_time)}
                </Text>
              </View>
            ) : null}

            {streak > 0 && (
              <View
                style={[
                  styles.streakBadge,
                  { backgroundColor: colors.isDark ? '#3D2818' : '#FDF0E4' },
                ]}
              >
                <Ionicons name="flame" size={12} color="#E29547" style={{ marginRight: 2 }} />
                <Text style={styles.streakText}>{streak}{t('common.dayUnit')}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>

      {/* Right: Animated Checkbox Button + Radial Sparks */}
      <View style={styles.checkWrap}>
        {BURST_ANGLES.map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const tx = burstProgress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, Math.cos(rad) * 26],
          });
          const ty = burstProgress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, Math.sin(rad) * 26],
          });
          const dotScale = burstProgress.interpolate({
            inputRange: [0, 0.4, 1],
            outputRange: [0.4, 1.15, 0.2],
          });
          return (
            <Animated.View
              key={deg}
              pointerEvents="none"
              style={[
                styles.sparkDot,
                {
                  backgroundColor: habitColor,
                  opacity: burstOpacity,
                  transform: [{ translateX: tx }, { translateY: ty }, { scale: dotScale }],
                },
              ]}
            />
          );
        })}

        <Animated.View style={{ transform: [{ scale: checkScale }] }}>
          <TouchableOpacity
            style={[
              styles.checkButton,
              isCompleted
                ? { backgroundColor: habitColor, borderColor: habitColor }
                : {
                    backgroundColor: colors.cardBackgroundSubtle,
                    borderColor: colors.border,
                  },
            ]}
            onPress={onToggle}
            activeOpacity={0.7}
          >
            <Ionicons
              name="checkmark"
              size={18}
              color={isCompleted ? '#FFFFFF' : 'transparent'}
            />
          </TouchableOpacity>
        </Animated.View>
      </View>
      </Card>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoWrapper: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  habitName: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  completedText: {
    opacity: 0.8,
  },
  habitDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    flexWrap: 'wrap',
    gap: 6,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  reminderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 8,
  },
  reminderText: {
    fontSize: 10,
    fontWeight: '600',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 8,
  },
  streakText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#E29547',
  },
  checkWrap: {
    position: 'relative',
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sparkDot: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  checkButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
