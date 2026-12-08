import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Pass } from '@/types/sky';
import { cardinalName } from '@/utils/geo';
import { formatTime } from '@/utils/format';

import { readJson, StorageKeys, writeJson } from './storage';

const CHANNEL_ID = 'passes';
export const REMINDER_LEAD_MS = 10 * 60_000;

export type Reminder = { notificationId: string; passStart: number; name: string };
export type Reminders = Record<string, Reminder>;

/** Shows reminders even when the app is open. Called once from the root layout. */
export function configureNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/** Asks for the notification permission (and creates the Android channel). */
export async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    // On Android 13+, the permission prompt only shows once a channel exists.
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Passages au-dessus de moi',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function loadReminders(): Promise<Reminders> {
  const reminders = (await readJson<Reminders>(StorageKeys.reminders)) ?? {};
  // Drop the reminders of passes that are over.
  const now = Date.now();
  return Object.fromEntries(Object.entries(reminders).filter(([, r]) => r.passStart > now));
}

export type ScheduleResult = { ok: true; reminder: Reminder } | { ok: false; reason: string };

/** Local notification 10 minutes before the start of the pass. */
export async function schedulePassReminder(name: string, pass: Pass): Promise<ScheduleResult> {
  if (Platform.OS === 'web') return { ok: false, reason: 'Notifications indisponibles sur le web.' };
  if (!(await ensurePermission())) {
    return { ok: false, reason: 'Autorise les notifications dans les réglages du téléphone.' };
  }

  const fireAt = Math.max(Date.now() + 5_000, pass.start.getTime() - REMINDER_LEAD_MS);
  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: `${name} arrive au-dessus de toi`,
      body: `Passage à ${formatTime(pass.start)}, lève les yeux vers ${cardinalName(pass.startAzimuthDeg)} (jusqu'à ${Math.round(pass.maxElevationDeg)}° de hauteur).`,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(fireAt),
      channelId: CHANNEL_ID,
    },
  });

  return { ok: true, reminder: { notificationId, passStart: pass.start.getTime(), name } };
}

export async function cancelReminder(reminder: Reminder) {
  await Notifications.cancelScheduledNotificationAsync(reminder.notificationId).catch(() => {});
}

export async function saveReminders(reminders: Reminders) {
  await writeJson(StorageKeys.reminders, reminders);
}

/** Notification shown right away (plane alert, while the app is open). */
export async function notifyNow(title: string, body: string): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.scheduleNotificationAsync({
    content: { title, body, sound: true },
    trigger: Platform.OS === 'android' ? { channelId: CHANNEL_ID } : null,
  });
}
