import React, { useRef, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { darkTheme, lightTheme } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { buildPremiumTheme, isThemeColor } from '../utils/premiumTheme';
import { pickPhotoColor } from '../services/photoTheme';
import Header from '../components/common/Header';
import PremiumButton from '../components/premium/PremiumButton';

const SWATCHES = ['#7E69AB', '#4B88BE', '#198F87', '#4C8B57', '#B27F31', '#CB6D52', '#BF5478'];

export default function ThemeCustomizationScreen({ onClose }) {
  const { colors, isDark, activePremiumTheme, applyPremiumTheme, restoreFreeTheme } = useTheme();
  const { t } = useLanguage();
  const [input, setInput] = useState(activePremiumTheme?.color ?? SWATCHES[0]);
  const [source, setSource] = useState(activePremiumTheme?.source ?? 'custom');
  const [loadingPhoto, setLoadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const working = useRef(false);

  const hex = input.trim();
  const valid = isThemeColor(hex);
  const preview = valid ? buildPremiumTheme(isDark ? darkTheme : lightTheme, hex) : null;

  function selectColor(value, kind = 'custom') {
    setInput(value);
    setSource(kind);
    setMessage(null);
  }

  async function choosePhoto() {
    if (working.current) return;
    working.current = true;
    setLoadingPhoto(true);
    setMessage(null);
    try {
      const color = await pickPhotoColor();
      if (color) selectColor(color.toUpperCase(), 'photo');
    } catch {
      setMessage('photoError');
    } finally {
      working.current = false;
      setLoadingPhoto(false);
    }
  }

  async function save(apply) {
    if (working.current) return;
    working.current = true;
    setSaving(true);
    try {
      if (apply) await applyPremiumTheme(source, hex);
      else await restoreFreeTheme();
      onClose();
    } catch {
      setMessage('themeError');
    } finally {
      working.current = false;
      setSaving(false);
    }
  }

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
        <Header title={t('premium.themeTitle')} leftIcon="arrow-back" onLeftPress={onClose} />
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <PremiumButton
            label={t(loadingPhoto ? 'premium.loadingPhoto' : 'premium.pickPhoto')}
            onPress={choosePhoto}
            disabled={saving || loadingPhoto}
          />
          <Text style={[styles.label, { color: colors.textPrimary }]}>{t('premium.customColor')}</Text>
          <View style={styles.swatches}>
            {SWATCHES.map((swatch) => (
              <Pressable
                key={swatch}
                accessibilityRole="button"
                accessibilityLabel={t('premium.pickColor', { color: swatch })}
                accessibilityState={{ selected: hex.toUpperCase() === swatch }}
                onPress={() => selectColor(swatch)}
                disabled={loadingPhoto || saving}
                style={[
                  styles.swatch,
                  {
                    backgroundColor: swatch,
                    borderColor: hex.toUpperCase() === swatch ? colors.textPrimary : colors.cardBackground,
                  },
                ]}
              />
            ))}
          </View>
          <TextInput
            accessibilityLabel={t('premium.hexLabel')}
            autoCapitalize="characters"
            autoCorrect={false}
            editable={!loadingPhoto && !saving}
            maxLength={7}
            onChangeText={selectColorFromInput}
            placeholder="#7E69AB"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, {
              color: colors.textPrimary,
              backgroundColor: colors.cardBackground,
              borderColor: valid ? colors.border : colors.danger,
            }]}
            value={input}
          />
          {!valid && (
            <Text style={{ color: colors.textSecondary }}>{t('premium.hexHint')}</Text>
          )}
          {preview && (
            <View style={[styles.preview, { backgroundColor: preview.background, borderColor: preview.border }]}>
              <View style={[styles.sampleCard, { backgroundColor: preview.cardBackground }]}>
                <Text style={[styles.label, { color: preview.textPrimary }]}>{t('premium.preview')}</Text>
                <View style={[styles.sampleAccent, { backgroundColor: preview.lavender }]}>
                  <Text style={{ color: preview.onAccent, fontWeight: '700' }}>{preview.lavender.toUpperCase()}</Text>
                </View>
              </View>
            </View>
          )}
          <PremiumButton
            label={t('premium.applyTheme')}
            onPress={() => save(true)}
            disabled={!valid || loadingPhoto || saving}
            primary
          />
          {activePremiumTheme && (
            <PremiumButton
              label={t('premium.freeTheme')}
              onPress={() => save(false)}
              disabled={loadingPhoto || saving}
            />
          )}
          {message && (
            <Text accessibilityLiveRegion="polite" style={{ color: colors.textSecondary }}>
              {t(`premium.${message}`)}
            </Text>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );

  function selectColorFromInput(value) {
    selectColor(value.toUpperCase());
  }
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 14 },
  label: { fontSize: 16, fontWeight: '700' },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  swatch: { width: 44, height: 44, borderRadius: 22, borderWidth: 3 },
  input: { minHeight: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, fontSize: 16 },
  preview: { padding: 14, borderWidth: 1, borderRadius: 16 },
  sampleCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: 14, borderRadius: 12 },
  sampleAccent: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10 },
});
