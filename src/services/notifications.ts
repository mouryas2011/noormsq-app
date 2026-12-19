import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

/**
 * Safe-Mode Permission Service:
 * Requests ONLY POST_NOTIFICATIONS (for Namaz & reminder alerts).
 * Zero access to Contacts, Call Logs, Camera, SMS, or Location.
 */
export async function requestNotificationPermissionOnly(): Promise<'granted' | 'denied' | 'unsupported'> {
  try {
    if (Capacitor.isNativePlatform()) {
      const status = await LocalNotifications.requestPermissions();
      if (status.display === 'granted') {
        await scheduleDailyNamazReminders();
        return 'granted';
      }
      return 'denied';
    }

    if (typeof window !== 'undefined' && 'Notification' in window) {
      const result = await Notification.requestPermission();
      return result === 'granted' ? 'granted' : 'denied';
    }

    return 'unsupported';
  } catch {
    return 'denied';
  }
}

export async function scheduleDailyNamazReminders(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const existing = await LocalNotifications.getPending();
    if (existing.notifications.length > 0) return;

    const reminders = [
      { id: 101, title: 'Fajr Reminder — Noormsq', body: 'Start your day in Allah’s protection with Fajr prayer.', hour: 5, minute: 15 },
      { id: 102, title: 'Zuhr Reminder — Noormsq', body: 'Pause briefly for Zuhr prayer and earn morning barakah.', hour: 13, minute: 0 },
      { id: 103, title: 'Asr Reminder — Noormsq', body: 'Guard the middle prayer (Asr) before sunset.', hour: 16, minute: 30 },
      { id: 104, title: 'Maghrib Reminder — Noormsq', body: 'Time for Maghrib prayer — mark it in your tracker.', hour: 18, minute: 15 },
      { id: 105, title: 'Isha & Witr — Noormsq', body: 'Complete your day with Isha and Witr prayer.', hour: 20, minute: 0 },
    ];

    await LocalNotifications.schedule({
      notifications: reminders.map((r) => ({
        id: r.id,
        title: r.title,
        body: r.body,
        schedule: {
          on: { hour: r.hour, minute: r.minute },
          repeats: true,
          allowWhileIdle: true,
        },
        smallIcon: 'ic_stat_noormsq',
        iconColor: '#C89B3C',
      })),
    });
  } catch {
    // Non-blocking reminder setup
  }
}
