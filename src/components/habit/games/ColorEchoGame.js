import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../context/LanguageContext';
import { GameHud, GameResultView, triggerHaptic } from './GameSharedUI';

const PADS = [
  { id: 0, base: '#10B981', lit: '#6EE7B7', icon: 'leaf' },
  { id: 1, base: '#F59E0B', lit: '#FDE68A', icon: 'sunny' },
  { id: 2, base: '#8B5CF6', lit: '#DDD6FE', icon: 'sparkles' },
  { id: 3, base: '#EF4444', lit: '#FCA5A5', icon: 'flame' },
];

export default function ColorEchoGame({
  highScore,
  isNewHighScore,
  onScoreChange,
  onSwitchGame,
}) {
  const { colors } = useTheme();
  const { t } = useLanguage();

  const [status, setStatus] = useState('ready'); // 'ready' | 'showing' | 'input' | 'gameover'
  const [sequence, setSequence] = useState([]);
  const [userIndex, setUserIndex] = useState(0);
  const [litPad, setLitPad] = useState(null);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);

  const timersRef = useRef([]);
  const mountedRef = useRef(true);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearAllTimers();
    };
  }, [clearAllTimers]);

  const scheduleTimeout = (fn, ms) => {
    const id = setTimeout(() => {
      if (mountedRef.current) fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  };

  const playSequence = useCallback(
    (seq) => {
      clearAllTimers();
      setStatus('showing');
      setLitPad(null);
      setUserIndex(0);

      const stepMs = Math.max(380, 620 - seq.length * 18);
      const litMs = Math.round(stepMs * 0.62);

      seq.forEach((padId, idx) => {
        const startAt = 320 + idx * stepMs;
        scheduleTimeout(() => {
          setLitPad(padId);
          triggerHaptic('light');
        }, startAt);
        scheduleTimeout(() => {
          setLitPad(null);
        }, startAt + litMs);
      });

      const finishAt = 340 + seq.length * stepMs;
      scheduleTimeout(() => {
        setLitPad(null);
        setStatus('input');
      }, finishAt);
    },
    [clearAllTimers]
  );

  const startNewGame = () => {
    clearAllTimers();
    const firstSeq = [Math.floor(Math.random() * 4)];
    setSequence(firstSeq);
    setScore(0);
    setRound(1);
    setUserIndex(0);
    playSequence(firstSeq);
  };

  const handlePadTap = (padId) => {
    if (status === 'ready') {
      startNewGame();
      return;
    }
    if (status !== 'input') return;

    triggerHaptic('light');
    setLitPad(padId);
    scheduleTimeout(() => setLitPad(null), 170);

    const expected = sequence[userIndex];
    if (padId !== expected) {
      triggerHaptic('heavy');
      clearAllTimers();
      setStatus('gameover');
      return;
    }

    const nextIdx = userIndex + 1;
    if (nextIdx < sequence.length) {
      setUserIndex(nextIdx);
      return;
    }

    // Completed round
    const nextScore = score + round * 20;
    setScore(nextScore);
    onScoreChange(nextScore);
    triggerHaptic('heavy');

    const nextSeq = [...sequence, Math.floor(Math.random() * 4)];
    setSequence(nextSeq);
    setRound((r) => r + 1);
    scheduleTimeout(() => playSequence(nextSeq), 480);
  };

  if (status === 'gameover') {
    return (
      <GameResultView
        won={round >= 6}
        title={t('game.games.echo.overTitle')}
        score={score}
        highScore={highScore}
        isNewHighScore={isNewHighScore}
        extraStatLabel={t('game.games.echo.roundLabel')}
        extraStatValue={round}
        accentColor="#7E69AB"
        onPlayAgain={startNewGame}
        onSwitchGame={onSwitchGame}
      />
    );
  }

  return (
    <View style={styles.container}>
      <GameHud
        score={score}
        highScore={highScore}
        extraLabel={t('game.games.echo.roundLabel')}
        extraValue={round}
        accentColor="#7E69AB"
        onRestart={startNewGame}
      />

      <View
        style={[
          styles.board,
          {
            backgroundColor: colors.isDark ? '#141320' : '#EFEAF7',
            borderColor: colors.border,
          },
        ]}
      >
        {[0, 1].map((rowIdx) => (
          <View key={rowIdx} style={styles.row}>
            {[0, 1].map((colIdx) => {
              const pad = PADS[rowIdx * 2 + colIdx];
              const isLit = litPad === pad.id;

              return (
                <TouchableOpacity
                  key={pad.id}
                  onPress={() => handlePadTap(pad.id)}
                  activeOpacity={0.8}
                  style={[
                    styles.pad,
                    {
                      backgroundColor: isLit ? pad.lit : pad.base,
                      borderColor: isLit ? '#FFFFFF' : 'rgba(255,255,255,0.22)',
                      transform: [{ scale: isLit ? 0.96 : 1 }],
                    },
                  ]}
                >
                  <Ionicons
                    name={pad.icon}
                    size={36}
                    color={isLit ? '#1E1B2E' : '#FFFFFF'}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        ))}

        {status === 'ready' && (
          <TouchableOpacity
            onPress={startNewGame}
            activeOpacity={0.9}
            style={styles.readyOverlay}
          >
            <View style={styles.readyPill}>
              <Ionicons name="play" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.readyText}>{t('game.games.echo.tapToStart')}</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      <Text
        style={[
          styles.statusText,
          {
            color: status === 'input' ? '#10B981' : colors.lavender,
          },
        ]}
      >
        {status === 'showing'
          ? t('game.games.echo.watchStatus')
          : status === 'input'
          ? t('game.games.echo.yourTurnStatus', {
              step: userIndex + 1,
              total: sequence.length,
            })
          : t('game.games.echo.readyHint')}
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
    borderRadius: 20,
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
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readyOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18, 16, 30, 0.38)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  readyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7C3AED',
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
  statusText: {
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
});
