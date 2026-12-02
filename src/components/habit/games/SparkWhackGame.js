import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../context/LanguageContext';
import { GameHud, GameResultView, triggerHaptic } from './GameSharedUI';

const PAD_COUNT = 9;
const ROUND_SECONDS = 30;

function pickNextSlot(prevSlot) {
  let slot = Math.floor(Math.random() * PAD_COUNT);
  if (slot === prevSlot) {
    slot = (slot + 1 + Math.floor(Math.random() * (PAD_COUNT - 1))) % PAD_COUNT;
  }
  const roll = Math.random();
  const kind = roll < 0.16 ? 'bomb' : roll < 0.36 ? 'star' : 'spark';
  return { slot, kind };
}

export default function SparkWhackGame({
  highScore,
  isNewHighScore,
  onScoreChange,
  onSwitchGame,
}) {
  const { colors } = useTheme();
  const { t } = useLanguage();

  const [status, setStatus] = useState('ready'); // 'ready' | 'running' | 'done'
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0);
  const [combo, setCombo] = useState(0);
  const [activeTarget, setActiveTarget] = useState(null); // { slot, kind, id }

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const lastSlotRef = useRef(-1);
  const targetSeqRef = useRef(0);

  const resetGame = useCallback(() => {
    scoreRef.current = 0;
    comboRef.current = 0;
    lastSlotRef.current = -1;
    setScore(0);
    setHits(0);
    setCombo(0);
    setTimeLeft(ROUND_SECONDS);
    setActiveTarget(null);
    setStatus('ready');
  }, []);

  const startRound = () => {
    scoreRef.current = 0;
    comboRef.current = 0;
    setScore(0);
    setHits(0);
    setCombo(0);
    setTimeLeft(ROUND_SECONDS);
    const first = pickNextSlot(-1);
    lastSlotRef.current = first.slot;
    targetSeqRef.current += 1;
    setActiveTarget({ ...first, id: targetSeqRef.current });
    setStatus('running');
  };

  useEffect(() => {
    if (status !== 'running') return undefined;

    const countdown = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setActiveTarget(null);
          setStatus('done');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdown);
  }, [status]);

  const isFinalRush = timeLeft <= 10;

  useEffect(() => {
    if (status !== 'running') return undefined;

    const spawnMs = isFinalRush ? 640 : 780;
    const spawner = setInterval(() => {
      const next = pickNextSlot(lastSlotRef.current);
      lastSlotRef.current = next.slot;
      targetSeqRef.current += 1;
      setActiveTarget({ ...next, id: targetSeqRef.current });
    }, spawnMs);

    return () => clearInterval(spawner);
  }, [status, isFinalRush]);

  const handlePadPress = (idx) => {
    if (status === 'ready') {
      startRound();
      return;
    }
    if (status !== 'running' || !activeTarget || activeTarget.slot !== idx) {
      return;
    }

    const kind = activeTarget.kind;
    setActiveTarget(null);

    if (kind === 'bomb') {
      triggerHaptic('heavy');
      comboRef.current = 0;
      setCombo(0);
      const nextScore = Math.max(0, scoreRef.current - 15);
      scoreRef.current = nextScore;
      setScore(nextScore);
      return;
    }

    triggerHaptic('light');
    const nextCombo = comboRef.current + 1;
    comboRef.current = nextCombo;
    setCombo(nextCombo);
    setHits((h) => h + 1);

    const basePts = kind === 'star' ? 30 : 12;
    const bonus = nextCombo >= 3 ? Math.min(18, nextCombo * 2) : 0;
    const nextScore = scoreRef.current + basePts + bonus;
    scoreRef.current = nextScore;
    setScore(nextScore);
    onScoreChange(nextScore);

    // Immediately pop the next target so fast reflexes feel super snappy
    const next = pickNextSlot(idx);
    lastSlotRef.current = next.slot;
    targetSeqRef.current += 1;
    setActiveTarget({ ...next, id: targetSeqRef.current });
  };

  if (status === 'done') {
    return (
      <GameResultView
        won={score >= 150}
        title={t('game.games.whack.overTitle')}
        score={score}
        highScore={highScore}
        isNewHighScore={isNewHighScore}
        extraStatLabel={t('game.games.whack.hitsLabel')}
        extraStatValue={hits}
        accentColor="#F59E0B"
        onPlayAgain={startRound}
        onSwitchGame={onSwitchGame}
      />
    );
  }

  const getTargetVisual = (kind) => {
    if (kind === 'star') {
      return { bg: '#FEF3C7', border: '#F59E0B', icon: 'star', iconColor: '#D97706' };
    }
    if (kind === 'bomb') {
      return { bg: '#FEE2E2', border: '#EF4444', icon: 'skull', iconColor: '#DC2626' };
    }
    return { bg: '#EDE9FE', border: '#8B5CF6', icon: 'flash', iconColor: '#7C3AED' };
  };

  return (
    <View style={styles.container}>
      <GameHud
        score={score}
        highScore={highScore}
        extraLabel={t('game.games.whack.timeLabel')}
        extraValue={`${timeLeft}s`}
        accentColor="#F59E0B"
        onRestart={resetGame}
      />

      <View
        style={[
          styles.board,
          {
            backgroundColor: colors.isDark ? '#1A1724' : '#FAF3E7',
            borderColor: colors.border,
          },
        ]}
      >
        {[0, 1, 2].map((rowIdx) => (
          <View key={rowIdx} style={styles.row}>
            {[0, 1, 2].map((colIdx) => {
              const idx = rowIdx * 3 + colIdx;
              const isHere = activeTarget?.slot === idx;
              const visual = isHere ? getTargetVisual(activeTarget.kind) : null;

              return (
                <TouchableOpacity
                  key={idx}
                  onPress={() => handlePadPress(idx)}
                  activeOpacity={0.75}
                  style={[
                    styles.pad,
                    isHere
                      ? {
                          backgroundColor: visual.bg,
                          borderColor: visual.border,
                        }
                      : {
                          backgroundColor: colors.isDark ? '#252236' : '#FFFFFF',
                          borderColor: colors.border,
                        },
                  ]}
                >
                  {isHere ? (
                    <Ionicons name={visual.icon} size={32} color={visual.iconColor} />
                  ) : (
                    <View
                      style={[
                        styles.holeDot,
                        { backgroundColor: colors.isDark ? '#34304B' : '#EAE1D2' },
                      ]}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}

        {status === 'ready' && (
          <TouchableOpacity
            onPress={startRound}
            activeOpacity={0.9}
            style={styles.readyOverlay}
          >
            <View style={styles.readyPill}>
              <Ionicons name="flash" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.readyText}>{t('game.games.whack.tapToStart')}</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      <Text style={[styles.hintText, { color: colors.textSecondary }]}>
        {combo >= 2
          ? `🔥 ${combo}x Combo  •  ${t('game.games.whack.legend')}`
          : t('game.games.whack.legend')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
  },
  board: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 18,
    borderWidth: 1,
    padding: 10,
    gap: 10,
    marginBottom: 10,
    position: 'relative',
    overflow: 'hidden',
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    gap: 10,
  },
  pad: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  holeDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  readyOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(20, 16, 28, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  readyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D97706',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 999,
    elevation: 4,
  },
  readyText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  hintText: {
    fontSize: 11.5,
    fontWeight: '700',
    textAlign: 'center',
  },
});
