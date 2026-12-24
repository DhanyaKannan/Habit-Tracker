import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  ScrollView,
  Dimensions,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { getSetting, setSetting } from '../../database/db';
import { OFFLINE_GAMES, GameEmblem } from './games/gameCatalog';
import MemoryMatchGame from './games/MemoryMatchGame';
import SnakeRushGame from './games/SnakeRushGame';
import SparkWhackGame from './games/SparkWhackGame';
import ColorEchoGame from './games/ColorEchoGame';
import TicTacBotGame from './games/TicTacBotGame';

let Haptics = null;
try {
  Haptics = require('expo-haptics');
} catch (_e) {
  Haptics = null;
}

const SIZE = 4;
const CONFETTI_COLORS = ['#7E69AB', '#5E9C76', '#E29547', '#38A3A5', '#D4AF37', '#EC4899'];

function createEmptyBoard() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function cloneBoard(board) {
  return board.map((row) => [...row]);
}

function addRandomTile(board) {
  const empty = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return { board, spawnedKey: null };
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const next = cloneBoard(board);
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return { board: next, spawnedKey: `${r}-${c}` };
}

function createInitialBoard() {
  let b = createEmptyBoard();
  b = addRandomTile(b).board;
  b = addRandomTile(b).board;
  return b;
}

function slideRowLeft(row) {
  const nonZero = row.filter((v) => v !== 0);
  const result = [];
  let gained = 0;
  let i = 0;
  while (i < nonZero.length) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const merged = nonZero[i] * 2;
      result.push(merged);
      gained += merged;
      i += 2;
    } else {
      result.push(nonZero[i]);
      i += 1;
    }
  }
  while (result.length < SIZE) {
    result.push(0);
  }
  return { row: result, gained };
}

function moveBoard(board, direction) {
  let working = cloneBoard(board);
  let totalGained = 0;

  if (direction === 'left') {
    working = working.map((r) => {
      const { row, gained } = slideRowLeft(r);
      totalGained += gained;
      return row;
    });
  } else if (direction === 'right') {
    working = working.map((r) => {
      const { row, gained } = slideRowLeft([...r].reverse());
      totalGained += gained;
      return row.reverse();
    });
  } else if (direction === 'up') {
    for (let c = 0; c < SIZE; c++) {
      const col = [working[0][c], working[1][c], working[2][c], working[3][c]];
      const { row, gained } = slideRowLeft(col);
      totalGained += gained;
      for (let r = 0; r < SIZE; r++) working[r][c] = row[r];
    }
  } else if (direction === 'down') {
    for (let c = 0; c < SIZE; c++) {
      const col = [working[3][c], working[2][c], working[1][c], working[0][c]];
      const { row, gained } = slideRowLeft(col);
      totalGained += gained;
      const reversed = row.reverse();
      for (let r = 0; r < SIZE; r++) working[r][c] = reversed[r];
    }
  }

  let changed = false;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (working[r][c] !== board[r][c]) {
        changed = true;
        break;
      }
    }
    if (changed) break;
  }

  return { board: working, gained: totalGained, changed };
}

function hasMovesAvailable(board) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === 0) return true;
      if (c + 1 < SIZE && board[r][c] === board[r][c + 1]) return true;
      if (r + 1 < SIZE && board[r][c] === board[r + 1][c]) return true;
    }
  }
  return false;
}

function getMaxTile(board) {
  let max = 0;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] > max) max = board[r][c];
    }
  }
  return max;
}

function getTileStyle(val, isDark) {
  const palette = {
    2: { bg: isDark ? '#2B2A3A' : '#EFEAE2', text: isDark ? '#F3F2F8' : '#4B4854' },
    4: { bg: isDark ? '#38344D' : '#EAE0D0', text: isDark ? '#FFFFFF' : '#4B4854' },
    8: { bg: '#E8A568', text: '#FFFFFF' },
    16: { bg: '#E27D5F', text: '#FFFFFF' },
    32: { bg: '#DF5753', text: '#FFFFFF' },
    64: { bg: '#C84B7A', text: '#FFFFFF' },
    128: { bg: '#5E9C76', text: '#FFFFFF' },
    256: { bg: '#38A3A5', text: '#FFFFFF' },
    512: { bg: '#4B88BE', text: '#FFFFFF' },
    1024: { bg: '#7E69AB', text: '#FFFFFF' },
    2048: { bg: '#D4AF37', text: '#FFFFFF' },
  };
  return palette[val] || { bg: '#9B5DE5', text: '#FFFFFF' };
}

export default function AllDoneGameModal({
  visible,
  totalHabits = 0,
  initialGameId = '2048',
  autoStart = false,
  onClose,
}) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const { width: winWidth, height: winHeight } = useWindowDimensions();

  const topPad = Math.max(insets.top, 16);
  const bottomPad = Math.max(insets.bottom, 16);
  const sidePad = Math.max(insets.left, insets.right, 16);
  const cardMaxWidth = Math.min(360, winWidth - sidePad * 2);
  const cardMaxHeight = winHeight - topPad - bottomPad - 12;
  const gameAreaMaxWidth = Math.min(
    cardMaxWidth - 36,
    Math.max(210, winHeight - topPad - bottomPad - 235)
  );

  const initialIdx = Math.max(
    0,
    OFFLINE_GAMES.findIndex((g) => g.id === initialGameId)
  );

  const [stage, setStage] = useState('celebrate'); // 'celebrate' | 'playing' | 'won2048' | 'gameover'
  const [prevVisible, setPrevVisible] = useState(visible);
  const [selectedGameIdx, setSelectedGameIdx] = useState(initialIdx);
  const [carouselWidth, setCarouselWidth] = useState(
    Math.min(320, Dimensions.get('window').width - 72)
  );
  const [board, setBoard] = useState(() => createInitialBoard());
  const [undoSnapshot, setUndoSnapshot] = useState(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [highScores, setHighScores] = useState({});
  const [isNewHighScore, setIsNewHighScore] = useState(false);
  const [hasWon2048, setHasWon2048] = useState(false);

  const [celebrateAnim] = useState(() => new Animated.Value(0));
  const [confettiAnim] = useState(() => new Animated.Value(0));
  const [boardPulse] = useState(() => new Animated.Value(1));

  const highScoreRef = useRef(0);
  const highScoresRef = useRef({});
  const touchStartRef = useRef(null);
  const carouselScrollRef = useRef(null);

  if (visible !== prevVisible) {
    setPrevVisible(visible);
    if (visible) {
      const targetIdx = Math.max(
        0,
        OFFLINE_GAMES.findIndex((g) => g.id === initialGameId)
      );
      setSelectedGameIdx(targetIdx);
      setStage(autoStart ? 'playing' : 'celebrate');
      setBoard(createInitialBoard());
      setUndoSnapshot(null);
      setScore(0);
      setIsNewHighScore(false);
      setHasWon2048(false);
    }
  }

  useEffect(() => {
    if (!visible) return;

    let mounted = true;
    Promise.all(
      OFFLINE_GAMES.map(async (g) => {
        const val = await getSetting(g.scoreKey, '0');
        return [g.id, parseInt(val, 10) || 0];
      })
    ).then((entries) => {
      if (!mounted) return;
      const map = Object.fromEntries(entries);
      highScoresRef.current = map;
      setHighScores(map);
      const s2048 = map['2048'] || 0;
      highScoreRef.current = s2048;
      setHighScore(s2048);
    });

    celebrateAnim.setValue(0);
    confettiAnim.setValue(0);
    Animated.parallel([
      Animated.spring(celebrateAnim, {
        toValue: 1,
        friction: 5,
        tension: 140,
        useNativeDriver: true,
      }),
      Animated.timing(confettiAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
    ]).start();

    return () => {
      mounted = false;
    };
  }, [visible, celebrateAnim, confettiAnim]);

  const activeGame = OFFLINE_GAMES[selectedGameIdx] || OFFLINE_GAMES[0];

  const goToGameSlide = (idx) => {
    const clamped = Math.max(0, Math.min(OFFLINE_GAMES.length - 1, idx));
    setSelectedGameIdx(clamped);
    carouselScrollRef.current?.scrollTo({
      x: clamped * carouselWidth,
      animated: true,
    });
  };

  const syncSlideFromOffset = (offsetX) => {
    if (carouselWidth <= 0) return;
    const nextIdx = Math.max(
      0,
      Math.min(OFFLINE_GAMES.length - 1, Math.round(offsetX / carouselWidth))
    );
    if (nextIdx !== selectedGameIdx) {
      setSelectedGameIdx(nextIdx);
    }
  };

  const startNewGame = () => {
    setBoard(createInitialBoard());
    setUndoSnapshot(null);
    setScore(0);
    setIsNewHighScore(false);
    setHasWon2048(false);
    setStage('playing');
  };

  const handlePlaySelectedGame = () => {
    setIsNewHighScore(false);
    if (activeGame.id === '2048') {
      startNewGame();
    } else {
      setStage('playing');
    }
  };

  const handleSwitchBackToCarousel = () => {
    setIsNewHighScore(false);
    setStage('celebrate');
  };

  const persistIfHighScore = useCallback(async (nextScore) => {
    if (nextScore > highScoreRef.current) {
      highScoreRef.current = nextScore;
      setHighScore(nextScore);
      setIsNewHighScore(true);
      highScoresRef.current = { ...highScoresRef.current, '2048': nextScore };
      setHighScores((prev) => ({ ...prev, '2048': nextScore }));
      try {
        await setSetting('game_2048_high_score', String(nextScore));
      } catch (_e) {}
    }
  }, []);

  const persistGameScore = useCallback(async (gameId, scoreKey, nextScore) => {
    const currentBest = highScoresRef.current[gameId] || 0;
    if (nextScore > currentBest) {
      const updated = { ...highScoresRef.current, [gameId]: nextScore };
      highScoresRef.current = updated;
      setHighScores(updated);
      setIsNewHighScore(true);
      try {
        await setSetting(scoreKey, String(nextScore));
      } catch (_e) {}
    }
  }, []);

  const handleMove = useCallback(
    (direction) => {
      if (stage !== 'playing') return;
      const { board: movedBoard, gained, changed } = moveBoard(board, direction);
      if (!changed) return;

      setUndoSnapshot({ board: cloneBoard(board), score });
      const { board: nextBoard } = addRandomTile(movedBoard);
      const nextScore = score + gained;

      setBoard(nextBoard);
      setScore(nextScore);
      persistIfHighScore(nextScore);

      if (gained > 0) {
        try {
          Haptics?.impactAsync?.(Haptics.ImpactFeedbackStyle?.Light);
        } catch (_e) {}
        boardPulse.setValue(0.985);
        Animated.spring(boardPulse, {
          toValue: 1,
          friction: 5,
          tension: 220,
          useNativeDriver: true,
        }).start();
      }

      if (!hasWon2048 && getMaxTile(nextBoard) >= 2048) {
        setHasWon2048(true);
        setStage('won2048');
        return;
      }

      if (!hasMovesAvailable(nextBoard)) {
        setStage('gameover');
      }
    },
    [stage, board, score, hasWon2048, persistIfHighScore, boardPulse]
  );

  const handleBoardTouchStart = (e) => {
    const touch = e.nativeEvent;
    touchStartRef.current = { x: touch.pageX, y: touch.pageY };
  };

  const handleBoardTouchEnd = (e) => {
    if (!touchStartRef.current) return;
    const touch = e.nativeEvent;
    const dx = touch.pageX - touchStartRef.current.x;
    const dy = touch.pageY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      handleMove(dx > 0 ? 'right' : 'left');
    } else {
      handleMove(dy > 0 ? 'down' : 'up');
    }
  };

  const handleUndo = () => {
    if (!undoSnapshot || stage !== 'playing') return;
    setBoard(undoSnapshot.board);
    setScore(undoSnapshot.score);
    setUndoSnapshot(null);
  };

  const bestTile = getMaxTile(board);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.backdrop,
          {
            paddingTop: topPad,
            paddingBottom: bottomPad,
            paddingLeft: sidePad,
            paddingRight: sidePad,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.card,
            {
              maxWidth: cardMaxWidth,
              maxHeight: cardMaxHeight,
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              transform: [
                {
                  scale: celebrateAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.9, 1],
                  }),
                },
              ],
            },
          ]}
        >
          {/* Top-left Switch Game Button when playing/finished */}
          {stage !== 'celebrate' && (
            <TouchableOpacity
              onPress={handleSwitchBackToCarousel}
              style={[
                styles.backGamesBtn,
                {
                  backgroundColor: colors.cardBackgroundSubtle,
                  borderColor: colors.border,
                },
              ]}
              activeOpacity={0.75}
              accessibilityLabel="Switch game"
            >
              <Ionicons name="chevron-back" size={14} color={colors.textPrimary} />
              <Text style={[styles.backGamesText, { color: colors.textPrimary }]}>
                {t('game.gamesLabel')}
              </Text>
            </TouchableOpacity>
          )}

          {/* Close Button */}
          <TouchableOpacity
            onPress={onClose}
            style={[styles.closeBtn, { backgroundColor: colors.cardBackgroundSubtle }]}
            activeOpacity={0.7}
            accessibilityLabel="Close reward modal"
          >
            <Ionicons name="close" size={18} color={colors.textSecondary} />
          </TouchableOpacity>

          {stage === 'celebrate' && (
            <View style={styles.stageContainer}>
              <View style={styles.emblemWrap}>
                {CONFETTI_COLORS.map((c, idx) => {
                  const rad = (idx * 60 * Math.PI) / 180;
                  const tx = confettiAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, Math.cos(rad) * 52],
                  });
                  const ty = confettiAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, Math.sin(rad) * 52],
                  });
                  const op = confettiAnim.interpolate({
                    inputRange: [0, 0.25, 1],
                    outputRange: [0, 1, 0.2],
                  });
                  return (
                    <Animated.View
                      key={c}
                      pointerEvents="none"
                      style={[
                        styles.confettiDot,
                        {
                          backgroundColor: c,
                          opacity: op,
                          transform: [{ translateX: tx }, { translateY: ty }],
                        },
                      ]}
                    />
                  );
                })}
                <GameEmblem gameId={activeGame.id} size={68} />
              </View>

              <View style={[styles.badgePill, { backgroundColor: `${colors.sage}20` }]}>
                <Ionicons name="sparkles" size={12} color={colors.sage} style={{ marginRight: 5 }} />
                <Text style={[styles.badgePillText, { color: colors.sage }]}>
                  {t('game.celebrateBadge')}
                </Text>
              </View>

              <Text style={[styles.title, { color: colors.textPrimary }]}>
                {t('game.celebrateTitle')}
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                {t('game.celebrateSubtitle', { count: totalHabits })}
              </Text>

              {/* 6-Game Offline Picker Carousel */}
              <View style={styles.carouselHeaderRow}>
                <Text style={[styles.carouselLabel, { color: colors.textMuted }]}>
                  {t('game.chooseGameLabel')}
                </Text>
                <View style={styles.carouselNavGroup}>
                  <TouchableOpacity
                    onPress={() => goToGameSlide(selectedGameIdx - 1)}
                    disabled={selectedGameIdx === 0}
                    style={[
                      styles.navCircleBtn,
                      {
                        backgroundColor: colors.cardBackgroundSubtle,
                        borderColor: colors.border,
                        opacity: selectedGameIdx === 0 ? 0.4 : 1,
                      },
                    ]}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="chevron-back" size={13} color={colors.textPrimary} />
                  </TouchableOpacity>
                  <Text style={[styles.carouselCounter, { color: colors.textSecondary }]}>
                    {selectedGameIdx + 1}/{OFFLINE_GAMES.length}
                  </Text>
                  <TouchableOpacity
                    onPress={() => goToGameSlide(selectedGameIdx + 1)}
                    disabled={selectedGameIdx === OFFLINE_GAMES.length - 1}
                    style={[
                      styles.navCircleBtn,
                      {
                        backgroundColor: colors.cardBackgroundSubtle,
                        borderColor: colors.border,
                        opacity: selectedGameIdx === OFFLINE_GAMES.length - 1 ? 0.4 : 1,
                      },
                    ]}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="chevron-forward" size={13} color={colors.textPrimary} />
                  </TouchableOpacity>
                </View>
              </View>

              <View
                style={styles.carouselWidthWrap}
                onLayout={(e) => {
                  const w = e.nativeEvent.layout.width;
                  if (w > 0 && Math.abs(w - carouselWidth) > 1) {
                    setCarouselWidth(w);
                    if (selectedGameIdx > 0) {
                      carouselScrollRef.current?.scrollTo({
                        x: selectedGameIdx * w,
                        animated: false,
                      });
                    }
                  }
                }}
              >
                <ScrollView
                  ref={carouselScrollRef}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  decelerationRate="fast"
                  scrollEventThrottle={16}
                  onLayout={() => {
                    if (selectedGameIdx > 0) {
                      carouselScrollRef.current?.scrollTo({
                        x: selectedGameIdx * carouselWidth,
                        animated: false,
                      });
                    }
                  }}
                  onMomentumScrollEnd={(e) =>
                    syncSlideFromOffset(e.nativeEvent.contentOffset.x)
                  }
                  onScrollEndDrag={(e) =>
                    syncSlideFromOffset(e.nativeEvent.contentOffset.x)
                  }
                >
                  {OFFLINE_GAMES.map((game) => (
                    <View key={game.id} style={{ width: carouselWidth }}>
                      <View
                        style={[
                          styles.rulesCard,
                          {
                            backgroundColor: colors.cardBackgroundSubtle,
                            borderColor: colors.border,
                            marginBottom: 0,
                          },
                        ]}
                      >
                        <View style={styles.rulesHeader}>
                          <View style={{ marginRight: 8 }}>
                            <GameEmblem gameId={game.id} size={24} showSparkle={false} />
                          </View>
                          <Text
                            style={[styles.rulesGameName, { color: game.accent }]}
                            numberOfLines={1}
                          >
                            {t(game.titleKey)}
                          </Text>
                          <View style={[styles.bestBadge, { backgroundColor: `${colors.warning}20` }]}>
                            <Text style={[styles.bestBadgeText, { color: '#D4AF37' }]}>
                              {t('game.bestScoreLabel', {
                                score: highScores[game.id] ?? (game.id === '2048' ? highScore : 0),
                              })}
                            </Text>
                          </View>
                        </View>
                        <Text style={[styles.rulesText, { color: colors.textSecondary }]}>
                          {t(game.descKey)}
                        </Text>
                      </View>
                    </View>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.carouselDotsRow}>
                {OFFLINE_GAMES.map((g, idx) => {
                  const isActive = idx === selectedGameIdx;
                  return (
                    <TouchableOpacity
                      key={g.id}
                      onPress={() => goToGameSlide(idx)}
                      hitSlop={{ top: 6, bottom: 6, left: 5, right: 5 }}
                      activeOpacity={0.75}
                    >
                      <View
                        style={[
                          styles.carouselDot,
                          {
                            width: isActive ? 18 : 6,
                            backgroundColor: isActive ? g.accent : colors.border,
                          },
                        ]}
                      />
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TouchableOpacity
                onPress={handlePlaySelectedGame}
                style={[styles.primaryBtn, { backgroundColor: activeGame.accent || colors.lavender }]}
                activeOpacity={0.85}
              >
                <Ionicons name="play" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                <Text style={styles.primaryBtnText}>{t(activeGame.playKey)}</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={onClose} style={styles.secondaryLink} activeOpacity={0.7}>
                <Text style={[styles.secondaryLinkText, { color: colors.textMuted }]}>
                  {t('game.maybeLater')}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {stage === 'playing' && (
            <View style={[styles.stageContainer, { maxWidth: gameAreaMaxWidth, alignSelf: 'center', width: '100%' }]}>
              <Text style={[styles.playingTitle, { color: colors.textPrimary }]}>
                {t(activeGame.titleKey)}
              </Text>

              {activeGame.id === '2048' ? (
                <>
                  {/* Score + Best + Controls Row */}
              <View style={styles.hudRow}>
                <View style={[styles.hudBox, { backgroundColor: colors.cardBackgroundSubtle }]}>
                  <Text style={[styles.hudLabel, { color: colors.textMuted }]}>
                    {t('game.scoreLabel')}
                  </Text>
                  <Text style={[styles.hudVal, { color: colors.lavender }]}>{score}</Text>
                </View>

                <View style={[styles.hudBox, { backgroundColor: colors.cardBackgroundSubtle }]}>
                  <Text style={[styles.hudLabel, { color: colors.textMuted }]}>
                    {t('game.bestLabel')}
                  </Text>
                  <Text style={[styles.hudVal, { color: '#D4AF37' }]}>{highScore}</Text>
                </View>

                <TouchableOpacity
                  onPress={handleUndo}
                  disabled={!undoSnapshot}
                  style={[
                    styles.hudActionBtn,
                    {
                      backgroundColor: colors.cardBackgroundSubtle,
                      borderColor: colors.border,
                      opacity: undoSnapshot ? 1 : 0.4,
                    },
                  ]}
                  activeOpacity={0.75}
                >
                  <Ionicons name="arrow-undo" size={15} color={colors.textPrimary} />
                  <Text style={[styles.hudActionText, { color: colors.textPrimary }]}>
                    {t('game.undoBtn')}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={startNewGame}
                  style={[
                    styles.hudActionBtn,
                    { backgroundColor: `${colors.lavender}1A`, borderColor: `${colors.lavender}45` },
                  ]}
                  activeOpacity={0.75}
                >
                  <Ionicons name="refresh" size={15} color={colors.lavender} />
                  <Text style={[styles.hudActionText, { color: colors.lavender }]}>
                    {t('game.newGameBtn')}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* 4x4 Swipeable 2048 Board */}
              <Animated.View
                onTouchStart={handleBoardTouchStart}
                onTouchEnd={handleBoardTouchEnd}
                style={[
                  styles.board,
                  {
                    backgroundColor: colors.isDark ? '#14141E' : '#DFD8CE',
                    borderColor: colors.border,
                    transform: [{ scale: boardPulse }],
                  },
                ]}
              >
                {board.map((row, rIdx) => (
                  <View key={rIdx} style={styles.boardRow}>
                    {row.map((val, cIdx) => {
                      const tilePalette = val ? getTileStyle(val, colors.isDark) : null;
                      const fontSize = val >= 1024 ? 17 : val >= 128 ? 20 : 24;
                      return (
                        <View
                          key={`${rIdx}-${cIdx}`}
                          style={[
                            styles.tile,
                            {
                              backgroundColor: tilePalette
                                ? tilePalette.bg
                                : colors.isDark
                                ? '#20202D'
                                : '#ECE7DF',
                            },
                          ]}
                        >
                          {val > 0 ? (
                            <Text
                              style={[
                                styles.tileText,
                                { color: tilePalette.text, fontSize },
                              ]}
                              numberOfLines={1}
                              adjustsFontSizeToFit
                            >
                              {val}
                            </Text>
                          ) : null}
                        </View>
                      );
                    })}
                  </View>
                ))}
              </Animated.View>

              {/* Compact Tap Arrow Controls (also supports one-handed tap) */}
              <View style={styles.controlsRow}>
                {[
                  { dir: 'left', icon: 'chevron-back' },
                  { dir: 'up', icon: 'chevron-up' },
                  { dir: 'down', icon: 'chevron-down' },
                  { dir: 'right', icon: 'chevron-forward' },
                ].map((btn) => (
                  <TouchableOpacity
                    key={btn.dir}
                    onPress={() => handleMove(btn.dir)}
                    style={[
                      styles.arrowPadBtn,
                      { backgroundColor: colors.cardBackgroundSubtle, borderColor: colors.border },
                    ]}
                    activeOpacity={0.7}
                  >
                    <Ionicons name={btn.icon} size={18} color={colors.textPrimary} />
                  </TouchableOpacity>
                ))}
              </View>
                </>
              ) : activeGame.id === 'memory' ? (
                <MemoryMatchGame
                  highScore={highScores.memory || 0}
                  isNewHighScore={isNewHighScore}
                  onScoreChange={(s) =>
                    persistGameScore('memory', 'game_memory_high_score', s)
                  }
                  onSwitchGame={handleSwitchBackToCarousel}
                />
              ) : activeGame.id === 'snake' ? (
                <SnakeRushGame
                  highScore={highScores.snake || 0}
                  isNewHighScore={isNewHighScore}
                  onScoreChange={(s) =>
                    persistGameScore('snake', 'game_snake_high_score', s)
                  }
                  onSwitchGame={handleSwitchBackToCarousel}
                />
              ) : activeGame.id === 'whack' ? (
                <SparkWhackGame
                  highScore={highScores.whack || 0}
                  isNewHighScore={isNewHighScore}
                  onScoreChange={(s) =>
                    persistGameScore('whack', 'game_whack_high_score', s)
                  }
                  onSwitchGame={handleSwitchBackToCarousel}
                />
              ) : activeGame.id === 'echo' ? (
                <ColorEchoGame
                  highScore={highScores.echo || 0}
                  isNewHighScore={isNewHighScore}
                  onScoreChange={(s) =>
                    persistGameScore('echo', 'game_echo_high_score', s)
                  }
                  onSwitchGame={handleSwitchBackToCarousel}
                />
              ) : (
                <TicTacBotGame
                  highScore={highScores.tictactoe || 0}
                  isNewHighScore={isNewHighScore}
                  onScoreChange={(s) =>
                    persistGameScore('tictactoe', 'game_ttt_high_score', s)
                  }
                  onSwitchGame={handleSwitchBackToCarousel}
                />
              )}
            </View>
          )}

          {(stage === 'won2048' || stage === 'gameover') && (
            <View style={styles.stageContainer}>
              <View
                style={[
                  styles.trophyCircle,
                  {
                    backgroundColor: stage === 'won2048' ? '#FDF0E4' : `${colors.lavender}20`,
                    borderColor: stage === 'won2048' ? '#D4AF37' : colors.lavender,
                    marginBottom: 12,
                  },
                ]}
              >
                <Ionicons
                  name={stage === 'won2048' ? 'trophy' : 'ribbon'}
                  size={36}
                  color={stage === 'won2048' ? '#D4AF37' : colors.lavender}
                />
              </View>

              <View
                style={[
                  styles.badgePill,
                  { backgroundColor: isNewHighScore ? '#FDF0E4' : `${colors.lavender}1A` },
                ]}
              >
                <Text
                  style={[
                    styles.badgePillText,
                    { color: isNewHighScore ? '#E29547' : colors.lavender },
                  ]}
                >
                  {stage === 'won2048'
                    ? t('game.reached2048Title')
                    : isNewHighScore
                    ? t('game.newHighScore')
                    : t('game.gameOverTitle')}
                </Text>
              </View>

              {stage === 'won2048' ? (
                <Text style={[styles.subtitle, { color: colors.textSecondary, marginBottom: 10 }]}>
                  {t('game.reached2048Sub')}
                </Text>
              ) : null}

              <Text style={[styles.finalScoreNum, { color: colors.textPrimary }]}>{score}</Text>
              <Text style={[styles.finalScoreLabel, { color: colors.textSecondary }]}>
                {t('game.finalScore')}
              </Text>

              <View style={styles.summaryRow}>
                <View style={[styles.summaryStat, { backgroundColor: colors.cardBackgroundSubtle }]}>
                  <Text style={[styles.summaryStatVal, { color: '#D4AF37' }]}>{bestTile}</Text>
                  <Text style={[styles.summaryStatLabel, { color: colors.textMuted }]}>
                    {t('game.bestTile')}
                  </Text>
                </View>
                <View style={[styles.summaryStat, { backgroundColor: colors.cardBackgroundSubtle }]}>
                  <Text style={[styles.summaryStatVal, { color: colors.lavender }]}>{highScore}</Text>
                  <Text style={[styles.summaryStatLabel, { color: colors.textMuted }]}>
                    {t('game.bestLabel')}
                  </Text>
                </View>
              </View>

              <View style={styles.endActionsRow}>
                <TouchableOpacity
                  onPress={onClose}
                  style={[
                    styles.secondaryBtn,
                    { borderColor: colors.border, backgroundColor: colors.cardBackgroundSubtle },
                  ]}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.secondaryBtnText, { color: colors.textPrimary }]}>
                    {t('game.backToHabits')}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={
                    stage === 'won2048' ? () => setStage('playing') : startNewGame
                  }
                  style={[styles.primaryBtnHalf, { backgroundColor: colors.lavender }]}
                  activeOpacity={0.85}
                >
                  <Ionicons
                    name={stage === 'won2048' ? 'play' : 'refresh'}
                    size={16}
                    color={colors.onAccent}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={[styles.primaryBtnText, { color: colors.onAccent }]}>
                    {stage === 'won2048' ? t('game.keepPlaying') : t('game.playAgain')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.58)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  card: {
    width: '100%',
    maxWidth: 356,
    borderRadius: 26,
    borderWidth: 1,
    padding: 18,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  },
  closeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  backGamesBtn: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    zIndex: 10,
    gap: 2,
  },
  backGamesText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  carouselHeaderRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  carouselLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  carouselNavGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  navCircleBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  carouselCounter: {
    fontSize: 11,
    fontWeight: '700',
    minWidth: 24,
    textAlign: 'center',
  },
  carouselWidthWrap: {
    width: '100%',
  },
  carouselDotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
    marginBottom: 14,
  },
  carouselDot: {
    height: 6,
    borderRadius: 3,
  },
  stageContainer: {
    alignItems: 'center',
    paddingTop: 6,
  },
  emblemWrap: {
    width: 84,
    height: 84,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    position: 'relative',
  },
  confettiDot: {
    position: 'absolute',
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  trophyCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  badgePillText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  title: {
    fontSize: 21,
    fontWeight: '900',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 16,
  },
  rulesCard: {
    width: '100%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginBottom: 18,
  },
  rulesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  rulesGameName: {
    fontSize: 13.5,
    fontWeight: '800',
    flex: 1,
  },
  bestBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  bestBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  rulesText: {
    fontSize: 12,
    lineHeight: 17,
  },
  primaryBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 16,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryLink: {
    paddingVertical: 10,
    marginTop: 4,
  },
  secondaryLinkText: {
    fontSize: 13,
    fontWeight: '600',
  },
  playingTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 10,
  },
  hudRow: {
    width: '100%',
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
    alignItems: 'stretch',
  },
  hudBox: {
    flex: 1.1,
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
  board: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 18,
    borderWidth: 1,
    padding: 8,
    gap: 8,
    marginBottom: 12,
  },
  boardRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  tile: {
    flex: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  tileText: {
    fontWeight: '900',
  },
  controlsRow: {
    width: '100%',
    flexDirection: 'row',
    gap: 8,
  },
  arrowPadBtn: {
    flex: 1,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finalScoreNum: {
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: -1,
    marginTop: 4,
  },
  finalScoreLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    marginBottom: 16,
  },
  summaryRow: {
    width: '100%',
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  summaryStat: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  summaryStatVal: {
    fontSize: 19,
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
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  primaryBtnHalf: {
    flex: 1.3,
    flexDirection: 'row',
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
