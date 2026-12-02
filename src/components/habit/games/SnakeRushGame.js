import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../context/LanguageContext';
import { GameHud, GameResultView, triggerHaptic } from './GameSharedUI';

const GRID_SIZE = 11;
const INITIAL_SNAKE = [
  { r: 5, c: 4 },
  { r: 5, c: 3 },
  { r: 5, c: 2 },
];

const OPPOSITE_DIR = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

function spawnFood(snake) {
  const occupied = new Set(snake.map((p) => `${p.r}-${p.c}`));
  const free = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (!occupied.has(`${r}-${c}`)) free.push({ r, c });
    }
  }
  if (free.length === 0) return { r: 0, c: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

export default function SnakeRushGame({
  highScore,
  isNewHighScore,
  onScoreChange,
  onSwitchGame,
}) {
  const { colors } = useTheme();
  const { t } = useLanguage();

  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState(() => spawnFood(INITIAL_SNAKE));
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState('ready'); // 'ready' | 'running' | 'gameover'

  const dirRef = useRef('right');
  const nextDirRef = useRef('right');
  const snakeRef = useRef(INITIAL_SNAKE);
  const foodRef = useRef(food);
  const scoreRef = useRef(0);
  const touchStartRef = useRef(null);

  const resetGame = useCallback(() => {
    const startFood = spawnFood(INITIAL_SNAKE);
    dirRef.current = 'right';
    nextDirRef.current = 'right';
    snakeRef.current = INITIAL_SNAKE;
    foodRef.current = startFood;
    scoreRef.current = 0;
    setSnake(INITIAL_SNAKE);
    setFood(startFood);
    setScore(0);
    setStatus('ready');
  }, []);

  const changeDirection = useCallback(
    (dir) => {
      if (status === 'gameover') return;
      if (status === 'ready') {
        if (dir !== OPPOSITE_DIR.right) {
          nextDirRef.current = dir;
        }
        setStatus('running');
        return;
      }
      if (OPPOSITE_DIR[dir] !== dirRef.current) {
        nextDirRef.current = dir;
      }
    },
    [status]
  );

  const speedMs = Math.max(125, 225 - Math.floor(score / 40) * 12);

  useEffect(() => {
    if (status !== 'running') return undefined;

    const interval = setInterval(() => {
      const currentSnake = snakeRef.current;
      const moveDir = nextDirRef.current;
      dirRef.current = moveDir;

      const head = currentSnake[0];
      const nextHead = {
        r: head.r + (moveDir === 'down' ? 1 : moveDir === 'up' ? -1 : 0),
        c: head.c + (moveDir === 'right' ? 1 : moveDir === 'left' ? -1 : 0),
      };

      const hitWall =
        nextHead.r < 0 ||
        nextHead.r >= GRID_SIZE ||
        nextHead.c < 0 ||
        nextHead.c >= GRID_SIZE;

      const ateFood =
        nextHead.r === foodRef.current.r && nextHead.c === foodRef.current.c;

      const bodyToCheck = ateFood
        ? currentSnake
        : currentSnake.slice(0, currentSnake.length - 1);
      const hitSelf = bodyToCheck.some(
        (seg) => seg.r === nextHead.r && seg.c === nextHead.c
      );

      if (hitWall || hitSelf) {
        triggerHaptic('heavy');
        setStatus('gameover');
        return;
      }

      const nextSnake = [
        nextHead,
        ...(ateFood ? currentSnake : currentSnake.slice(0, currentSnake.length - 1)),
      ];
      snakeRef.current = nextSnake;
      setSnake(nextSnake);

      if (ateFood) {
        triggerHaptic('light');
        const nextScore = scoreRef.current + 15;
        scoreRef.current = nextScore;
        setScore(nextScore);
        onScoreChange(nextScore);

        const nextFood = spawnFood(nextSnake);
        foodRef.current = nextFood;
        setFood(nextFood);
      }
    }, speedMs);

    return () => clearInterval(interval);
  }, [status, speedMs, onScoreChange]);

  const handleTouchStart = (e) => {
    const touch = e.nativeEvent;
    touchStartRef.current = { x: touch.pageX, y: touch.pageY };
  };

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current) return;
    const touch = e.nativeEvent;
    const dx = touch.pageX - touchStartRef.current.x;
    const dy = touch.pageY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) < 16 && Math.abs(dy) < 16) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      changeDirection(dx > 0 ? 'right' : 'left');
    } else {
      changeDirection(dy > 0 ? 'down' : 'up');
    }
  };

  if (status === 'gameover') {
    return (
      <GameResultView
        won={score >= 120}
        title={t('game.games.snake.overTitle')}
        score={score}
        highScore={highScore}
        isNewHighScore={isNewHighScore}
        extraStatLabel={t('game.games.snake.lengthLabel')}
        extraStatValue={snake.length}
        accentColor="#5E9C76"
        onPlayAgain={resetGame}
        onSwitchGame={onSwitchGame}
      />
    );
  }

  const snakeMap = new Map();
  snake.forEach((seg, idx) => {
    snakeMap.set(`${seg.r}-${seg.c}`, idx === 0 ? 'head' : 'body');
  });

  return (
    <View style={styles.container}>
      <GameHud
        score={score}
        highScore={highScore}
        extraLabel={t('game.games.snake.lengthLabel')}
        extraValue={snake.length}
        accentColor="#5E9C76"
        onRestart={resetGame}
      />

      <View
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        style={[
          styles.board,
          {
            backgroundColor: colors.isDark ? '#121A17' : '#EAF4EE',
            borderColor: colors.border,
          },
        ]}
      >
        {Array.from({ length: GRID_SIZE }).map((_, rIdx) => (
          <View key={rIdx} style={styles.gridRow}>
            {Array.from({ length: GRID_SIZE }).map((__, cIdx) => {
              const key = `${rIdx}-${cIdx}`;
              const part = snakeMap.get(key);
              const isFood = food.r === rIdx && food.c === cIdx;

              return (
                <View
                  key={cIdx}
                  style={[
                    styles.cell,
                    part === 'head' && styles.snakeHead,
                    part === 'body' && styles.snakeBody,
                    !part && {
                      backgroundColor: colors.isDark
                        ? 'rgba(255,255,255,0.03)'
                        : 'rgba(94,156,118,0.08)',
                    },
                  ]}
                >
                  {isFood ? <View style={styles.appleDot} /> : null}
                </View>
              );
            })}
          </View>
        ))}

        {status === 'ready' && (
          <TouchableOpacity
            onPress={() => setStatus('running')}
            activeOpacity={0.9}
            style={styles.readyOverlay}
          >
            <View style={styles.readyPill}>
              <Ionicons name="play" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.readyText}>{t('game.games.snake.tapToStart')}</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.controlsRow}>
        {[
          { dir: 'left', icon: 'chevron-back' },
          { dir: 'up', icon: 'chevron-up' },
          { dir: 'down', icon: 'chevron-down' },
          { dir: 'right', icon: 'chevron-forward' },
        ].map((btn) => (
          <TouchableOpacity
            key={btn.dir}
            onPress={() => changeDirection(btn.dir)}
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
    padding: 6,
    gap: 2,
    marginBottom: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  gridRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 2,
  },
  cell: {
    flex: 1,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  snakeHead: {
    backgroundColor: '#10B981',
    borderRadius: 6,
  },
  snakeBody: {
    backgroundColor: '#5E9C76',
    borderRadius: 5,
  },
  appleDot: {
    width: '66%',
    height: '66%',
    borderRadius: 999,
    backgroundColor: '#F59E0B',
  },
  readyOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 20, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  readyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#059669',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    elevation: 4,
  },
  readyText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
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
});
