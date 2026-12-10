import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export const NOTIFICATION_CHANNEL_ID = 'zimflix-updates';

/**
 * Foreground presentation. Zimflix does not ship a push token or schedule fake
 * notifications: this only controls how a real server notification would be
 * displayed if the notification service is configured.
 */
export function configureNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

export async function ensureNotificationChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(NOTIFICATION_CHANNEL_ID, {
    name: 'Zimflix updates',
    description: 'Release, creator, study and download updates.',
    // eslint-disable-next-line import/namespace -- AndroidImportance is exported at runtime by expo-notifications.
    importance: Notifications.AndroidImportance.DEFAULT,
    lightColor: '#75F044',
    vibrationPattern: [0, 180, 120, 180],
  });
}

export async function getNotificationPermission() {
  const current = await Notifications.getPermissionsAsync();
  return current.granted ? 'granted' : current.canAskAgain ? 'undetermined' : 'denied';
}

export async function requestNotificationPermission() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}
