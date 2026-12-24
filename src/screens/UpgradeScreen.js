import React from 'react';
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePremium } from '../context/premiumState';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import PremiumButton from '../components/premium/PremiumButton';

export default function UpgradeScreen({ onClose }) {
  const { plan, ready, price, pending, busy, purchasing, message, buy, restore } = usePremium();
  const { colors } = useTheme();
  const { t } = useLanguage();
  const checking = !ready || busy || purchasing;
  const status = pending && (!message || message === 'pending') ? 'pending' : message;

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
        <Header title={t('premium.upgrade')} leftIcon="arrow-back" onLeftPress={onClose} />
        <ScrollView contentContainerStyle={styles.content}>
          <Card style={styles.card}>
            <Text style={[styles.heading, { color: colors.textPrimary }]}>{t('premium.plus')}</Text>
            <Text style={[styles.body, { color: colors.textSecondary }]}>
              {ready ? t('premium.currentPlan', { plan: t(`premium.${plan}`) }) : t('premium.checking')}
            </Text>
            <Text style={[styles.body, { color: colors.textPrimary }]}>{t('premium.features')}</Text>
            {plan === 'free' && price && !pending && (
              <PremiumButton
                label={t('premium.buy', { price })}
                onPress={buy}
                disabled={checking}
                primary
              />
            )}
            {plan === 'free' && ready && !price && !pending && !busy && !status && (
              <Text style={[styles.body, { color: colors.textSecondary }]}>
                {t('premium.priceUnavailable')}
              </Text>
            )}
          </Card>

          <PremiumButton label={t('premium.restore')} onPress={restore} disabled={checking} />
          {checking && <ActivityIndicator color={colors.lavender} accessibilityLabel={t('premium.checking')} />}
          {status && (
            <Text accessibilityLiveRegion="polite" style={[styles.body, { color: colors.textSecondary }]}>
              {t(`premium.${status}`)}
            </Text>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 16 },
  card: { padding: 20, gap: 14 },
  heading: { fontSize: 24, fontWeight: '800' },
  body: { fontSize: 15, lineHeight: 22 },
});
