import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Linking,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useHabits } from '../context/HabitContext';
import { AVATAR_OPTIONS } from '../constants/theme';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import ConfirmModal from '../components/common/ConfirmModal';
import PremiumButton from '../components/premium/PremiumButton';
import { usePremium } from '../context/premiumState';
import UpgradeScreen from './UpgradeScreen';
import ThemeCustomizationScreen from './ThemeCustomizationScreen';

const PRIVACY_POLICY_URL = 'https://dhanyakannan.github.io/Habit-Tracker/privacy-policy.html';

export default function ProfileScreen({ navigation }) {
  const { colors, toggleTheme, isDark } = useTheme();
  const { supported, hasPlus, ready, plan } = usePremium();
  const [premiumScreen, setPremiumScreen] = useState(null);
  const { language, languageMeta, languages, setLanguage, t } = useLanguage();
  const insets = useSafeAreaInsets();
  const {
    userProfile,
    updateProfile,
    updateNotificationSetting,
    resetAll,
  } = useHabits();

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [name, setName] = useState(userProfile.name);
  const [goal, setGoal] = useState(userProfile.goal);
  const [avatar, setAvatar] = useState(userProfile.avatar);

  // Modals state
  const [resetModalVisible, setResetModalVisible] = useState(false);
  const [languageModalVisible, setLanguageModalVisible] = useState(false);

  const handleSaveProfile = async () => {
    await updateProfile({
      name: name.trim() || 'Habit Achiever',
      avatar,
      goal: goal.trim(),
    });
    setIsEditingProfile(false);
    Alert.alert(t('profile.profileUpdatedTitle'), t('profile.profileUpdatedMsg'));
  };

  const handleConfirmReset = async () => {
    try {
      await resetAll();
      setResetModalVisible(false);
      Alert.alert(t('profile.resetCompleteTitle'), t('profile.resetCompleteMsg'));
    } catch (err) {
      Alert.alert(t('profile.resetFailedTitle'), err.message);
    }
  };

  const handleOpenPrivacyPolicy = async () => {
    try {
      await Linking.openURL(PRIVACY_POLICY_URL);
    } catch {
      Alert.alert(t('profile.privacyPolicy'), t('profile.privacyPolicyError'));
    }
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <Header
        title={t('profile.title')}
        subtitle={t('profile.subtitle')}
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* User Profile Card */}
        <Card style={styles.profileCard}>
          <View style={styles.profileTopRow}>
            <TouchableOpacity
              style={[styles.avatarCircle, { backgroundColor: colors.lavenderLight }]}
              onPress={() => setIsEditingProfile(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.avatarText}>{userProfile.avatar}</Text>
              <View style={[styles.avatarEditPencil, { backgroundColor: colors.lavender }]}>
                <Ionicons name="pencil" size={10} color={colors.onAccent} />
              </View>
            </TouchableOpacity>

            <View style={{ flex: 1, marginLeft: 16 }}>
              <Text style={[styles.profileName, { color: colors.textPrimary }]}>
                {userProfile.name}
              </Text>
              <Text style={[styles.profileGoal, { color: colors.textSecondary }]}>
                {`\u201C${userProfile.goal}\u201D`}
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.editButton, { borderColor: colors.border }]}
              onPress={() => {
                setName(userProfile.name);
                setGoal(userProfile.goal);
                setAvatar(userProfile.avatar);
                setIsEditingProfile(true);
              }}
              activeOpacity={0.7}
            >
              <Ionicons name="create-outline" size={16} color={colors.lavender} />
            </TouchableOpacity>
          </View>
        </Card>

        {/* Offline Badge Card */}
        <View style={[styles.offlineBanner, { backgroundColor: `${colors.sage}15`, borderColor: colors.sage }]}>
          <Ionicons name="cloud-offline-outline" size={20} color={colors.sage} style={{ marginRight: 10 }} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.offlineTitle, { color: colors.sage }]}>
              {t('profile.offlineTitle')}
            </Text>
            <Text style={[styles.offlineSub, { color: colors.textSecondary }]}>
              {t('profile.offlineDesc')}
            </Text>
          </View>
        </View>

        {/* Section: Appearance / Theme */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            {t('profile.appearanceSection')}
          </Text>
          <Card style={styles.cardGroup}>
            <View style={styles.rowBetween}>
              <View style={styles.rowLeft}>
                <Ionicons
                  name={isDark ? 'moon' : 'sunny'}
                  size={20}
                  color={colors.lavender}
                  style={{ marginRight: 12 }}
                />
                <View>
                  <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>
                    {t('profile.darkTheme')}
                  </Text>
                  <Text style={[styles.itemSub, { color: colors.textSecondary }]}>
                    {isDark ? t('profile.darkThemeOn') : t('profile.darkThemeOff')}
                  </Text>
                </View>
              </View>
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: colors.border, true: colors.lavenderLight }}
                thumbColor={isDark ? colors.lavender : '#f4f3f4'}
              />
            </View>
          </Card>
        </View>

        {supported && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
              {t('premium.plus')}
            </Text>
            <Card style={{ gap: 10 }}>
              <PremiumButton
                label={ready && hasPlus ? t('premium.currentPlan', { plan: t(`premium.${plan}`) }) : t('premium.upgrade')}
                onPress={() => setPremiumScreen('upgrade')}
              />
              {hasPlus && (
                <PremiumButton label={t('premium.themeTitle')} onPress={() => setPremiumScreen('theme')} />
              )}
            </Card>
          </View>
        )}

        {/* Section: Language */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            {t('profile.languageSection')}
          </Text>
          <Card style={styles.cardGroup}>
            <TouchableOpacity
              style={styles.actionRow}
              onPress={() => setLanguageModalVisible(true)}
              activeOpacity={0.7}
            >
              <View style={styles.rowLeft}>
                <Ionicons
                  name="language-outline"
                  size={20}
                  color={colors.lavender}
                  style={{ marginRight: 12 }}
                />
                <View>
                  <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>
                    {t('profile.appLanguage')}
                  </Text>
                  <Text style={[styles.itemSub, { color: colors.textSecondary }]}>
                    {languageMeta.nativeLabel} ({languageMeta.label})
                  </Text>
                </View>
              </View>
              <View style={styles.languageRightGroup}>
                <View style={[styles.langBadge, { backgroundColor: colors.lavenderLight }]}>
                  <Text style={[styles.langBadgeText, { color: colors.lavender }]}>
                    {languageMeta.short}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </View>
            </TouchableOpacity>
          </Card>
        </View>

        {/* Section: Notifications */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            {t('profile.notificationsSection')}
          </Text>
          <Card style={styles.cardGroup}>
            <View style={styles.rowBetween}>
              <View style={styles.rowLeft}>
                <Ionicons
                  name="notifications-outline"
                  size={20}
                  color={colors.lavender}
                  style={{ marginRight: 12 }}
                />
                <View>
                  <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>
                    {t('profile.habitReminders')}
                  </Text>
                  <Text style={[styles.itemSub, { color: colors.textSecondary }]}>
                    {t('profile.habitRemindersSub')}
                  </Text>
                </View>
              </View>
              <Switch
                value={userProfile.notificationsEnabled}
                onValueChange={updateNotificationSetting}
                trackColor={{ false: colors.border, true: colors.lavenderLight }}
                thumbColor={userProfile.notificationsEnabled ? colors.lavender : '#f4f3f4'}
              />
            </View>
          </Card>
        </View>

        {/* Section: Data Management */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            {t('profile.dataSection')}
          </Text>
          <Card style={styles.cardGroup}>
            <TouchableOpacity
              style={styles.actionRow}
              onPress={() => setResetModalVisible(true)}
              activeOpacity={0.7}
            >
              <View style={styles.rowLeft}>
                <Ionicons
                  name="trash-outline"
                  size={20}
                  color={colors.danger}
                  style={{ marginRight: 12 }}
                />
                <View>
                  <Text style={[styles.itemTitle, { color: colors.danger }]}>
                    {t('profile.resetAllData')}
                  </Text>
                  <Text style={[styles.itemSub, { color: colors.textSecondary }]}>
                    {t('profile.resetAllDataSub')}
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          </Card>
        </View>

        {/* Section: Privacy & About */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            {t('profile.legalSection')}
          </Text>
          <Card style={styles.cardGroup}>
            <TouchableOpacity
              style={styles.actionRow}
              onPress={handleOpenPrivacyPolicy}
              activeOpacity={0.7}
            >
              <View style={styles.rowLeft}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={20}
                  color={colors.lavender}
                  style={{ marginRight: 12 }}
                />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>
                    {t('profile.privacyPolicy')}
                  </Text>
                  <Text style={[styles.itemSub, { color: colors.textSecondary }]}>
                    {t('profile.privacyPolicySub')}
                  </Text>
                </View>
              </View>
              <Ionicons name="open-outline" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          </Card>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Language Selection Modal */}
      <Modal
        visible={languageModalVisible}
        animationType="fade"
        transparent
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => setLanguageModalVisible(false)}
      >
        <View
          style={[
            styles.modalOverlay,
            {
              paddingTop: Math.max(insets.top, 20),
              paddingBottom: Math.max(insets.bottom, 20),
              paddingLeft: Math.max(insets.left, 20),
              paddingRight: Math.max(insets.right, 20),
            },
          ]}
        >
          <View
            style={[
              styles.editModalContainer,
              { backgroundColor: colors.cardBackground, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.textPrimary, marginBottom: 4 }]}>
              {t('profile.languageModalTitle')}
            </Text>
            <Text style={[styles.langModalSub, { color: colors.textSecondary }]}>
              {t('profile.languageModalSubtitle')}
            </Text>

            <View style={styles.langList}>
              {languages.map((lang) => {
                const isSelected = language === lang.code;
                return (
                  <TouchableOpacity
                    key={lang.code}
                    style={[
                      styles.langOptionRow,
                      {
                        backgroundColor: isSelected
                          ? `${colors.lavender}16`
                          : colors.cardBackgroundSubtle,
                        borderColor: isSelected ? colors.lavender : colors.border,
                      },
                    ]}
                    onPress={async () => {
                      await setLanguage(lang.code);
                      setLanguageModalVisible(false);
                    }}
                    activeOpacity={0.75}
                  >
                    <View style={styles.langOptionLeft}>
                      <View
                        style={[
                          styles.langCodeCircle,
                          {
                            backgroundColor: isSelected ? colors.lavender : colors.cardBackground,
                            borderColor: isSelected ? colors.lavender : colors.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.langCodeText,
                            { color: isSelected ? '#FFFFFF' : colors.textPrimary },
                          ]}
                        >
                          {lang.code.toUpperCase()}
                        </Text>
                      </View>
                      <View>
                        <Text style={[styles.langNativeText, { color: colors.textPrimary }]}>
                          {lang.nativeLabel}
                        </Text>
                        <Text style={[styles.langSubText, { color: colors.textSecondary }]}>
                          {lang.label} • {lang.subtitle}
                        </Text>
                      </View>
                    </View>
                    {isSelected ? (
                      <Ionicons name="checkmark-circle" size={22} color={colors.lavender} />
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={[styles.langCloseBtn, { borderColor: colors.border }]}
              onPress={() => setLanguageModalVisible(false)}
            >
              <Text style={[styles.modalCancelText, { color: colors.textSecondary }]}>
                {t('common.cancel')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Edit Profile Modal */}
      <Modal
        visible={isEditingProfile}
        animationType="slide"
        transparent
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => setIsEditingProfile(false)}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View
            style={[
              styles.modalOverlay,
              {
                paddingTop: Math.max(insets.top, 20),
                paddingBottom: Math.max(insets.bottom, 20),
                paddingLeft: Math.max(insets.left, 20),
                paddingRight: Math.max(insets.right, 20),
              },
            ]}
          >
            <View
              style={[
                styles.editModalContainer,
                { backgroundColor: colors.cardBackground, borderColor: colors.border, maxHeight: '100%' },
              ]}
            >
              <ScrollView showsVerticalScrollIndicator={false} bounces={false} keyboardShouldPersistTaps="handled">
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                  {t('profile.editProfileTitle')}
                </Text>

                {/* Avatar Selector */}
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
                  {t('profile.selectAvatar')}
                </Text>
                <View style={styles.avatarGrid}>
                  {AVATAR_OPTIONS.map((item) => {
                    const isSelected = avatar === item;
                    return (
                      <TouchableOpacity
                        key={item}
                        style={[
                          styles.avatarOption,
                          {
                            backgroundColor: isSelected ? colors.lavenderLight : colors.cardBackgroundSubtle,
                            borderColor: isSelected ? colors.lavender : colors.border,
                          },
                        ]}
                        onPress={() => setAvatar(item)}
                      >
                        <Text style={{ fontSize: 22 }}>{item}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Name Input */}
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
                  {t('profile.nameLabel')}
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.cardBackgroundSubtle,
                      borderColor: colors.border,
                      color: colors.textPrimary,
                    },
                  ]}
                  value={name}
                  onChangeText={setName}
                  placeholder={t('profile.namePlaceholder')}
                  placeholderTextColor={colors.textMuted}
                />

                {/* Goal Input */}
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
                  {t('profile.goalLabel')}
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.cardBackgroundSubtle,
                      borderColor: colors.border,
                      color: colors.textPrimary,
                    },
                  ]}
                  value={goal}
                  onChangeText={setGoal}
                  placeholder={t('profile.goalPlaceholder')}
                  placeholderTextColor={colors.textMuted}
                />

                <View style={styles.modalBtnRow}>
                  <TouchableOpacity
                    style={[styles.modalCancelBtn, { borderColor: colors.border }]}
                    onPress={() => setIsEditingProfile(false)}
                  >
                    <Text style={[styles.modalCancelText, { color: colors.textSecondary }]}>
                      {t('common.cancel')}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.modalSaveBtn, { backgroundColor: colors.lavender }]}
                    onPress={handleSaveProfile}
                  >
                    <Text style={[styles.modalSaveText, { color: colors.onAccent }]}>{t('common.save')}</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Reset Confirmation Dialog */}
      <ConfirmModal
        visible={resetModalVisible}
        title={t('profile.resetConfirmTitle')}
        message={t('profile.resetConfirmMsg')}
        confirmLabel={t('profile.resetConfirmBtn')}
        cancelLabel={t('common.cancel')}
        isDestructive
        onConfirm={handleConfirmReset}
        onCancel={() => setResetModalVisible(false)}
      />
      {premiumScreen === 'upgrade' && <UpgradeScreen onClose={() => setPremiumScreen(null)} />}
      {premiumScreen === 'theme' && hasPlus && (
        <ThemeCustomizationScreen onClose={() => setPremiumScreen(null)} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ? 20 : 28) : 0,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 18,
    paddingTop: 8,
  },
  profileCard: {
    padding: 18,
    borderRadius: 22,
    marginBottom: 14,
  },
  profileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarText: {
    fontSize: 30,
  },
  avatarEditPencil: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  profileName: {
    fontSize: 18,
    fontWeight: '800',
  },
  profileGoal: {
    fontSize: 13,
    marginTop: 3,
    fontStyle: 'italic',
  },
  editButton: {
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 18,
  },
  offlineTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  offlineSub: {
    fontSize: 11.5,
    marginTop: 2,
    lineHeight: 16,
  },
  section: {
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 4,
  },
  cardGroup: {
    padding: 0,
    borderRadius: 18,
    overflow: 'hidden',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  itemTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  itemSub: {
    fontSize: 11.5,
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  editModalContainer: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 16,
    textAlign: 'center',
  },
  inputLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 6,
    marginTop: 10,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  avatarOption: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  input: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    borderWidth: 1,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '700',
  },
  modalSaveBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalSaveText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  languageRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  langBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  langBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  langModalSub: {
    fontSize: 12.5,
    textAlign: 'center',
    marginBottom: 16,
  },
  langList: {
    gap: 10,
    marginBottom: 16,
  },
  langOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  langOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  langCodeCircle: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langCodeText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  langNativeText: {
    fontSize: 15,
    fontWeight: '700',
  },
  langSubText: {
    fontSize: 11.5,
    marginTop: 1,
  },
  langCloseBtn: {
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
});
