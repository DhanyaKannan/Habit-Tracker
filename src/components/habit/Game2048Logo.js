import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function Game2048Logo({ size = 46, showSparkle = true }) {
  const pad = Math.max(3, Math.round(size * 0.08));
  const gap = Math.max(2, Math.round(size * 0.06));
  const radius = Math.round(size * 0.28);
  const tileRadius = Math.max(4, Math.round(size * 0.13));
  const fontSize = Math.max(9, Math.round(size * 0.24));
  const badgeSize = Math.max(14, Math.round(size * 0.32));

  return (
    <View style={[styles.outerWrap, { width: size, height: size }]}>
      <LinearGradient
        colors={['#2B2640', '#1D1B2E']}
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
          },
        ]}
      >
        <View style={[styles.row, { gap }]}>
          <View style={[styles.tile, { backgroundColor: '#E8A568', borderRadius: tileRadius }]}>
            <Text style={[styles.digit, { fontSize }]}>2</Text>
          </View>
          <View style={[styles.tile, { backgroundColor: '#DF5753', borderRadius: tileRadius }]}>
            <Text style={[styles.digit, { fontSize }]}>0</Text>
          </View>
        </View>
        <View style={[styles.row, { gap }]}>
          <View style={[styles.tile, { backgroundColor: '#5E9C76', borderRadius: tileRadius }]}>
            <Text style={[styles.digit, { fontSize }]}>4</Text>
          </View>
          <View style={[styles.tile, { backgroundColor: '#D4AF37', borderRadius: tileRadius }]}>
            <Text style={[styles.digit, { fontSize }]}>8</Text>
          </View>
        </View>
      </LinearGradient>

      {showSparkle ? (
        <View
          style={[
            styles.sparkleBadge,
            {
              width: badgeSize,
              height: badgeSize,
              borderRadius: badgeSize / 2,
              top: -Math.round(badgeSize * 0.22),
              right: -Math.round(badgeSize * 0.22),
            },
          ]}
        >
          <Ionicons name="sparkles" size={Math.round(badgeSize * 0.56)} color="#1E1B2E" />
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
    borderColor: '#D4AF37',
    justifyContent: 'space-between',
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.28,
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
  digit: {
    color: '#FFFFFF',
    fontWeight: '900',
    includeFontPadding: false,
  },
  sparkleBadge: {
    position: 'absolute',
    backgroundColor: '#FFD166',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
