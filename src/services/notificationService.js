import { Platform } from 'react-native';
import { getTargetDaysArray } from '../utils/habitSchedule';

let Notifications = null;
try {
  Notifications = require('expo-notifications');
  if (Notifications && typeof Notifications.setNotificationHandler === 'function') {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
  }
} catch (_err) {
  Notifications = null;
}

const HABIT_CHANNEL_ID = 'habitflow-reminders';

export async function setupNotificationChannels() {
  if (!Notifications) return;
  if (Platform.OS === 'android') {
    try {
      await Notifications.setNotificationChannelAsync(HABIT_CHANNEL_ID, {
        name: 'Habit Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#7E69AB',
        sound: 'default',
        enableLights: true,
        enableVibrate: true,
      });
    } catch (err) {
      console.warn('Failed to set notification channel:', err);
    }
  }
}

export async function requestNotificationPermissions() {
  if (!Notifications) return false;
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    return finalStatus === 'granted';
  } catch (err) {
    console.warn('Error requesting notification permissions:', err);
    return false;
  }
}

/**
 * Schedule a daily reminder for a habit
 * @param {Object} habit - { id, name, reminder_time: "HH:MM", category }
 * @returns {Promise<string|null>} notificationId
 */
export async function scheduleHabitReminder(habit) {
  if (!Notifications || !habit.reminder_time || !habit.reminder_enabled) {
    return null;
  }

  try {
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) {
      return null;
    }

    await setupNotificationChannels();

    const [hoursStr, minutesStr] = habit.reminder_time.split(':');
    const hours = parseInt(hoursStr, 10);
    const minutes = parseInt(minutesStr, 10);

    if (isNaN(hours) || isNaN(minutes)) {
      return null;
    }

    const content = {
      title: `Habit Reminder: ${habit.name} ✨`,
      body: `Time to check in on your "${habit.name}" habit! Keep your streak flowing.`,
      sound: true,
      priority: Notifications.AndroidNotificationPriority.HIGH,
      data: { habitId: habit.id },
    };

    if (habit.frequency === 'weekdays' || habit.frequency === 'weekends') {
      const targetDays = getTargetDaysArray(habit.frequency);
      const ids = [];
      for (const jsDay of targetDays) {
        const id = await Notifications.scheduleNotificationAsync({
          content,
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: jsDay + 1, // 1 = Sunday ... 7 = Saturday
            hour: hours,
            minute: minutes,
            channelId: HABIT_CHANNEL_ID,
          },
        });
        if (id) ids.push(id);
      }
      return ids.length > 0 ? JSON.stringify(ids) : null;
    }

    const notificationId = await Notifications.scheduleNotificationAsync({
      content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: hours,
        minute: minutes,
        channelId: HABIT_CHANNEL_ID,
      },
    });

    return notificationId;
  } catch (err) {
    console.warn(`Failed to schedule reminder for habit ${habit.name}:`, err);
    return null;
  }
}

export async function cancelHabitReminder(notificationId) {
  if (!Notifications || !notificationId) return;
  try {
    let ids = [notificationId];
    if (typeof notificationId === 'string' && notificationId.startsWith('[')) {
      try {
        const parsed = JSON.parse(notificationId);
        if (Array.isArray(parsed)) ids = parsed;
      } catch (_e) {
        ids = [notificationId];
      }
    }
    for (const id of ids) {
      if (id) {
        await Notifications.cancelScheduledNotificationAsync(id);
      }
    }
  } catch (err) {
    console.warn('Failed to cancel notification:', err);
  }
}
