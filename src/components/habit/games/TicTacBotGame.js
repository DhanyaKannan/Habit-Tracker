import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../context/LanguageContext';
import { GameHud, GameResultView, triggerHaptic } from './GameSharedUI';

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board) {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: 'draw', line: [] };
  }
  return null;
}

function minimax(board, isMaximizing) {
  const result = checkWinner(board);
  if (result?.winner === 'O') return 10;
  if (result?.winner === 'X') return -10;
  if (result?.winner === 'draw') return 0;

  let best = isMaximizing ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      board[i] = isMaximizing ? 'O' : 'X';
      const val = minimax(board, !isMaximizing);
      board[i] = null;
      best = isMaximizing ? Math.max(best, val) : Math.min(best, val);
    }
  }
  return best;
}

function pickBotMove(board, mode) {
  const empty = [];
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) empty.push(i);
  }
  if (empty.length === 0) return -1;

  // Casual bot mixes smart blocking with occasional playful randomness
  if (mode === 'casual' && Math.random() < 0.42) {
    return empty[Math.floor(Math.random() * empty.length)];
  }

  let bestScore = -Infinity;
  let bestMoves = [];
  for (const idx of empty) {
    const next = [...board];
    next[idx] = 'O';
    const val = minimax(next, false);
    if (val > bestScore) {
      bestScore = val;
      bestMoves = [idx];
    } else if (val === bestScore) {
      bestMoves.push(idx);
    }
  }
  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

export default function TicTacBotGame({
  highScore,
  isNewHighScore,
  onScoreChange,
  onSwitchGame,
}) {
  const { colors } = useTheme();
  const { t } = useLanguage();

  const [board, setBoard] = useState(Array(9).fill(null));
  const [difficulty, setDifficulty] = useState('casual'); // 'casual' | 'master'
  const [turn, setTurn] = useState('X');
  const [roundResult, setRoundResult] = useState(null); // { winner, line }
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);

  const botTimerRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (botTimerRef.current) clearTimeout(botTimerRef.current);
    };
  }, []);

  const applyOutcome = (res, currentScore, currentStreak) => {
    setRoundResult(res);
    if (res.winner === 'X') {
      const nextStreak = currentStreak + 1;
      const gained = (difficulty === 'master' ? 150 : 100) + (nextStreak - 1) * 25;
      const nextScore = currentScore + gained;
      setStreak(nextStreak);
      setScore(nextScore);
      onScoreChange(nextScore);
      triggerHaptic('heavy');
    } else if (res.winner === 'draw') {
      const nextScore = currentScore + (difficulty === 'master' ? 40 : 20);
      setScore(nextScore);
      onScoreChange(nextScore);
    } else {
      setStreak(0);
      triggerHaptic('heavy');
    }
  };

  const resetSession = () => {
    if (botTimerRef.current) clearTimeout(botTimerRef.current);
    setBoard(Array(9).fill(null));
    setTurn('X');
    setRoundResult(null);
    setScore(0);
    setStreak(0);
    setSessionDone(false);
  };

  const nextRound = () => {
    if (botTimerRef.current) clearTimeout(botTimerRef.current);
    setBoard(Array(9).fill(null));
    setTurn('X');
    setRoundResult(null);
  };

  const handleCellPress = (idx) => {
    if (roundResult || turn !== 'X' || board[idx] !== null) return;

    triggerHaptic('light');
    const nextBoard = [...board];
    nextBoard[idx] = 'X';
    setBoard(nextBoard);

    const immediate = checkWinner(nextBoard);
    if (immediate) {
      applyOutcome(immediate, score, streak);
      return;
    }

    setTurn('O');
    botTimerRef.current = setTimeout(() => {
      if (!mountedRef.current) return;
      const botIdx = pickBotMove(nextBoard, difficulty);
      if (botIdx === -1) return;

      const afterBot = [...nextBoard];
      afterBot[botIdx] = 'O';
      setBoard(afterBot);
      triggerHaptic('light');

      const botRes = checkWinner(afterBot);
      if (botRes) {
        applyOutcome(botRes, score, streak);
      } else {
        setTurn('X');
      }
    }, 310);
  };

  if (sessionDone) {
    return (
      <GameResultView
        won={score >= 100}
        title={t('game.games.tictactoe.sessionEnd')}
        score={score}
        highScore={highScore}
        isNewHighScore={isNewHighScore}
        extraStatLabel={t('game.games.tictactoe.streakLabel')}
        extraStatValue={streak}
        accentColor="#38A3A5"
        onPlayAgain={resetSession}
        onSwitchGame={onSwitchGame}
      />
    );
  }

  return (
    <View style={styles.container}>
      <GameHud
        score={score}
        highScore={highScore}
        extraLabel={t('game.games.tictactoe.streakLabel')}
        extraValue={`${streak}x`}
        accentColor="#38A3A5"
        onRestart={resetSession}
      />

      {/* Difficulty Pills */}
      <View style={[styles.modeRow, { backgroundColor: colors.cardBackgroundSubtle }]}>
        {['casual', 'master'].map((mode) => {
          const active = difficulty === mode;
          return (
            <TouchableOpacity
              key={mode}
              onPress={() => {
                setDifficulty(mode);
                nextRound();
              }}
              style={[
                styles.modeBtn,
                active && { backgroundColor: '#38A3A5' },
              ]}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.modeBtnText,
                  { color: active ? '#FFFFFF' : colors.textSecondary },
                ]}
              >
                {t(`game.games.tictactoe.${mode}`)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* 3x3 Board */}
      <View
        style={[
          styles.board,
          {
            backgroundColor: colors.isDark ? '#121E21' : '#E8F6F6',
            borderColor: colors.border,
          },
        ]}
      >
        {[0, 1, 2].map((rowIdx) => (
          <View key={rowIdx} style={styles.row}>
            {[0, 1, 2].map((colIdx) => {
              const idx = rowIdx * 3 + colIdx;
              const val = board[idx];
              const isWinCell = roundResult?.line?.includes(idx);

              return (
                <TouchableOpacity
                  key={idx}
                  onPress={() => handleCellPress(idx)}
                  activeOpacity={0.75}
                  style={[
                    styles.cell,
                    {
                      backgroundColor: isWinCell
                        ? '#38A3A528'
                        : colors.cardBackground,
                      borderColor: isWinCell ? '#38A3A5' : colors.border,
                    },
                  ]}
                >
                  {val === 'X' ? (
                    <Text style={[styles.markText, { color: colors.lavender }]}>X</Text>
                  ) : val === 'O' ? (
                    <Text style={[styles.markText, { color: '#E27D5F' }]}>O</Text>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>

      {roundResult ? (
        <View style={styles.roundBar}>
          <Text style={[styles.roundOutcome, { color: colors.textPrimary }]}>
            {roundResult.winner === 'X'
              ? t('game.games.tictactoe.youWin')
              : roundResult.winner === 'draw'
              ? t('game.games.tictactoe.draw')
              : t('game.games.tictactoe.botWins')}
          </Text>
          <View style={styles.roundBtns}>
            <TouchableOpacity
              onPress={() => setSessionDone(true)}
              style={[
                styles.smallBtn,
                { borderColor: colors.border, backgroundColor: colors.cardBackgroundSubtle },
              ]}
            >
              <Text style={[styles.smallBtnText, { color: colors.textPrimary }]}>
                {t('game.backToHabits')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={nextRound}
              style={[styles.smallBtn, { backgroundColor: '#38A3A5', borderColor: '#38A3A5' }]}
            >
              <Ionicons name="play" size={13} color="#FFFFFF" style={{ marginRight: 4 }} />
              <Text style={[styles.smallBtnText, { color: '#FFFFFF' }]}>
                {t('game.games.tictactoe.nextRound')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <Text style={[styles.turnHint, { color: colors.textSecondary }]}>
          {turn === 'X'
            ? t('game.games.tictactoe.yourTurn')
            : t('game.games.tictactoe.botTurn')}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
  },
  modeRow: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 3,
    gap: 4,
    marginBottom: 10,
    width: '100%',
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 9,
    alignItems: 'center',
  },
  modeBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  board: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 18,
    borderWidth: 1,
    padding: 10,
    gap: 10,
    marginBottom: 10,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    gap: 10,
  },
  cell: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markText: {
    fontSize: 40,
    fontWeight: '900',
  },
  roundBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  roundOutcome: {
    fontSize: 14,
    fontWeight: '800',
    flex: 1,
  },
  roundBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  smallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  smallBtnText: {
    fontSize: 12,
    fontWeight: '800',
  },
  turnHint: {
    fontSize: 12.5,
    fontWeight: '700',
  },
});
