import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Game2048Logo from '../Game2048Logo';

export const OFFLINE_GAMES = [
  {
    id: '2048',
    scoreKey: 'game_2048_high_score',
    accent: '#D4AF37',
    gradient: ['#2B2640', '#1D1B2E'],
    bannerDark: ['#243B35', '#292842'],
    bannerLight: ['#ECF8F1', '#F2EEFB'],
    borderLight: '#A9D6BC',
    borderDark: '#4F8F70',
    icon: 'grid',
    titleKey: 'game.gameTitle',
    descKey: 'game.rulesHint',
    playKey: 'game.startGameBtn',
  },
  {
    id: 'memory',
    scoreKey: 'game_memory_high_score',
    accent: '#EC4899',
    gradient: ['#EC4899', '#9D174D'],
    bannerDark: ['#3B2235', '#29233C'],
    bannerLight: ['#FDF2F8', '#F5EEFA'],
    borderLight: '#F3B4D4',
    borderDark: '#9D4674',
    icon: 'albums',
    titleKey: 'game.games.memory.title',
    descKey: 'game.games.memory.desc',
    playKey: 'game.games.memory.play',
  },
  {
    id: 'snake',
    scoreKey: 'game_snake_high_score',
    accent: '#5E9C76',
    gradient: ['#34D399', '#059669'],
    bannerDark: ['#1E372D', '#22313F'],
    bannerLight: ['#ECFDF5', '#EFF6FF'],
    borderLight: '#9ADBB9',
    borderDark: '#3D8262',
    icon: 'analytics',
    titleKey: 'game.games.snake.title',
    descKey: 'game.games.snake.desc',
    playKey: 'game.games.snake.play',
  },
  {
    id: 'whack',
    scoreKey: 'game_whack_high_score',
    accent: '#F59E0B',
    gradient: ['#F59E0B', '#D97706'],
    bannerDark: ['#3D2D1B', '#2B2438'],
    bannerLight: ['#FFFBEB', '#FEF3C7'],
    borderLight: '#F3CF8A',
    borderDark: '#A17126',
    icon: 'flash',
    titleKey: 'game.games.whack.title',
    descKey: 'game.games.whack.desc',
    playKey: 'game.games.whack.play',
  },
  {
    id: 'echo',
    scoreKey: 'game_echo_high_score',
    accent: '#7E69AB',
    gradient: ['#8B5CF6', '#5B21B6'],
    bannerDark: ['#2C2446', '#1F2A3E'],
    bannerLight: ['#F3EFFE', '#EEF2FF'],
    borderLight: '#C6B7F2',
    borderDark: '#6952A8',
    icon: 'color-palette',
    titleKey: 'game.games.echo.title',
    descKey: 'game.games.echo.desc',
    playKey: 'game.games.echo.play',
  },
  {
    id: 'tictactoe',
    scoreKey: 'game_ttt_high_score',
    accent: '#38A3A5',
    gradient: ['#2DD4BF', '#0F766E'],
    bannerDark: ['#1E373B', '#25263D'],
    bannerLight: ['#F0FDFA', '#EFF6FF'],
    borderLight: '#9BDAD5',
    borderDark: '#357E80',
    icon: 'apps',
    titleKey: 'game.games.tictactoe.title',
    descKey: 'game.games.tictactoe.desc',
    playKey: 'game.games.tictactoe.play',
  },
];

function MemoryLogoArtwork({ size, radius }) {
  const pad = Math.max(3, Math.round(size * 0.09));
  const gap = Math.max(2, Math.round(size * 0.06));
  const tileRadius = Math.max(3, Math.round(size * 0.12));
  const iconSize = Math.max(7, Math.round(size * 0.24));
  const qSize = Math.max(7, Math.round(size * 0.22));

  return (
    <LinearGradient
      colors={['#3A1C37', '#21152C']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.frame,
        {
          width: size,
          height: size,
          borderRadius: radius,
          padding: pad,
          gap,
          borderColor: '#F472B6',
          shadowColor: '#EC4899',
        },
      ]}
    >
      <View style={[styles.row, { gap }]}>
        <View style={[styles.tile, { backgroundColor: '#FCE7F3', borderRadius: tileRadius }]}>
          <Ionicons name="heart" size={iconSize} color="#DB2777" />
        </View>
        <View style={[styles.tile, { backgroundColor: '#5B21B6', borderRadius: tileRadius }]}>
          <Text style={[styles.miniChar, { fontSize: qSize, color: '#DDD6FE' }]}>?</Text>
        </View>
      </View>
      <View style={[styles.row, { gap }]}>
        <View style={[styles.tile, { backgroundColor: '#5B21B6', borderRadius: tileRadius }]}>
          <Text style={[styles.miniChar, { fontSize: qSize, color: '#DDD6FE' }]}>?</Text>
        </View>
        <View style={[styles.tile, { backgroundColor: '#FDF2F8', borderRadius: tileRadius }]}>
          <Ionicons name="heart" size={iconSize} color="#EC4899" />
        </View>
      </View>
    </LinearGradient>
  );
}

function SnakeLogoArtwork({ size, radius }) {
  const pad = Math.max(3, Math.round(size * 0.09));
  const gap = Math.max(1.5, Math.round(size * 0.045));
  const cellR = Math.max(2, Math.round(size * 0.08));
  const appleSize = Math.max(5, Math.round(size * 0.18));
  const eyeSize = Math.max(1.5, Math.round(size * 0.045));

  // 3x3 grid: snake moves from (2,0) -> (1,0) -> (1,1) -> (0,1 head), apple at (0,2)
  return (
    <LinearGradient
      colors={['#132D24', '#0B1B16']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.frame,
        {
          width: size,
          height: size,
          borderRadius: radius,
          padding: pad,
          gap,
          borderColor: '#34D399',
          shadowColor: '#10B981',
        },
      ]}
    >
      <View style={[styles.row, { gap }]}>
        <View style={[styles.tile, { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: cellR }]} />
        <View style={[styles.tile, { backgroundColor: '#34D399', borderRadius: cellR }]}>
          <View style={{ flexDirection: 'row', gap: Math.max(1, eyeSize * 0.6) }}>
            <View style={{ width: eyeSize, height: eyeSize, borderRadius: eyeSize, backgroundColor: '#064E3B' }} />
            <View style={{ width: eyeSize, height: eyeSize, borderRadius: eyeSize, backgroundColor: '#064E3B' }} />
          </View>
        </View>
        <View style={[styles.tile, { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: cellR }]}>
          <View
            style={{
              width: appleSize,
              height: appleSize,
              borderRadius: appleSize / 2,
              backgroundColor: '#F59E0B',
            }}
          />
        </View>
      </View>

      <View style={[styles.row, { gap }]}>
        <View style={[styles.tile, { backgroundColor: '#10B981', borderRadius: cellR }]} />
        <View style={[styles.tile, { backgroundColor: '#10B981', borderRadius: cellR }]} />
        <View style={[styles.tile, { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: cellR }]} />
      </View>

      <View style={[styles.row, { gap }]}>
        <View style={[styles.tile, { backgroundColor: '#059669', borderRadius: cellR }]} />
        <View style={[styles.tile, { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: cellR }]} />
        <View style={[styles.tile, { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: cellR }]} />
      </View>
    </LinearGradient>
  );
}

function WhackLogoArtwork({ size, radius }) {
  const pad = Math.max(3, Math.round(size * 0.09));
  const gap = Math.max(2, Math.round(size * 0.06));
  const tileRadius = Math.max(4, Math.round(size * 0.14));
  const iconSize = Math.max(8, Math.round(size * 0.25));
  const dotSize = Math.max(4, Math.round(size * 0.12));

  return (
    <LinearGradient
      colors={['#2E2012', '#1C1410']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.frame,
        {
          width: size,
          height: size,
          borderRadius: radius,
          padding: pad,
          gap,
          borderColor: '#FBBF24',
          shadowColor: '#F59E0B',
        },
      ]}
    >
      <View style={[styles.row, { gap }]}>
        <View style={[styles.tile, { backgroundColor: '#8B5CF6', borderRadius: tileRadius }]}>
          <Ionicons name="flash" size={iconSize} color="#FDE68A" />
        </View>
        <View style={[styles.tile, { backgroundColor: '#3A2C22', borderRadius: tileRadius }]}>
          <View style={{ width: dotSize, height: dotSize, borderRadius: dotSize, backgroundColor: '#6B5240' }} />
        </View>
      </View>
      <View style={[styles.row, { gap }]}>
        <View style={[styles.tile, { backgroundColor: '#3A2C22', borderRadius: tileRadius }]}>
          <View style={{ width: dotSize, height: dotSize, borderRadius: dotSize, backgroundColor: '#6B5240' }} />
        </View>
        <View style={[styles.tile, { backgroundColor: '#F59E0B', borderRadius: tileRadius }]}>
          <Ionicons name="star" size={iconSize} color="#FFFFFF" />
        </View>
      </View>
    </LinearGradient>
  );
}

function EchoLogoArtwork({ size, radius }) {
  const pad = Math.max(3, Math.round(size * 0.09));
  const gap = Math.max(2, Math.round(size * 0.06));
  const tileRadius = Math.max(4, Math.round(size * 0.14));
  const centerSize = Math.max(8, Math.round(size * 0.24));

  return (
    <View style={{ position: 'relative', width: size, height: size }}>
      <LinearGradient
        colors={['#1E1933', '#131022']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.frame,
          {
            width: size,
            height: size,
            borderRadius: radius,
            padding: pad,
            gap,
            borderColor: '#A78BFA',
            shadowColor: '#8B5CF6',
          },
        ]}
      >
        <View style={[styles.row, { gap }]}>
          <View style={[styles.tile, { backgroundColor: '#10B981', borderRadius: tileRadius }]} />
          <View style={[styles.tile, { backgroundColor: '#F59E0B', borderRadius: tileRadius }]} />
        </View>
        <View style={[styles.row, { gap }]}>
          <View style={[styles.tile, { backgroundColor: '#8B5CF6', borderRadius: tileRadius }]} />
          <View style={[styles.tile, { backgroundColor: '#EF4444', borderRadius: tileRadius }]} />
        </View>
      </LinearGradient>
      <View
        pointerEvents="none"
        style={[
          styles.echoCenter,
          {
            width: centerSize,
            height: centerSize,
            borderRadius: centerSize / 2,
            top: (size - centerSize) / 2,
            left: (size - centerSize) / 2,
          },
        ]}
      />
    </View>
  );
}

function TicTacLogoArtwork({ size, radius }) {
  const pad = Math.max(3, Math.round(size * 0.09));
  const gap = Math.max(1.5, Math.round(size * 0.045));
  const cellR = Math.max(2, Math.round(size * 0.07));
  const charSize = Math.max(6, Math.round(size * 0.18));

  const grid = [
    ['X', 'O', ''],
    ['O', 'X', ''],
    ['', '', 'X'],
  ];

  return (
    <LinearGradient
      colors={['#13292D', '#0D1B1E']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.frame,
        {
          width: size,
          height: size,
          borderRadius: radius,
          padding: pad,
          gap,
          borderColor: '#2DD4BF',
          shadowColor: '#14B8A6',
        },
      ]}
    >
      {grid.map((row, rIdx) => (
        <View key={rIdx} style={[styles.row, { gap }]}>
          {row.map((cell, cIdx) => {
            const isWinDiag = rIdx === cIdx;
            return (
              <View
                key={cIdx}
                style={[
                  styles.tile,
                  {
                    borderRadius: cellR,
                    backgroundColor: isWinDiag
                      ? 'rgba(45, 212, 191, 0.28)'
                      : 'rgba(255, 255, 255, 0.07)',
                  },
                ]}
              >
                {cell ? (
                  <Text
                    style={[
                      styles.miniChar,
                      {
                        fontSize: charSize,
                        color: cell === 'X' ? '#5EEAD4' : '#FDA4AF',
                      },
                    ]}
                  >
                    {cell}
                  </Text>
                ) : null}
              </View>
            );
          })}
        </View>
      ))}
    </LinearGradient>
  );
}

export function GameEmblem({ gameId, size = 46, showSparkle = true }) {
  if (gameId === '2048') {
    return <Game2048Logo size={size} showSparkle={showSparkle} />;
  }

  const radius = Math.round(size * 0.28);
  const badgeSize = Math.max(13, Math.round(size * 0.3));

  const badgeIconMap = {
    memory: { icon: 'sparkles', bg: '#F472B6', color: '#FFFFFF' },
    snake: { icon: 'sparkles', bg: '#34D399', color: '#064E3B' },
    whack: { icon: 'flash', bg: '#FBBF24', color: '#451A03' },
    echo: { icon: 'musical-note', bg: '#A78BFA', color: '#FFFFFF' },
    tictactoe: { icon: 'trophy', bg: '#2DD4BF', color: '#042F2E' },
  };
  const badge = badgeIconMap[gameId] || { icon: 'sparkles', bg: '#FFD166', color: '#1E1B2E' };

  return (
    <View style={[styles.outerWrap, { width: size, height: size }]}>
      {gameId === 'memory' ? (
        <MemoryLogoArtwork size={size} radius={radius} />
      ) : gameId === 'snake' ? (
        <SnakeLogoArtwork size={size} radius={radius} />
      ) : gameId === 'whack' ? (
        <WhackLogoArtwork size={size} radius={radius} />
      ) : gameId === 'echo' ? (
        <EchoLogoArtwork size={size} radius={radius} />
      ) : (
        <TicTacLogoArtwork size={size} radius={radius} />
      )}

      {showSparkle ? (
        <View
          style={[
            styles.sparkleBadge,
            {
              width: badgeSize,
              height: badgeSize,
              borderRadius: badgeSize / 2,
              backgroundColor: badge.bg,
              top: -Math.round(badgeSize * 0.2),
              right: -Math.round(badgeSize * 0.2),
            },
          ]}
        >
          <Ionicons
            name={badge.icon}
            size={Math.round(badgeSize * 0.54)}
            color={badge.color}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrap: {
    position: 'relative',
  },
  frame: {
    borderWidth: 1.5,
    justifyContent: 'space-between',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.26,
    shadowRadius: 5,
    elevation: 4,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
  },
  tile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniChar: {
    fontWeight: '900',
    includeFontPadding: false,
  },
  echoCenter: {
    position: 'absolute',
    backgroundColor: '#1E1933',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  sparkleBadge: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
