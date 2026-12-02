import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';

export default function ProgressRing({
  percentage = 0,
  size = 140,
  strokeWidth = 12,
  subtitle,
}) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const normalized = Math.min(100, Math.max(0, Math.round(percentage)));
  const isFull = normalized === 100;
  const resolvedSubtitle = subtitle ?? t('dashboard.todayScore');
  const innerDiameter = Math.max(40, size - strokeWidth * 2 - 12);

  const activeColor = isFull ? colors.sage : colors.lavender;
  const trackColor = colors.isDark ? colors.cardBackgroundSubtle : colors.borderLight;
  const half = size / 2;
  const rightDeg = (Math.min(normalized, 50) / 50) * 180;
  const leftDeg = (Math.max(0, normalized - 50) / 50) * 180;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Background Ring Track */}
      <View
        style={[
          styles.ringBase,
          {
            width: size,
            height: size,
            borderRadius: half,
            borderWidth: strokeWidth,
            borderColor: trackColor,
          },
        ]}
      />

      {/* Full Ring when 100%, otherwise true 0-100% Dual Half-Circle Arc */}
      {isFull ? (
        <View
          style={[
            styles.ringBase,
            {
              width: size,
              height: size,
              borderRadius: half,
              borderWidth: strokeWidth,
              borderColor: activeColor,
            },
          ]}
        />
      ) : normalized > 0 ? (
        <>
          {/* Right Half (0% -> 50%) */}
          <View style={[styles.halfClipRight, { width: half, height: size, right: 0 }]}>
            <View
              style={[
                styles.halfCircle,
                {
                  width: size,
                  height: size,
                  borderRadius: half,
                  borderWidth: strokeWidth,
                  left: -half,
                  borderTopColor: activeColor,
                  borderRightColor: activeColor,
                  borderBottomColor: 'transparent',
                  borderLeftColor: 'transparent',
                  transform: [{ rotate: `${-135 + rightDeg}deg` }],
                },
              ]}
            />
          </View>

          {/* Left Half (50% -> 100%) */}
          {normalized > 50 && (
            <View style={[styles.halfClipLeft, { width: half, height: size, left: 0 }]}>
              <View
                style={[
                  styles.halfCircle,
                  {
                    width: size,
                    height: size,
                    borderRadius: half,
                    borderWidth: strokeWidth,
                    left: 0,
                    borderTopColor: 'transparent',
                    borderRightColor: 'transparent',
                    borderBottomColor: activeColor,
                    borderLeftColor: activeColor,
                    transform: [{ rotate: `${-135 + leftDeg}deg` }],
                  },
                ]}
              />
            </View>
          )}
        </>
      ) : null}

      {/* Center Content */}
      <View style={[styles.centerTextContainer, { width: innerDiameter }]}>
        {isFull ? (
          <Ionicons name="sparkles" size={20} color={colors.sage} style={{ marginBottom: 1 }} />
        ) : null}
        <Text
          style={[styles.percentNumber, { color: colors.textPrimary }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {normalized}%
        </Text>
        <Text
          style={[styles.subtitle, { color: colors.textSecondary }]}
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
        >
          {isFull ? t('dashboard.allDone') : resolvedSubtitle}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  ringBase: {
    position: 'absolute',
  },
  halfClipRight: {
    position: 'absolute',
    top: 0,
    overflow: 'hidden',
  },
  halfClipLeft: {
    position: 'absolute',
    top: 0,
    overflow: 'hidden',
  },
  halfCircle: {
    position: 'absolute',
    top: 0,
  },
  centerTextContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  percentNumber: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.8,
  },
  subtitle: {
    fontSize: 10,
    lineHeight: 13,
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
});
