import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  AppState,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { getDailyInspiration } from '../../constants/quotes';

const SCENE_HEIGHT = 152;

export default function InspirationCarousel() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const scrollRef = useRef(null);
  const [daily, setDaily] = useState(() => getDailyInspiration());
  const [activeIndex, setActiveIndex] = useState(0);
  const [cardInnerWidth, setCardInnerWidth] = useState(
    Dimensions.get('window').width - 38
  );

  useEffect(() => {
    const syncDailyStory = () => {
      const next = getDailyInspiration();
      setDaily((prev) => {
        if (prev.dayKey === next.dayKey && prev.quoteIndex === next.quoteIndex) {
          return prev;
        }
        setActiveIndex(0);
        scrollRef.current?.scrollTo({ x: 0, animated: false });
        return next;
      });
    };

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        syncDailyStory();
      }
    });

    return () => subscription.remove();
  }, []);

  const scenes = daily.scenes;
  const activeScene = scenes[activeIndex] || scenes[0];

  const goToIndex = (index) => {
    const clamped = Math.max(0, Math.min(scenes.length - 1, index));
    setActiveIndex(clamped);
    scrollRef.current?.scrollTo({
      x: clamped * cardInnerWidth,
      animated: true,
    });
  };

  const syncActiveIndexFromOffset = (offsetX) => {
    if (cardInnerWidth <= 0) return;
    const nextIdx = Math.round(offsetX / cardInnerWidth);
    const clamped = Math.max(0, Math.min(scenes.length - 1, nextIdx));
    if (clamped !== activeIndex) {
      setActiveIndex(clamped);
    }
  };

  const handleScrollEnd = (event) => {
    syncActiveIndexFromOffset(event.nativeEvent.contentOffset.x);
  };

  return (
    <View style={styles.wrapper}>
      {/* Section Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerTitleGroup}>
          <Ionicons
            name="sparkles"
            size={14}
            color={colors.lavender}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.headerTitle, { color: colors.lavender }]}>
            {t('inspiration.sectionTitle')}
          </Text>
        </View>

        <View style={styles.navControls}>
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
            accessibilityLabel="Previous story scene"
          >
            <Ionicons name="chevron-back" size={14} color={colors.textPrimary} />
          </TouchableOpacity>

          <Text style={[styles.counterText, { color: colors.textSecondary }]}>
            {activeIndex + 1}/{scenes.length}
          </Text>

          <TouchableOpacity
            onPress={() => goToIndex(activeIndex + 1)}
            disabled={activeIndex === scenes.length - 1}
            style={[
              styles.navBtn,
              {
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
                opacity: activeIndex === scenes.length - 1 ? 0.4 : 1,
              },
            ]}
            activeOpacity={0.7}
            accessibilityLabel="Next story scene"
          >
            <Ionicons name="chevron-forward" size={14} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Single Daily Inspiration Card with 5-Scene Thatha-Patti Storytelling Carousel */}
      <View
        style={[
          styles.cardShadowWrapper,
          { backgroundColor: colors.cardBackground },
        ]}
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width - 2; // subtract left/right 1px border
          if (w > 0 && Math.abs(w - cardInnerWidth) > 1) {
            setCardInnerWidth(w);
          }
        }}
      >
        <View
          style={[
            styles.cardInner,
            {
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
            },
          ]}
        >
          {/* Today's Single Daily Inspiration Quote */}
          <View style={[styles.quoteBanner, { borderBottomColor: colors.borderLight }]}>
            <View style={styles.quoteTopMeta}>
              <View style={[styles.todayPill, { backgroundColor: `${daily.accent}18` }]}>
                <View style={[styles.todayDot, { backgroundColor: daily.accent }]} />
                <Text style={[styles.todayPillText, { color: daily.accent }]}>
                  {t('inspiration.todaysPick')} • {t(`inspiration.themes.${daily.theme}`)}
                </Text>
              </View>
              <Text style={[styles.authorInline, { color: colors.lavender }]}>
                — {daily.author}
              </Text>
            </View>

            <View style={styles.quoteLineRow}>
              <View style={[styles.accentBar, { backgroundColor: daily.accent }]} />
              <Text style={[styles.quoteText, { color: colors.textPrimary }]}>
                {`\u201C${t(`inspiration.quotes.${daily.quoteIndex}`)}\u201D`}
              </Text>
            </View>
          </View>

          {/* 5-Scene Thatha-Patti Cartoon Storytelling Carousel */}
          <ScrollView
            ref={scrollRef}
            horizontal
            nestedScrollEnabled
            pagingEnabled
            snapToInterval={cardInnerWidth}
            snapToAlignment="start"
            decelerationRate="fast"
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={(e) => syncActiveIndexFromOffset(e.nativeEvent.contentOffset.x)}
            onMomentumScrollEnd={handleScrollEnd}
            onScrollEndDrag={handleScrollEnd}
          >
            {scenes.map((scene) => (
              <View
                key={scene.key}
                style={{ width: cardInnerWidth }}
              >
                <View style={[styles.imageContainer, { width: cardInnerWidth, height: SCENE_HEIGHT }]}>
                  <Image
                    source={scene.image}
                    style={{ width: cardInnerWidth, height: SCENE_HEIGHT }}
                    resizeMode="cover"
                  />

                  <View style={styles.sceneBadgeRow}>
                    <View style={styles.scenePill}>
                      <View style={[styles.sceneDot, { backgroundColor: scene.accent }]} />
                      <Text style={styles.scenePillText}>
                        {t(
                          `inspiration.stories.${daily.quoteIndex}.${scene.badgeKey}`
                        )}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Meaningful Spoken Dialogue Below Picture */}
                <View
                  style={[
                    styles.dialogueBox,
                    {
                      backgroundColor: colors.isDark ? '#191924' : '#FDFBF7',
                      borderTopColor: colors.borderLight,
                    },
                  ]}
                >
                  <Ionicons
                    name="chatbubble-ellipses"
                    size={15}
                    color={scene.accent}
                    style={styles.dialogueIcon}
                  />
                  <Text style={[styles.dialogueText, { color: colors.textPrimary }]}>
                    {t(`inspiration.stories.${daily.quoteIndex}.${scene.key}`)}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>

          {/* Bottom Story Step Bar */}
          <View
            style={[
              styles.footerBar,
              {
                backgroundColor: colors.cardBackgroundSubtle,
                borderTopColor: colors.borderLight,
              },
            ]}
          >
            <View style={styles.dotsRow}>
              {scenes.map((scene, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <TouchableOpacity
                    key={scene.key}
                    onPress={() => goToIndex(idx)}
                    hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                    style={[
                      styles.dot,
                      {
                        width: isActive ? 20 : 6,
                        backgroundColor: isActive ? activeScene.accent : colors.border,
                      },
                    ]}
                  />
                );
              })}
            </View>
            <TouchableOpacity
              onPress={() =>
                goToIndex(activeIndex < scenes.length - 1 ? activeIndex + 1 : 0)
              }
              hitSlop={{ top: 8, bottom: 8, left: 10, right: 10 }}
              activeOpacity={0.7}
            >
              <Text style={[styles.swipeHint, { color: activeScene.accent }]}>
                {activeIndex < scenes.length - 1
                  ? t('inspiration.swipeHint')
                  : t('inspiration.restartHint')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 2,
    marginBottom: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  headerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  navControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  navBtn: {
    width: 26,
    height: 26,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterText: {
    fontSize: 11,
    fontWeight: '700',
    minWidth: 24,
    textAlign: 'center',
  },
  cardShadowWrapper: {
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardInner: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
  },
  quoteBanner: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 11,
    borderBottomWidth: 1,
  },
  quoteTopMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 7,
    gap: 8,
  },
  todayPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  todayDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  todayPillText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  authorInline: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  quoteLineRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  accentBar: {
    width: 3,
    borderRadius: 2,
    marginRight: 9,
  },
  quoteText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 19,
    fontStyle: 'italic',
    fontWeight: '600',
  },
  imageContainer: {
    position: 'relative',
    overflow: 'hidden',
  },
  sceneBadgeRow: {
    position: 'absolute',
    top: 8,
    left: 10,
  },
  scenePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(18, 20, 30, 0.68)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
  },
  sceneDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  scenePillText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '700',
  },
  dialogueBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  dialogueIcon: {
    marginTop: 2,
    marginRight: 8,
  },
  dialogueText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    fontWeight: '600',
  },
  footerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  swipeHint: {
    fontSize: 10.5,
    fontWeight: '600',
  },
});
