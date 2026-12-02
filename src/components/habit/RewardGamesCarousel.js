import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { OFFLINE_GAMES, GameEmblem } from './games/gameCatalog';

export default function RewardGamesCarousel({ onPlayGame }) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const scrollRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [carouselWidth, setCarouselWidth] = useState(
    Dimensions.get('window').width - 40
  );

  const goToIndex = (idx) => {
    const clamped = Math.max(0, Math.min(OFFLINE_GAMES.length - 1, idx));
    setActiveIndex(clamped);
    scrollRef.current?.scrollTo({
      x: clamped * carouselWidth,
      animated: true,
    });
  };

  const syncFromOffset = (offsetX) => {
    if (carouselWidth <= 0) return;
    const nextIdx = Math.max(
      0,
      Math.min(OFFLINE_GAMES.length - 1, Math.round(offsetX / carouselWidth))
    );
    if (nextIdx !== activeIndex) {
      setActiveIndex(nextIdx);
    }
  };

  return (
    <View style={styles.wrapper}>
      {/* Compact Header with 1/6 switcher */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Ionicons
            name="trophy"
            size={14}
            color={colors.sage}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.headerLabel, { color: colors.sage }]} numberOfLines={1}>
            {t('game.carouselHeader')}
          </Text>
        </View>

        <View style={styles.navGroup}>
          <TouchableOpacity
            onPress={() => goToIndex(activeIndex - 1)}
            disabled={activeIndex === 0}
            style={[
              styles.navBtn,
              {
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
                opacity: activeIndex === 0 ? 0.4 : 1,
              },
            ]}
            activeOpacity={0.7}
            accessibilityLabel="Previous offline game"
          >
            <Ionicons name="chevron-back" size={13} color={colors.textPrimary} />
          </TouchableOpacity>

          <Text style={[styles.counterText, { color: colors.textSecondary }]}>
            {activeIndex + 1}/{OFFLINE_GAMES.length}
          </Text>

          <TouchableOpacity
            onPress={() => goToIndex(activeIndex + 1)}
            disabled={activeIndex === OFFLINE_GAMES.length - 1}
            style={[
              styles.navBtn,
              {
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
                opacity: activeIndex === OFFLINE_GAMES.length - 1 ? 0.4 : 1,
              },
            ]}
            activeOpacity={0.7}
            accessibilityLabel="Next offline game"
          >
            <Ionicons name="chevron-forward" size={13} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Swipeable 6-Game Carousel */}
      <View
        style={styles.carouselBox}
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width;
          if (w > 0 && Math.abs(w - carouselWidth) > 1) {
            setCarouselWidth(w);
          }
        }}
      >
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          scrollEventThrottle={16}
          onMomentumScrollEnd={(e) => syncFromOffset(e.nativeEvent.contentOffset.x)}
          onScrollEndDrag={(e) => syncFromOffset(e.nativeEvent.contentOffset.x)}
        >
          {OFFLINE_GAMES.map((game) => (
            <TouchableOpacity
              key={game.id}
              onPress={() => onPlayGame(game.id)}
              activeOpacity={0.88}
              style={{ width: carouselWidth }}
            >
              <LinearGradient
                colors={colors.isDark ? game.bannerDark : game.bannerLight}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[
                  styles.bannerCard,
                  { borderColor: colors.isDark ? game.borderDark : game.borderLight },
                ]}
              >
                <GameEmblem gameId={game.id} size={46} />
                <View style={styles.textCol}>
                  <Text
                    style={[styles.gameTitle, { color: colors.textPrimary }]}
                    numberOfLines={1}
                  >
                    {t(game.titleKey)}
                  </Text>
                  <Text
                    style={[styles.gameSub, { color: colors.textSecondary }]}
                    numberOfLines={1}
                  >
                    {t(game.descKey)}
                  </Text>
                </View>

                <LinearGradient
                  colors={game.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.playPill}
                >
                  <Ionicons name="play" size={12} color="#FFFFFF" style={{ marginRight: 4 }} />
                  <Text style={styles.playPillText}>{t('game.playBtn')}</Text>
                </LinearGradient>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Dot Indicators */}
        <View style={styles.dotsRow}>
          {OFFLINE_GAMES.map((g, idx) => {
            const active = idx === activeIndex;
            return (
              <TouchableOpacity
                key={g.id}
                onPress={() => goToIndex(idx)}
                hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                activeOpacity={0.75}
              >
                <View
                  style={[
                    styles.dot,
                    {
                      width: active ? 18 : 6,
                      backgroundColor: active ? g.accent : colors.border,
                    },
                  ]}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 8,
  },
  headerLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  navGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  navBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterText: {
    fontSize: 11,
    fontWeight: '700',
    minWidth: 26,
    textAlign: 'center',
  },
  carouselBox: {
    width: '100%',
  },
  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1.5,
  },
  textCol: {
    flex: 1,
    marginHorizontal: 12,
  },
  gameTitle: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  gameSub: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 2,
  },
  playPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
  },
  playPillText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 8,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
});
