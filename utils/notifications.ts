import { Platform } from 'react-native';
import { Asset } from '../store/useAssetStore';
import { addDays, differenceInDays, startOfDay } from 'date-fns';

// Dynamic loading of expo-notifications to avoid crashes on platforms/environments
// where native modules (like PushTokenManager) are missing.
let NotificationsModule: any = null;

async function getNotifications() {
  if (NotificationsModule) return NotificationsModule;
  if (Platform.OS === 'web') return null; // Notifications not supported in simple web view here

  try {
    const mod = await import('expo-notifications');
    // Metro interop can put exports under `default`.
    const Notifications = (mod as any)?.default ?? mod;

    // If the module is only partially available, don't keep it around.
    if (typeof Notifications?.setNotificationHandler !== 'function') {
      console.warn('Notifications module loaded without required API.');
      return null;
    }

    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });

    NotificationsModule = Notifications;
    return NotificationsModule;
  } catch (error) {
    console.warn('Notifications module failed to load:', error);
    NotificationsModule = null;
    return null;
  }
}

// Request notification permissions
export async function requestNotificationPermissions(): Promise<boolean> {
  const Notifications = await getNotifications();
  if (!Notifications) return false;

  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') return false;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('main', {
        name: 'LifeSpan Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#10b981',
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: true,
      });
    }

    return true;
  } catch (error) {
    console.error('Error requesting permissions:', error);
    return false;
  }
}

// Calculate notification date
export function calculateNotificationDate(
  lastLogDate: string,
  frequencyDays: number,
  reminderDaysBefore: number = 3
): Date {
  const lastDate = new Date(lastLogDate);
  const dueDate = addDays(lastDate, frequencyDays);
  const notificationDate = addDays(dueDate, -reminderDaysBefore);

  const now = new Date();
  if (notificationDate <= now) {
    return addDays(now, 1);
  }

  return notificationDate;
}

// Schedule a notification for an asset
export async function scheduleNotificationForAsset(
  asset: Asset,
  reminderDaysBefore: number = 3
): Promise<string | null> {
  const Notifications = await getNotifications();
  if (!Notifications) return null;

  try {
    if (typeof Notifications?.scheduleNotificationAsync !== 'function') return null;
    if (typeof Notifications?.getAllScheduledNotificationsAsync !== 'function') return null;

    await cancelNotificationForAsset(asset.id);

    const notificationDate = calculateNotificationDate(
      asset.lastLogDate,
      asset.frequencyDays,
      reminderDaysBefore
    );

    const daysUntilDue = differenceInDays(
      startOfDay(addDays(new Date(asset.lastLogDate), asset.frequencyDays)),
      startOfDay(new Date())
    );

    let title: string;
    let body: string;

    if (daysUntilDue <= 0) {
      title = '⚠️ Overdue!';
      body = `${asset.name} was due ${Math.abs(daysUntilDue)} days ago`;
    } else if (daysUntilDue === 1) {
      title = '🔔 Due Tomorrow';
      body = `${asset.name} needs attention tomorrow`;
    } else {
      title = '📅 Reminder';
      body = `${asset.name} needs attention in ${daysUntilDue} days`;
    }

    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { assetId: asset.id, type: 'maintenance_reminder' },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: notificationDate,
      },
    });

    return identifier;
  } catch (error) {
    console.error('Error scheduling notification:', error);
    return null;
  }
}

// Cancel notification for a specific asset
export async function cancelNotificationForAsset(assetId: string): Promise<void> {
  const Notifications = await getNotifications();
  if (!Notifications) return;

  try {
    if (typeof Notifications?.getAllScheduledNotificationsAsync !== 'function') return;
    if (typeof Notifications?.cancelScheduledNotificationAsync !== 'function') return;

    const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();
    const assetNotifications = scheduledNotifications.filter(
      (notification: any) =>
        notification.content.data &&
        notification.content.data.assetId === assetId
    );

    for (const notification of assetNotifications) {
      await Notifications.cancelScheduledNotificationAsync(notification.identifier);
    }
  } catch (error) {
    console.error('Error canceling notification:', error);
  }
}

// Cancel all scheduled notifications
export async function cancelAllNotifications(): Promise<void> {
  const Notifications = await getNotifications();
  if (!Notifications) return;

  try {
    if (typeof Notifications?.cancelAllScheduledNotificationsAsync !== 'function') return;
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Error canceling all notifications:', error);
  }
}

// Get all scheduled notifications
export async function getScheduledNotifications(): Promise<any[]> {
  const Notifications = await getNotifications();
  if (!Notifications) return [];

  try {
    if (typeof Notifications?.getAllScheduledNotificationsAsync !== 'function') return [];
    return await Notifications.getAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Error getting scheduled notifications:', error);
    return [];
  }
}

// Schedule notifications for all
export async function scheduleNotificationsForAllAssets(
  assets: Asset[],
  reminderDaysBefore: number = 3
): Promise<void> {
  for (const asset of assets) {
    await scheduleNotificationForAsset(asset, reminderDaysBefore);
  }
}

// Check if enabled
export async function areNotificationsEnabled(): Promise<boolean> {
  const Notifications = await getNotifications();
  if (!Notifications) return false;

  try {
    if (typeof Notifications?.getPermissionsAsync !== 'function') return false;
    const { status } = await Notifications.getPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

// Badge count helpers
export async function getBadgeCount(): Promise<number> {
  const Notifications = await getNotifications();
  if (!Notifications) return 0;

  try {
    if (typeof Notifications?.getBadgeCountAsync !== 'function') return 0;
    return await Notifications.getBadgeCountAsync();
  } catch {
    return 0;
  }
}

export async function setBadgeCount(count: number): Promise<void> {
  const Notifications = await getNotifications();
  if (!Notifications) return;

  try {
    if (typeof Notifications?.setBadgeCountAsync !== 'function') return;
    await Notifications.setBadgeCountAsync(count);
  } catch (error) {
    console.error('Error setting badge count:', error);
  }
}
