import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { HABIT_CATEGORIES, HABIT_COLORS, HABIT_ICONS } from '../../constants/theme';
import { parse24hTime, to24hTime } from '../../utils/timeUtils';
import { getTargetDaysForFrequency } from '../../utils/habitSchedule';
import CompactTimePicker from './CompactTimePicker';

export default function HabitFormModal({
  visible,
  habit = null, // null for create, object for edit
  onClose,
  onSave,
  onDelete,
}) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Health');
  const [frequency, setFrequency] = useState('daily');
  const [color, setColor] = useState(HABIT_COLORS[0]);
  const [icon, setIcon] = useState(HABIT_ICONS[0]);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState('08:00');
  const [hourInput, setHourInput] = useState('08');
  const [minuteInput, setMinuteInput] = useState('00');
  const [period, setPeriod] = useState('AM');
  const [error, setError] = useState('');
  const [prevHabit, setPrevHabit] = useState(habit);
  const [prevVisible, setPrevVisible] = useState(visible);

  const apply24hTime = (time24) => {
    const parsed = parse24hTime(time24);
    const normalized24 = to24hTime(parsed.hour12, parsed.minute, parsed.period);
    setReminderTime(normalized24);
    setHourInput(String(parsed.hour12).padStart(2, '0'));
    setMinuteInput(String(parsed.minute).padStart(2, '0'));
    setPeriod(parsed.period);
  };

  if (habit !== prevHabit || visible !== prevVisible) {
    setPrevHabit(habit);
    setPrevVisible(visible);
    if (habit) {
      setName(habit.name || '');
      setDescription(habit.description || '');
      setCategory(habit.category || 'Health');
      setFrequency(habit.frequency || 'daily');
      setColor(habit.color || HABIT_COLORS[0]);
      setIcon(habit.icon || HABIT_ICONS[0]);
      setReminderEnabled(habit.reminder_enabled === 1);
      apply24hTime(habit.reminder_time || '08:00');
    } else {
      setName('');
      setDescription('');
      setCategory('Health');
      setFrequency('daily');
      setColor(HABIT_COLORS[0]);
      setIcon(HABIT_ICONS[0]);
      setReminderEnabled(false);
      apply24hTime('08:00');
    }
    setError('');
  }

  const getSafeParts = () => {
    const fallback = parse24hTime(reminderTime);
    const parsedHour = parseInt(hourInput, 10);
    const parsedMin = parseInt(minuteInput, 10);
    const h = !Number.isNaN(parsedHour) && parsedHour >= 1 && parsedHour <= 12
      ? parsedHour
      : fallback.hour12;
    const m = !Number.isNaN(parsedMin) && parsedMin >= 0 && parsedMin <= 59
      ? parsedMin
      : fallback.minute;
    return { h, m };
  };

  const handleHourChange = (txt) => {
    const digits = txt.replace(/[^0-9]/g, '').slice(0, 2);
    setHourInput(digits);
    const parsed = parseInt(digits, 10);
    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 12) {
      const { m } = getSafeParts();
      setReminderTime(to24hTime(parsed, m, period));
    }
    if (error) setError('');
  };

  const handleMinuteChange = (txt) => {
    const digits = txt.replace(/[^0-9]/g, '').slice(0, 2);
    setMinuteInput(digits);
    const parsed = parseInt(digits, 10);
    if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 59) {
      const { h } = getSafeParts();
      setReminderTime(to24hTime(h, parsed, period));
    }
    if (error) setError('');
  };

  const handleHourBlur = () => {
    const parsed = parseInt(hourInput, 10);
    const clamped = Number.isNaN(parsed)
      ? parse24hTime(reminderTime).hour12
      : Math.min(12, Math.max(1, parsed));
    const { m } = getSafeParts();
    setHourInput(String(clamped).padStart(2, '0'));
    setReminderTime(to24hTime(clamped, m, period));
  };

  const handleMinuteBlur = () => {
    const parsed = parseInt(minuteInput, 10);
    const clamped = Number.isNaN(parsed)
      ? parse24hTime(reminderTime).minute
      : Math.min(59, Math.max(0, parsed));
    const { h } = getSafeParts();
    setMinuteInput(String(clamped).padStart(2, '0'));
    setReminderTime(to24hTime(h, clamped, period));
  };

  const handlePeriodChange = (nextPeriod) => {
    const { h, m } = getSafeParts();
    setPeriod(nextPeriod);
    setHourInput(String(h).padStart(2, '0'));
    setMinuteInput(String(m).padStart(2, '0'));
    setReminderTime(to24hTime(h, m, nextPeriod));
  };

  const handleSave = () => {
    if (!name.trim()) {
      setError(t('form.nameError'));
      return;
    }

    let finalReminderTime = null;
    if (reminderEnabled) {
      const parsedHour = parseInt(hourInput, 10);
      const parsedMin = parseInt(minuteInput, 10);
      if (
        hourInput.trim() === '' ||
        minuteInput.trim() === '' ||
        Number.isNaN(parsedHour) ||
        Number.isNaN(parsedMin) ||
        parsedHour < 1 ||
        parsedHour > 12 ||
        parsedMin < 0 ||
        parsedMin > 59
      ) {
        setError(t('form.timeError'));
        return;
      }
      finalReminderTime = to24hTime(parsedHour, parsedMin, period);
    }

    const payload = {
      name: name.trim(),
      description: description.trim(),
      category,
      frequency,
      target_days: getTargetDaysForFrequency(frequency),
      color,
      icon,
      reminder_enabled: reminderEnabled ? 1 : 0,
      reminder_time: finalReminderTime,
    };

    onSave(payload);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: colors.background }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <SafeAreaView
          edges={['top', 'left', 'right']}
          style={{ backgroundColor: colors.cardBackground }}
        >
          <View style={[styles.header, { backgroundColor: colors.cardBackground, borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={onClose} style={styles.headerButton}>
              <Text style={[styles.cancelText, { color: colors.textSecondary }]}>
                {t('common.cancel')}
              </Text>
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
              {habit ? t('form.editTitle') : t('form.newTitle')}
            </Text>
            <TouchableOpacity onPress={handleSave} style={[styles.saveButton, { backgroundColor: colors.lavender }]}>
              <Text style={[styles.saveButtonText, { color: colors.onAccent }]}>{t('common.save')}</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>

        <ScrollView
          style={styles.container}
          contentContainerStyle={[
            styles.contentContainer,
            { paddingBottom: Math.max(insets.bottom, 20) + 24 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {error ? (
            <View style={[styles.errorBox, { backgroundColor: colors.dangerLight, borderColor: colors.danger }]}>
              <Ionicons name="alert-circle" size={16} color={colors.danger} />
              <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
            </View>
          ) : null}

          {/* Habit Preview Preview */}
          <View
            style={[
              styles.previewCard,
              { backgroundColor: colors.cardBackground, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.previewIcon,
                { backgroundColor: `${color}20`, borderColor: color },
              ]}
            >
              <Ionicons name={icon} size={28} color={color} />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={[styles.previewName, { color: colors.textPrimary }]}>
                {name.trim() || t('form.defaultName')}
              </Text>
              <Text style={[styles.previewSub, { color: colors.textSecondary }]}>
                {t(`categories.${category}`)} • {t(`frequencies.${frequency}`)}
              </Text>
            </View>
          </View>

          {/* Name Input */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              {t('form.habitNameLabel')}
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.cardBackground,
                  borderColor: error ? colors.danger : colors.border,
                  color: colors.textPrimary,
                },
              ]}
              placeholder={t('form.habitNamePlaceholder')}
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={(txt) => {
                setName(txt);
                if (error) setError('');
              }}
              maxLength={50}
            />
          </View>

          {/* Description Input */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              {t('form.descriptionLabel')}
            </Text>
            <TextInput
              style={[
                styles.input,
                styles.multilineInput,
                {
                  backgroundColor: colors.cardBackground,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              placeholder={t('form.descriptionPlaceholder')}
              placeholderTextColor={colors.textMuted}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={2}
              maxLength={120}
            />
          </View>

          {/* Category Selection */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              {t('form.categoryLabel')}
            </Text>
            <View style={styles.chipRow}>
              {HABIT_CATEGORIES.map((cat) => {
                const isSelected = category === cat.name;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => setCategory(cat.name)}
                    style={[
                      styles.categoryChip,
                      {
                        backgroundColor: isSelected
                          ? `${cat.color}25`
                          : colors.cardBackground,
                        borderColor: isSelected ? cat.color : colors.border,
                      },
                    ]}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={cat.icon}
                      size={14}
                      color={isSelected ? cat.color : colors.textSecondary}
                      style={{ marginRight: 6 }}
                    />
                    <Text
                      style={[
                        styles.chipText,
                        {
                          color: isSelected ? cat.color : colors.textPrimary,
                          fontWeight: isSelected ? '700' : '500',
                        },
                      ]}
                    >
                      {t(`categories.${cat.name}`)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Frequency */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              {t('form.frequencyLabel')}
            </Text>
            <View style={styles.frequencyRow}>
              {[
                { id: 'daily', label: t('frequencies.daily') },
                { id: 'weekdays', label: t('frequencies.weekdays') },
                { id: 'weekends', label: t('frequencies.weekends') },
              ].map((f) => {
                const isSelected = frequency === f.id;
                return (
                  <TouchableOpacity
                    key={f.id}
                    onPress={() => setFrequency(f.id)}
                    style={[
                      styles.freqButton,
                      {
                        backgroundColor: isSelected ? colors.lavender : colors.cardBackground,
                        borderColor: isSelected ? colors.lavender : colors.border,
                      },
                    ]}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.freqText,
                        {
                          color: isSelected ? '#FFFFFF' : colors.textPrimary,
                          fontWeight: isSelected ? '700' : '500',
                        },
                      ]}
                    >
                      {f.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Color Selector */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              {t('form.colorLabel')}
            </Text>
            <View style={styles.colorsGrid}>
              {HABIT_COLORS.map((c) => {
                const isSelected = color === c;
                return (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setColor(c)}
                    style={[
                      styles.colorCircle,
                      { backgroundColor: c },
                      isSelected && styles.selectedColorCircle,
                    ]}
                    activeOpacity={0.8}
                  >
                    {isSelected && (
                      <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Icon Selector */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              {t('form.iconLabel')}
            </Text>
            <View style={styles.iconsGrid}>
              {HABIT_ICONS.map((ic) => {
                const isSelected = icon === ic;
                return (
                  <TouchableOpacity
                    key={ic}
                    onPress={() => setIcon(ic)}
                    style={[
                      styles.iconSelectButton,
                      {
                        backgroundColor: isSelected ? `${color}25` : colors.cardBackground,
                        borderColor: isSelected ? color : colors.border,
                      },
                    ]}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={ic}
                      size={20}
                      color={isSelected ? color : colors.textSecondary}
                    />
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Reminder Section */}
          <View
            style={[
              styles.section,
              styles.reminderCard,
              { backgroundColor: colors.cardBackground, borderColor: colors.border },
            ]}
          >
            <View style={styles.reminderHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons
                  name="alarm-outline"
                  size={20}
                  color={colors.lavender}
                  style={{ marginRight: 10 }}
                />
                <View>
                  <Text style={[styles.reminderTitle, { color: colors.textPrimary }]}>
                    {t('form.reminderTitle')}
                  </Text>
                  <Text style={[styles.reminderSubtitle, { color: colors.textSecondary }]}>
                    {t('form.reminderSubtitle')}
                  </Text>
                </View>
              </View>
              <Switch
                value={reminderEnabled}
                onValueChange={setReminderEnabled}
                trackColor={{ false: colors.border, true: colors.lavenderLight }}
                thumbColor={reminderEnabled ? colors.lavender : '#f4f3f4'}
              />
            </View>

            {reminderEnabled && (
              <CompactTimePicker
                reminderTime={reminderTime}
                hourInput={hourInput}
                minuteInput={minuteInput}
                period={period}
                onHourChange={handleHourChange}
                onMinuteChange={handleMinuteChange}
                onHourBlur={handleHourBlur}
                onMinuteBlur={handleMinuteBlur}
                onPeriodChange={handlePeriodChange}
                onSelectTime24={apply24hTime}
                accentColor={color}
              />
            )}
          </View>

          {/* Delete Action (Edit Mode only) */}
          {habit && onDelete && (
            <TouchableOpacity
              onPress={() => {
                Alert.alert(
                  t('form.deleteConfirmTitle'),
                  t('form.deleteConfirmMsg', { name: habit.name }),
                  [
                    { text: t('common.cancel'), style: 'cancel' },
                    {
                      text: t('common.delete'),
                      style: 'destructive',
                      onPress: () => {
                        onDelete(habit.id);
                        onClose();
                      },
                    },
                  ]
                );
              }}
              style={[
                styles.deleteButton,
                { backgroundColor: colors.dangerLight, borderColor: colors.danger },
              ]}
              activeOpacity={0.7}
            >
              <Ionicons name="trash-outline" size={18} color={colors.danger} style={{ marginRight: 8 }} />
              <Text style={[styles.deleteButtonText, { color: colors.danger }]}>
                {t('form.deleteHabit')}
              </Text>
            </TouchableOpacity>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  headerButton: {
    padding: 8,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
  },
  saveButton: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 18,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
    gap: 8,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 20,
  },
  previewIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewName: {
    fontSize: 16,
    fontWeight: '700',
  },
  previewSub: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '600',
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  multilineInput: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
  },
  frequencyRow: {
    flexDirection: 'row',
    gap: 10,
  },
  freqButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  freqText: {
    fontSize: 13,
  },
  colorsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedColorCircle: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
  },
  iconsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  iconSelectButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  reminderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reminderTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  reminderSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 10,
  },
  deleteButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
