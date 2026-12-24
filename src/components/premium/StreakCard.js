import React, { useRef, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { shareStreakImage } from '../../services/streakSharing';
import Header from '../common/Header';
import PremiumButton from './PremiumButton';

export default function StreakCard({ current, longest, onClose }) {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const card = useRef(null);
  const sharing = useRef(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function share() {
    if (sharing.current) return;
    sharing.current = true;
    setBusy(true);
    setFailed(false);
    try {
      await shareStreakImage(card.current);
    } catch {
      setFailed(true);
    } finally {
      sharing.current = false;
      setBusy(false);
    }
  }

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
        <Header title={t('premium.streakCard')} leftIcon="arrow-back" onLeftPress={onClose} />
        <ScrollView contentContainerStyle={styles.content}>
          <View
            ref={card}
            collapsable={false}
            style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
          >
            <Ionicons name="flame" size={36} color={colors.lavender} />
            <Text style={[styles.brand, { color: colors.textPrimary }]}>HabitFlow</Text>
            <Text style={[styles.value, { color: colors.textPrimary }]}>
              {t('premium.streakDays', { count: current })}
            </Text>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('premium.currentStreak')}</Text>
            <Text style={[styles.best, { color: colors.textPrimary }]}>{t('premium.longestStreak', { count: longest })}</Text>
          </View>
          <PremiumButton label={t('premium.share')} onPress={share} disabled={busy} primary />
          {failed && (
            <Text accessibilityLiveRegion="polite" style={{ color: colors.textSecondary }}>
              {t('premium.shareError')}
            </Text>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { width: '100%', maxWidth: 520, alignSelf: 'center', padding: 20, gap: 16 },
  card: { alignItems: 'center', gap: 8, padding: 28, borderRadius: 24, borderWidth: 1 },
  brand: { fontSize: 18, fontWeight: '800' },
  value: { marginTop: 12, fontSize: 44, textAlign: 'center', fontWeight: '900' },
  label: { fontSize: 16, textAlign: 'center' },
  best: { marginTop: 8, fontSize: 16, fontWeight: '700', textAlign: 'center' },
});
