import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Modal,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { parse24hTime, to24hTime, formatTime12h } from '../../utils/timeUtils';

const TIME_PRESETS = [
  '06:30', '07:30', '08:30', '09:00',
  '12:30', '18:00', '20:00', '21:30',
];

const DIAL_SIZE = 220;
const DIAL_CENTER = DIAL_SIZE / 2;
const DIAL_RADIUS = 82;
const DIAL_ITEM_SIZE = 38;

const HOUR_MARKERS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MINUTE_MARKERS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

function getTimeOfDayMeta(time24) {
  const [hStr] = (time24 || '08:00').split(':');
  const h24 = parseInt(hStr, 10);
  if (h24 >= 5 && h24 < 12) {
    return { key: 'morning', icon: 'sunny-outline', tint: '#E29547' };
  }
  if (h24 >= 12 && h24 < 17) {
    return { key: 'afternoon', icon: 'partly-sunny-outline', tint: '#38A3A5' };
  }
  if (h24 >= 17 && h24 < 21) {
    return { key: 'evening', icon: 'cloudy-night-outline', tint: '#7E69AB' };
  }
  return { key: 'night', icon: 'moon-outline', tint: '#4B88BE' };
}

export default function CompactTimePicker({
  reminderTime,
  hourInput,
  minuteInput,
  period,
  onHourChange,
  onMinuteChange,
  onHourBlur,
  onMinuteBlur,
  onPeriodChange,
  onSelectTime24,
  accentColor,
}) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const activeColor = accentColor || colors.lavender;
  const mood = getTimeOfDayMeta(reminderTime);
  const insets = useSafeAreaInsets();

  const [dialVisible, setDialVisible] = useState(false);
  const [dialMode, setDialMode] = useState('hour'); // 'hour' | 'minute'
  const [draftHour, setDraftHour] = useState(8);
  const [draftMinute, setDraftMinute] = useState(0);
  const [draftPeriod, setDraftPeriod] = useState('AM');

  const openDial = () => {
    const parsed = parse24hTime(reminderTime);
    setDraftHour(parsed.hour12);
    setDraftMinute(parsed.minute);
    setDraftPeriod(parsed.period);
    setDialMode('hour');
    setDialVisible(true);
  };

  const confirmDial = () => {
    onSelectTime24(to24hTime(draftHour, draftMinute, draftPeriod));
    setDialVisible(false);
  };

  const handleMarkerPress = (val) => {
    if (dialMode === 'hour') {
      setDraftHour(val);
      setDialMode('minute');
    } else {
      setDraftMinute(val);
    }
  };

  const stepDraftMinute = (delta) => {
    setDraftMinute((prev) => (prev + delta + 60) % 60);
  };

  const dialMarkers = dialMode === 'hour' ? HOUR_MARKERS : MINUTE_MARKERS;
  const handAngleDeg =
    dialMode === 'hour' ? (draftHour % 12) * 30 : draftMinute * 6;
  const draftMood = getTimeOfDayMeta(to24hTime(draftHour, draftMinute, draftPeriod));

  return (
    <View style={[styles.container, { borderTopColor: colors.border }]}>
      {/* Compact Header: Time-of-Day Mood + Dial Trigger */}
      <View style={styles.headerRow}>
        <View style={[styles.moodPill, { backgroundColor: `${mood.tint}18` }]}>
          <Ionicons name={mood.icon} size={13} color={mood.tint} style={{ marginRight: 5 }} />
          <Text style={[styles.moodText, { color: mood.tint }]}>
            {t(`timePicker.${mood.key}`)}
          </Text>
        </View>

        <TouchableOpacity
          onPress={openDial}
          style={[
            styles.dialTriggerChip,
            { backgroundColor: `${activeColor}15`, borderColor: `${activeColor}40` },
          ]}
          activeOpacity={0.75}
        >
          <Ionicons name="time-outline" size={13} color={activeColor} style={{ marginRight: 4 }} />
          <Text style={[styles.dialTriggerText, { color: activeColor }]}>
            {t('timePicker.clockDial')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Sleek Compact Time Capsule */}
      <View
        style={[
          styles.capsuleRow,
          { backgroundColor: colors.cardBackgroundSubtle, borderColor: colors.border },
        ]}
      >
        <View style={styles.digitalGroup}>
          <TextInput
            style={[
              styles.capsuleInput,
              {
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
                color: colors.textPrimary,
              },
            ]}
            value={hourInput}
            onChangeText={onHourChange}
            onBlur={onHourBlur}
            keyboardType="number-pad"
            maxLength={2}
            selectTextOnFocus
            accessibilityLabel="Reminder hour"
          />
          <Text style={[styles.capsuleColon, { color: activeColor }]}>:</Text>
          <TextInput
            style={[
              styles.capsuleInput,
              {
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
                color: colors.textPrimary,
              },
            ]}
            value={minuteInput}
            onChangeText={onMinuteChange}
            onBlur={onMinuteBlur}
            keyboardType="number-pad"
            maxLength={2}
            selectTextOnFocus
            accessibilityLabel="Reminder minute"
          />
        </View>

        {/* Horizontal AM / PM Switch */}
        <View
          style={[
            styles.periodSwitch,
            { backgroundColor: colors.cardBackground, borderColor: colors.border },
          ]}
        >
          {['AM', 'PM'].map((p) => {
            const isSelected = period === p;
            return (
              <TouchableOpacity
                key={p}
                onPress={() => onPeriodChange(p)}
                style={[
                  styles.periodOption,
                  isSelected && { backgroundColor: activeColor },
                ]}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.periodOptionText,
                    { color: isSelected ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {p}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Quick Dial Icon Button */}
        <TouchableOpacity
          onPress={openDial}
          style={[styles.dialIconButton, { backgroundColor: activeColor }]}
          activeOpacity={0.8}
          accessibilityLabel="Open circular clock dial"
        >
          <Ionicons name="stopwatch-outline" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Single-Line Horizontal Smart Presets */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.presetsScroll}
      >
        {TIME_PRESETS.map((t) => {
          const isSelected = reminderTime === t;
          return (
            <TouchableOpacity
              key={t}
              onPress={() => onSelectTime24(t)}
              style={[
                styles.presetChip,
                {
                  backgroundColor: isSelected ? activeColor : colors.cardBackgroundSubtle,
                  borderColor: isSelected ? activeColor : colors.border,
                },
              ]}
              activeOpacity={0.75}
            >
              <Text
                style={[
                  styles.presetChipText,
                  {
                    color: isSelected ? '#FFFFFF' : colors.textSecondary,
                    fontWeight: isSelected ? '700' : '600',
                  },
                ]}
              >
                {formatTime12h(t)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Circular Analog Clock Dial Modal */}
      <Modal
        visible={dialVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => setDialVisible(false)}
      >
        <Pressable
          style={[
            styles.modalBackdrop,
            {
              paddingTop: Math.max(insets.top, 20),
              paddingBottom: Math.max(insets.bottom, 20),
              paddingLeft: Math.max(insets.left, 20),
              paddingRight: Math.max(insets.right, 20),
            },
          ]}
          onPress={() => setDialVisible(false)}
        >
          <Pressable
            style={[
              styles.dialModalCard,
              { backgroundColor: colors.cardBackground, borderColor: colors.border },
            ]}
            onPress={() => {}}
          >
            {/* Modal Top Bar */}
            <View style={styles.dialModalHeader}>
              <Text style={[styles.dialModalLabel, { color: colors.textMuted }]}>
                {t('timePicker.selectTime')}
              </Text>
              <View style={[styles.moodPill, { backgroundColor: `${draftMood.tint}18` }]}>
                <Ionicons
                  name={draftMood.icon}
                  size={12}
                  color={draftMood.tint}
                  style={{ marginRight: 4 }}
                />
                <Text style={[styles.moodText, { color: draftMood.tint }]}>
                  {t(`timePicker.${draftMood.key}`)}
                </Text>
              </View>
            </View>

            {/* Interactive Digital Display Header */}
            <View style={styles.dialReadoutRow}>
              <TouchableOpacity
                onPress={() => setDialMode('hour')}
                style={[
                  styles.dialReadoutBox,
                  {
                    backgroundColor:
                      dialMode === 'hour' ? `${activeColor}20` : colors.cardBackgroundSubtle,
                    borderColor: dialMode === 'hour' ? activeColor : colors.border,
                  },
                ]}
                activeOpacity={0.75}
              >
                <Text
                  style={[
                    styles.dialReadoutNum,
                    { color: dialMode === 'hour' ? activeColor : colors.textPrimary },
                  ]}
                >
                  {String(draftHour).padStart(2, '0')}
                </Text>
              </TouchableOpacity>

              <Text style={[styles.dialReadoutColon, { color: colors.textSecondary }]}>:</Text>

              <TouchableOpacity
                onPress={() => setDialMode('minute')}
                style={[
                  styles.dialReadoutBox,
                  {
                    backgroundColor:
                      dialMode === 'minute' ? `${activeColor}20` : colors.cardBackgroundSubtle,
                    borderColor: dialMode === 'minute' ? activeColor : colors.border,
                  },
                ]}
                activeOpacity={0.75}
              >
                <Text
                  style={[
                    styles.dialReadoutNum,
                    { color: dialMode === 'minute' ? activeColor : colors.textPrimary },
                  ]}
                >
                  {String(draftMinute).padStart(2, '0')}
                </Text>
              </TouchableOpacity>

              <View
                style={[
                  styles.dialPeriodGroup,
                  { backgroundColor: colors.cardBackgroundSubtle, borderColor: colors.border },
                ]}
              >
                {['AM', 'PM'].map((p) => {
                  const active = draftPeriod === p;
                  return (
                    <TouchableOpacity
                      key={p}
                      onPress={() => setDraftPeriod(p)}
                      style={[
                        styles.dialPeriodBtn,
                        active && { backgroundColor: activeColor },
                      ]}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.dialPeriodText,
                          { color: active ? '#FFFFFF' : colors.textSecondary },
                        ]}
                      >
                        {p}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Analog Circular Clock Face */}
            <View
              style={[
                styles.clockFace,
                { backgroundColor: colors.cardBackgroundSubtle, borderColor: colors.border },
              ]}
            >
              {/* Rotating Clock Hand */}
              <View
                pointerEvents="none"
                style={[
                  styles.clockHandTrack,
                  { transform: [{ rotate: `${handAngleDeg}deg` }] },
                ]}
              >
                <View style={[styles.clockHandArm, { backgroundColor: activeColor }]} />
                <View style={styles.clockHandCounter} />
              </View>

              {/* Center Pivot Dot */}
              <View
                pointerEvents="none"
                style={[styles.clockCenterDot, { backgroundColor: activeColor }]}
              />

              {/* 12 Radial Markers */}
              {dialMarkers.map((val, idx) => {
                const rad = ((idx * 30 - 90) * Math.PI) / 180;
                const x = DIAL_CENTER + DIAL_RADIUS * Math.cos(rad);
                const y = DIAL_CENTER + DIAL_RADIUS * Math.sin(rad);
                const isSelected =
                  dialMode === 'hour' ? draftHour === val : draftMinute === val;

                return (
                  <TouchableOpacity
                    key={val}
                    onPress={() => handleMarkerPress(val)}
                    style={[
                      styles.clockMarker,
                      {
                        left: x - DIAL_ITEM_SIZE / 2,
                        top: y - DIAL_ITEM_SIZE / 2,
                        backgroundColor: isSelected ? activeColor : 'transparent',
                      },
                    ]}
                    activeOpacity={0.75}
                  >
                    <Text
                      style={[
                        styles.clockMarkerText,
                        {
                          color: isSelected ? '#FFFFFF' : colors.textPrimary,
                          fontWeight: isSelected ? '800' : '600',
                        },
                      ]}
                    >
                      {dialMode === 'minute' ? String(val).padStart(2, '0') : val}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Mode Hint & Fine-Tune +/- 1 Min */}
            {dialMode === 'minute' ? (
              <View style={styles.fineTuneRow}>
                <TouchableOpacity
                  onPress={() => stepDraftMinute(-1)}
                  style={[
                    styles.fineTuneBtn,
                    { backgroundColor: colors.cardBackgroundSubtle, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.fineTuneBtnText, { color: colors.textPrimary }]}>-1m</Text>
                </TouchableOpacity>
                <Text style={[styles.fineTuneLabel, { color: colors.textSecondary }]}>
                  {t('timePicker.fineTune')}
                </Text>
                <TouchableOpacity
                  onPress={() => stepDraftMinute(1)}
                  style={[
                    styles.fineTuneBtn,
                    { backgroundColor: colors.cardBackgroundSubtle, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.fineTuneBtnText, { color: colors.textPrimary }]}>+1m</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <Text style={[styles.dialHint, { color: colors.textMuted }]}>
                {t('timePicker.dialHint')}
              </Text>
            )}

            {/* Modal Footer Actions */}
            <View style={styles.dialActionsRow}>
              <TouchableOpacity
                onPress={() => setDialVisible(false)}
                style={[styles.dialActionBtn, { backgroundColor: colors.cardBackgroundSubtle }]}
                activeOpacity={0.75}
              >
                <Text style={[styles.dialCancelText, { color: colors.textSecondary }]}>
                  {t('common.cancel')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={confirmDial}
                style={[styles.dialActionBtn, { backgroundColor: activeColor }]}
                activeOpacity={0.8}
              >
                <Text style={styles.dialConfirmText}>{t('timePicker.setTime')}</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  moodPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  moodText: {
    fontSize: 11,
    fontWeight: '700',
  },
  dialTriggerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
  },
  dialTriggerText: {
    fontSize: 11,
    fontWeight: '700',
  },
  capsuleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 6,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  digitalGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  capsuleInput: {
    width: 46,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
    paddingVertical: 0,
  },
  capsuleColon: {
    fontSize: 18,
    fontWeight: '900',
    marginHorizontal: 5,
  },
  periodSwitch: {
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 1,
    padding: 2,
  },
  periodOption: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  periodOptionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  dialIconButton: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetsScroll: {
    gap: 7,
    paddingVertical: 2,
  },
  presetChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
  },
  presetChipText: {
    fontSize: 11.5,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  dialModalCard: {
    width: '100%',
    maxWidth: 320,
    borderRadius: 24,
    borderWidth: 1,
    padding: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  dialModalHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dialModalLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  dialReadoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  dialReadoutBox: {
    width: 56,
    height: 48,
    borderRadius: 13,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialReadoutNum: {
    fontSize: 22,
    fontWeight: '800',
  },
  dialReadoutColon: {
    fontSize: 22,
    fontWeight: '800',
    marginHorizontal: 6,
  },
  dialPeriodGroup: {
    flexDirection: 'column',
    borderRadius: 11,
    borderWidth: 1,
    padding: 3,
    marginLeft: 10,
    gap: 3,
  },
  dialPeriodBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 7,
    alignItems: 'center',
  },
  dialPeriodText: {
    fontSize: 11,
    fontWeight: '800',
  },
  clockFace: {
    width: DIAL_SIZE,
    height: DIAL_SIZE,
    borderRadius: DIAL_SIZE / 2,
    borderWidth: 1,
    position: 'relative',
    marginBottom: 12,
  },
  clockHandTrack: {
    position: 'absolute',
    left: DIAL_CENTER - 1.25,
    top: DIAL_CENTER - DIAL_RADIUS,
    width: 2.5,
    height: DIAL_RADIUS * 2,
    alignItems: 'center',
  },
  clockHandArm: {
    width: 2.5,
    height: DIAL_RADIUS,
    borderRadius: 2,
  },
  clockHandCounter: {
    width: 2.5,
    height: DIAL_RADIUS,
    backgroundColor: 'transparent',
  },
  clockCenterDot: {
    position: 'absolute',
    left: DIAL_CENTER - 4,
    top: DIAL_CENTER - 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    zIndex: 3,
  },
  clockMarker: {
    position: 'absolute',
    width: DIAL_ITEM_SIZE,
    height: DIAL_ITEM_SIZE,
    borderRadius: DIAL_ITEM_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  clockMarkerText: {
    fontSize: 13.5,
  },
  fineTuneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    height: 30,
    marginBottom: 14,
  },
  fineTuneBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 9,
    borderWidth: 1,
  },
  fineTuneBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  fineTuneLabel: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  dialHint: {
    fontSize: 12,
    fontWeight: '600',
    height: 30,
    lineHeight: 30,
    marginBottom: 14,
  },
  dialActionsRow: {
    width: '100%',
    flexDirection: 'row',
    gap: 10,
  },
  dialActionBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialCancelText: {
    fontSize: 14,
    fontWeight: '700',
  },
  dialConfirmText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
