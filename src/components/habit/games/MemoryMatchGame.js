import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../context/LanguageContext';
import { GameHud, GameResultView, triggerHaptic } from './GameSharedUI';

const CARD_THEMES = [
  { icon: 'flame', color: '#EF4444' },
  { icon: 'planet', color: '#8B5CF6' },
  { icon: 'diamond', color: '#06B6D4' },
  { icon: 'musical-notes', color: '#EC4899' },
  { icon: 'rocket', color: '#F59E0B' },
  { icon: 'leaf', color: '#10B981' },
  { icon: 'heart', color: '#F43F5E' },
  { icon: 'sunny', color: '#EAB308' },
];

function createShuffledDeck() {
  const doubled = [...CARD_THEMES, ...CARD_THEMES].map((item, index) => ({
    uid: `${item.icon}-${index}`,
    icon: item.icon,
    color: item.color,
    matched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = doubled[i];
    doubled[i] = doubled[j];
    doubled[j] = tmp;
  }
  return doubled;
}

export default function MemoryMatchGame({
  highScore,
  isNewHighScore,
  onScoreChange,
  onSwitchGame,
}) {
  const { colors } = useTheme();
  const { t } = useLanguage();

  const [cards, setCards] = useState(() => createShuffledDeck());
  const [flippedIndices, setFlippedIndices] = useState([]);
  const [moves, setMoves] = useState(0);
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const lockRef = useRef(false);
  const timerRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const resetGame = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    lockRef.current = false;
    setCards(createShuffledDeck());
    setFlippedIndices([]);
    setMoves(0);
    setCombo(0);
    setScore(0);
    setCompleted(false);
  };

  const handleCardPress = (idx) => {
    if (lockRef.current || completed) return;
    if (cards[idx].matched || flippedIndices.includes(idx)) return;

    triggerHaptic('light');
    const nextFlipped = [...flippedIndices, idx];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length < 2) return;

    const nextMoves = moves + 1;
    setMoves(nextMoves);

    const [firstIdx, secondIdx] = nextFlipped;
    const first = cards[firstIdx];
    const second = cards[secondIdx];

    if (first.icon === second.icon) {
      const nextCombo = combo + 1;
      const gained = 30 + (nextCombo > 1 ? nextCombo * 12 : 0);
      const nextCards = cards.map((c, i) =>
        i === firstIdx || i === secondIdx ? { ...c, matched: true } : c
      );
      const allMatched = nextCards.every((c) => c.matched);
      const efficiencyBonus = allMatched ? Math.max(0, 180 - nextMoves * 5) : 0;
      const nextScore = score + gained + efficiencyBonus;

      setCards(nextCards);
      setFlippedIndices([]);
      setCombo(nextCombo);
      setScore(nextScore);
      onScoreChange(nextScore);
      triggerHaptic('heavy');

      if (allMatched) {
        timerRef.current = setTimeout(() => {
          if (mountedRef.current) setCompleted(true);
        }, 320);
      }
    } else {
      lockRef.current = true;
      setCombo(0);
      timerRef.current = setTimeout(() => {
        if (!mountedRef.current) return;
        setFlippedIndices([]);
        lockRef.current = false;
      }, 540);
    }
  };

  if (completed) {
    return (
      <GameResultView
        won
        title={t('game.games.memory.wonTitle')}
        subtitle={t('game.games.memory.wonSub', { moves })}
        score={score}
        highScore={highScore}
        isNewHighScore={isNewHighScore}
        extraStatLabel={t('game.games.memory.movesLabel')}
        extraStatValue={moves}
        accentColor="#EC4899"
        onPlayAgain={resetGame}
        onSwitchGame={onSwitchGame}
      />
    );
  }

  const matchedPairs = cards.filter((c) => c.matched).length / 2;

  return (
    <View style={styles.container}>
      <GameHud
        score={score}
        highScore={highScore}
        extraLabel={t('game.games.memory.movesLabel')}
        extraValue={moves}
        accentColor="#EC4899"
        onRestart={resetGame}
      />

      <View
        style={[
          styles.board,
          {
            backgroundColor: colors.isDark ? '#14141E' : '#EFE9F2',
            borderColor: colors.border,
          },
        ]}
      >
        {[0, 1, 2, 3].map((rowIdx) => (
          <View key={rowIdx} style={styles.row}>
            {[0, 1, 2, 3].map((colIdx) => {
              const idx = rowIdx * 4 + colIdx;
              const card = cards[idx];
              const isOpen = card.matched || flippedIndices.includes(idx);

              return (
                <TouchableOpacity
                  key={card.uid}
                  onPress={() => handleCardPress(idx)}
                  activeOpacity={0.8}
                  style={[
                    styles.cardTile,
                    isOpen
                      ? {
                          backgroundColor: card.matched
                            ? `${card.color}26`
                            : colors.cardBackground,
                          borderColor: card.color,
                        }
                      : {
                          backgroundColor: colors.isDark ? '#252338' : '#FFFFFF',
                          borderColor: colors.border,
                        },
                  ]}
                >
                  {isOpen ? (
                    <Ionicons name={card.icon} size={26} color={card.color} />
                  ) : (
                    <Ionicons
                      name="help"
                      size={20}
                      color={colors.isDark ? '#5C587A' : '#C5BDD4'}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>

      <Text style={[styles.footerHint, { color: colors.textSecondary }]}>
        {t('game.games.memory.pairsProgress', { done: matchedPairs, total: 8 })}
        {combo >= 2 ? `  •  🔥 ${combo}x` : ''}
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
    padding: 8,
    gap: 8,
    marginBottom: 10,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  cardTile: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerHint: {
    fontSize: 12,
    fontWeight: '700',
  },
});
