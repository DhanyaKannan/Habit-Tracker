import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../context/LanguageContext';

let Haptics = null;
try {
  Haptics = require('expo-haptics');
} catch (_e) {
  Haptics = null;
}

export function triggerHaptic(level = 'light') {
  try {
    if (level === 'heavy') {
      Haptics?.impactAsync?.(Haptics.ImpactFeedbackStyle?.Medium);
    } else {
      Haptics?.impactAsync?.(Haptics.ImpactFeedbackStyle?.Light);
    }
  } catch (_e) {}
}

export function GameHud({
  score,
  highScore,
  extraLabel,
  extraValue,
  accentColor,
  onRestart,
}) {
  const { colors } = useTheme();
  const { t } = useLanguage();

  return (
    <View style={styles.hudRow}>
      <View style={[styles.hudBox, { backgroundColor: colors.cardBackgroundSubtle }]}>
        <Text style={[styles.hudLabel, { color: colors.textMuted }]}>
          {t('game.scoreLabel')}
        </Text>
        <Text style={[styles.hudVal, { color: accentColor || colors.lavender }]}>
          {score}
        </Text>
      </View>

      <View style={[styles.hudBox, { backgroundColor: colors.cardBackgroundSubtle }]}>
        <Text style={[styles.hudLabel, { color: colors.textMuted }]}>
          {t('game.bestLabel')}
        </Text>
        <Text style={[styles.hudVal, { color: '#D4AF37' }]}>{highScore}</Text>
      </View>

      {extraLabel ? (
        <View style={[styles.hudBox, { backgroundColor: colors.cardBackgroundSubtle }]}>
          <Text style={[styles.hudLabel, { color: colors.textMuted }]} numberOfLines={1}>
            {extraLabel}
          </Text>
          <Text style={[styles.hudVal, { color: colors.textPrimary }]}>
            {extraValue}
          </Text>
        </View>
      ) : null}

      <TouchableOpacity
        onPress={onRestart}
        style={[
          styles.hudActionBtn,
          {
            backgroundColor: `${accentColor || colors.lavender}1A`,
            borderColor: `${accentColor || colors.lavender}45`,
          },
        ]}
        activeOpacity={0.75}
      >
        <Ionicons name="refresh" size={15} color={accentColor || colors.lavender} />
        <Text style={[styles.hudActionText, { color: accentColor || colors.lavender }]}>
          {t('game.newGameBtn')}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

export function GameResultView({
  won,
  title,
  subtitle,
  score,
  highScore,
  isNewHighScore,
  extraStatLabel,
  extraStatValue,
  accentColor,
  onPlayAgain,
  onSwitchGame,
}) {
  const { colors } = useTheme();
  const { t } = useLanguage();

  return (
    <View style={styles.resultWrap}>
      <View
        style={[
          styles.trophyCircle,
          {
            backgroundColor: won ? '#FDF0E4' : `${accentColor || colors.lavender}20`,
            borderColor: won ? '#D4AF37' : accentColor || colors.lavender,
          },
        ]}
      >
        <Ionicons
          name={won ? 'trophy' : 'ribbon'}
          size={34}
          color={won ? '#D4AF37' : accentColor || colors.lavender}
        />
      </View>

      <View
        style={[
          styles.badgePill,
          {
            backgroundColor: isNewHighScore
              ? '#FDF0E4'
              : `${accentColor || colors.lavender}1A`,
          },
        ]}
      >
        <Text
          style={[
            styles.badgePillText,
            { color: isNewHighScore ? '#E29547' : accentColor || colors.lavender },
          ]}
        >
          {isNewHighScore ? t('game.newHighScore') : title}
        </Text>
      </View>

      {subtitle ? (
        <Text style={[styles.resultSub, { color: colors.textSecondary }]}>
          {subtitle}
        </Text>
      ) : null}

      <Text style={[styles.finalScoreNum, { color: colors.textPrimary }]}>{score}</Text>
      <Text style={[styles.finalScoreLabel, { color: colors.textSecondary }]}>
        {t('game.finalScore')}
      </Text>

      <View style={styles.summaryRow}>
        {extraStatLabel ? (
          <View style={[styles.summaryStat, { backgroundColor: colors.cardBackgroundSubtle }]}>
            <Text style={[styles.summaryStatVal, { color: '#D4AF37' }]}>
              {extraStatValue}
            </Text>
            <Text style={[styles.summaryStatLabel, { color: colors.textMuted }]}>
              {extraStatLabel}
            </Text>
          </View>
        ) : null}
        <View style={[styles.summaryStat, { backgroundColor: colors.cardBackgroundSubtle }]}>
          <Text style={[styles.summaryStatVal, { color: accentColor || colors.lavender }]}>
            {highScore}
          </Text>
          <Text style={[styles.summaryStatLabel, { color: colors.textMuted }]}>
            {t('game.bestLabel')}
          </Text>
        </View>
      </View>

      <View style={styles.endActionsRow}>
        <TouchableOpacity
          onPress={onSwitchGame}
          style={[
            styles.secondaryBtn,
            { borderColor: colors.border, backgroundColor: colors.cardBackgroundSubtle },
          ]}
          activeOpacity={0.75}
        >
          <Ionicons
            name="apps-outline"
            size={15}
            color={colors.textPrimary}
            style={{ marginRight: 5 }}
          />
          <Text style={[styles.secondaryBtnText, { color: colors.textPrimary }]}>
            {t('game.switchGameBtn')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onPlayAgain}
          style={[
            styles.primaryBtnHalf,
            { backgroundColor: accentColor || colors.lavender },
          ]}
          activeOpacity={0.85}
        >
          <Ionicons name="refresh" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
          <Text style={styles.primaryBtnText}>{t('game.playAgain')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hudRow: {
    width: '100%',
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
    alignItems: 'stretch',
  },
  hudBox: {
    flex: 1.05,
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hudLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  hudVal: {
    fontSize: 15,
    fontWeight: '900',
    marginTop: 1,
  },
  hudActionBtn: {
    flex: 0.9,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  hudActionText: {
    fontSize: 9.5,
    fontWeight: '700',
  },
  resultWrap: {
    width: '100%',
    alignItems: 'center',
    paddingTop: 4,
  },
  trophyCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  badgePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 6,
  },
  badgePillText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  resultSub: {
    fontSize: 12.5,
    textAlign: 'center',
    marginBottom: 6,
  },
  finalScoreNum: {
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: -1,
    marginTop: 2,
  },
  finalScoreLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 14,
  },
  summaryRow: {
    width: '100%',
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  summaryStat: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  summaryStatVal: {
    fontSize: 18,
    fontWeight: '800',
  },
  summaryStatLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
  endActionsRow: {
    width: '100%',
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  primaryBtnHalf: {
    flex: 1.2,
    flexDirection: 'row',
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
