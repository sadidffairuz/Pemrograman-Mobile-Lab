import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import type { Href } from 'expo-router';
import { Platform } from 'react-native';
import { colors } from '../../../shared/constants/colors';
import type {
  NotificationPayload,
  NotificationRoute,
  NotificationTargetResolution,
  PendingNotificationItem,
  PushPermissionState,
  PushRegistrationResult,
  StaticNotificationRoute,
} from '../types/notification';

export const ANDROID_DEFAULT_CHANNEL_ID = 'default';
export const ANDROID_CHANNEL_NAME = 'Pengingat Perjalanan Jejakku';
export const DEFAULT_FALLBACK_ROUTE: StaticNotificationRoute = '/';
export const DEFAULT_DELAY_SECONDS = 5;
export const EXPO_PUSH_ENDPOINT = 'https://exp.host/--/api/v2/push/send';
export const EXPO_PUSH_TOOL_URL = 'https://expo.dev/notifications';
export const DAILY_REMINDER_DEFAULT_HOUR = 8;
export const DAILY_REMINDER_DEFAULT_MINUTE = 0;

export const ALLOWED_STATIC_ROUTES: ReadonlySet<string> = new Set<string>([
  '/',
  '/tracking',
  '/record',
  '/stats',
  '/timeline',
  '/search',
  '/profile',
  '/notifications',
  '/tracking-status',
]);

//Lokal & terjadwal foreground
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

function padTwoDigits(value: number): string {
  return String(value).padStart(2, '0');
}

function formatTriggerSummary(
  trigger: Notifications.NotificationRequest['trigger'],
): string {
  if (!trigger || typeof trigger !== 'object' || !('type' in trigger)) {
    return 'Seketika';
  }

  if (trigger.type === 'daily' && 'hour' in trigger && 'minute' in trigger) {
    return `Harian pukul ${padTwoDigits(trigger.hour)}:${padTwoDigits(trigger.minute)}`;
  }

  if (trigger.type === 'timeInterval' && 'seconds' in trigger) {
    const suffix = trigger.repeats ? ' (berulang)' : ' (sekali)';
    return `Dalam ${trigger.seconds} detik${suffix}`;
  }

  if (trigger.type === 'date') {
    return 'Pada tanggal terjadwal';
  }

  if (trigger.type === 'weekly') {
    return 'Mingguan terjadwal';
  }

  return `Terjadwal (${trigger.type})`;
}

// pendaftaran token push
export async function ensureAndroidNotificationChannel(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return true;
  }

  try {
    await Notifications.setNotificationChannelAsync(ANDROID_DEFAULT_CHANNEL_ID, {
      name: ANDROID_CHANNEL_NAME,
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: colors.primary,
      sound: 'default',
    });
    return true;
  } catch {
    return false;
  }
}

export async function ensureLocalNotificationReady(): Promise<PushPermissionState> {
  if (Platform.OS === 'web') {
    return 'unavailable';
  }

  await ensureAndroidNotificationChannel();

  const existing = await Notifications.getPermissionsAsync();
  if (existing.status === 'granted') {
    return 'granted';
  }

  const requested = await Notifications.requestPermissionsAsync();
  if (requested.status === 'granted') {
    return 'granted';
  }

  if (requested.status === 'denied') {
    return 'denied';
  }

  return 'undetermined';
}

export const TRACKING_CHANNEL_ID = 'tracking-status';
export const TRACKING_NOTIFICATION_ID = 'jejakku-tracking-active';

export async function showTrackingNotification(): Promise<void> {
  if (Platform.OS === 'web') return;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(TRACKING_CHANNEL_ID, {
      name: 'Status Perekaman Perjalanan',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  if ((await ensureLocalNotificationReady()) !== 'granted') return;

  await Notifications.scheduleNotificationAsync({
    identifier: TRACKING_NOTIFICATION_ID,
    content: {
      title: 'Perjalanan sedang direkam',
      body: 'Biarkan Jejakku tetap terbuka. Ketuk untuk melihat status.',
      data: { screen: '/tracking-status' },
      sticky: true,
      autoDismiss: false,
    },
  
    trigger: Platform.OS === 'android' ? { channelId: TRACKING_CHANNEL_ID } : null,
  });
}

export async function dismissTrackingNotification(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.dismissNotificationAsync(TRACKING_NOTIFICATION_ID);
}

// Lokal & terjadwal instan
export async function scheduleInstantActivityNotification(): Promise<string> {
  const content: Notifications.NotificationContentInput = {
    title: 'Waktunya mencatat jejak!',
    body: 'Abadikan lokasi dan cerita perjalananmu hari ini di Jejakku.',
    sound: true,
    data: {
      screen: '/record',
      message: 'Pintasan pencatatan lokasi manual',
    },
  };

  return Notifications.scheduleNotificationAsync({
    content,
    trigger: null,
  });
}

// Lokal & terjadwal tunda
export async function scheduleDelayedActivityNotification(
  seconds: number = DEFAULT_DELAY_SECONDS,
): Promise<string> {
  const safeSeconds = Number.isFinite(seconds) && seconds >= 1 ? Math.floor(seconds) : DEFAULT_DELAY_SECONDS;

  const trigger: Notifications.TimeIntervalTriggerInput = {
    type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
    seconds: safeSeconds,
    repeats: false,
    channelId: Platform.OS === 'android' ? ANDROID_DEFAULT_CHANNEL_ID : undefined,
  };

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'Sesi pelacakan siap dimulai',
      body: `Pengingat ${safeSeconds} detik aktif. Ketuk untuk membuka mode Rekam perjalanan.`,
      sound: true,
      data: {
        screen: '/tracking',
        message: 'Pengingat tunda pelacakan otomatis',
      },
    },
    trigger,
  });
}

export async function scheduleDailyActivityReminder(
  hour: number,
  minute: number,
): Promise<string> {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new Error('Jam alarm harian harus bilangan bulat antara 0 sampai 23.');
  }

  if (!Number.isInteger(minute) || minute < 0 || minute > 59) {
    throw new Error('Menit alarm harian harus bilangan bulat antara 0 sampai 59.');
  }

  const trigger: Notifications.DailyTriggerInput = {
    type: Notifications.SchedulableTriggerInputTypes.DAILY,
    hour,
    minute,
    channelId: Platform.OS === 'android' ? ANDROID_DEFAULT_CHANNEL_ID : undefined,
  };

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'Pengingat Harian Jejakku',
      body: `Sudah pukul ${padTwoDigits(hour)}:${padTwoDigits(minute)}. Jangan lupa simpan tempat yang kamu kunjungi hari ini.`,
      sound: true,
      data: {
        screen: '/timeline',
        message: 'Alarm harian perjalanan',
      },
    },
    trigger,
  });
}

export async function cancelSpecificNotification(
  notificationId: string,
): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

export async function clearAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.dismissAllNotificationsAsync();
}

export async function getPendingScheduledNotifications(): Promise<
  PendingNotificationItem[]
> {
  if (Platform.OS === 'web') {
    return [];
  }

  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  return scheduled.map((request) => ({
    id: request.identifier,
    title: request.content.title ?? 'Tanpa judul',
    body: request.content.body ?? 'Tanpa isi pesan',
    triggerSummary: formatTriggerSummary(request.trigger),
  }));
}

function resolveProjectId(): string | undefined {
  const fromExpoConfig = Constants?.expoConfig?.extra?.eas?.projectId;
  if (typeof fromExpoConfig === 'string' && fromExpoConfig.trim().length > 0) {
    return fromExpoConfig.trim();
  }

  const fromEasConfig = Constants?.easConfig?.projectId;
  if (typeof fromEasConfig === 'string' && fromEasConfig.trim().length > 0) {
    return fromEasConfig.trim();
  }

  return undefined;
}

// pendaftaran token push
export async function registerForPushNotificationsAsync(): Promise<PushRegistrationResult> {
  if (!Device.isDevice) {
    return {
      token: null,
      permissionStatus: 'unavailable',
      isPhysicalDevice: false,
      channelConfigured: false,
      errorMessage:
        'Notifikasi push jarak jauh memerlukan perangkat fisik Android atau iOS. Emulator tidak dapat membuat token push yang valid.',
    };
  }

  const channelConfigured = await ensureAndroidNotificationChannel();

  const existingPermission = await Notifications.getPermissionsAsync();
  let finalStatus = existingPermission.status;

  if (finalStatus !== 'granted') {
    const requestedPermission = await Notifications.requestPermissionsAsync();
    finalStatus = requestedPermission.status;
  }

  if (finalStatus !== 'granted') {
    return {
      token: null,
      permissionStatus: finalStatus === 'denied' ? 'denied' : 'undetermined',
      isPhysicalDevice: true,
      channelConfigured,
      errorMessage:
        'Izin notifikasi belum diberikan. Aktifkan izin notifikasi pada pengaturan perangkat.',
    };
  }

  try {
    const projectId = resolveProjectId();
    const pushTokenResponse = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    );

    return {
      token: pushTokenResponse.data,
      permissionStatus: 'granted',
      isPhysicalDevice: true,
      channelConfigured,
      errorMessage: null,
    };
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return {
      token: null,
      permissionStatus: 'granted',
      isPhysicalDevice: true,
      channelConfigured,
      errorMessage: `Gagal mengambil ExponentPushToken: ${detail}. Pastikan aplikasi berjalan pada Development Build dengan projectId EAS dan kredensial FCM yang sudah dikonfigurasi.`,
    };
  }
}

export function isNotificationPayloadRecord(
  value: unknown,
): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function extractNotificationPayload(
  rawData: unknown,
): NotificationPayload {
  if (!isNotificationPayloadRecord(rawData)) {
    return {};
  }

  const payload: NotificationPayload = { ...rawData };

  if (typeof rawData.screen === 'string') {
    payload.screen = rawData.screen.trim();
  } else {
    delete payload.screen;
  }

  if (typeof rawData.activityId === 'string') {
    payload.activityId = rawData.activityId.trim();
  } else if (typeof rawData.activityId === 'number' && Number.isFinite(rawData.activityId)) {
    payload.activityId = String(rawData.activityId);
  } else {
    delete payload.activityId;
  }

  if (typeof rawData.message === 'string') {
    payload.message = rawData.message;
  } else {
    delete payload.message;
  }

  if (typeof rawData.promoCode === 'string') {
    payload.promoCode = rawData.promoCode;
  } else {
    delete payload.promoCode;
  }

  return payload;
}

export function resolveNotificationTarget(
  payload: NotificationPayload,
): NotificationTargetResolution {
  const rawScreen = payload.screen;

  if (!rawScreen) {
    return {
      href: DEFAULT_FALLBACK_ROUTE,
      usedFallback: true,
      reason: 'Payload tidak menyertakan properti screen; dialihkan ke Beranda.',
    };
  }

  if (ALLOWED_STATIC_ROUTES.has(rawScreen)) {
    return {
      href: rawScreen as StaticNotificationRoute,
      usedFallback: false,
      reason: `Rute statis valid: ${rawScreen}.`,
    };
  }

  if (rawScreen === '/activity/[id]') {
    if (payload.activityId && payload.activityId.length > 0) {
      const target: NotificationRoute = `/activity/${encodeURIComponent(payload.activityId)}`;
      return {
        href: target,
        usedFallback: false,
        reason: `Deep link dinamis detail jejak dengan ID ${payload.activityId}.`,
      };
    }

    return {
      href: DEFAULT_FALLBACK_ROUTE,
      usedFallback: true,
      reason: 'Rute /activity/[id] tidak memiliki activityId valid; dialihkan ke Beranda.',
    };
  }

  if (rawScreen.startsWith('/activity/')) {
    const rawId = rawScreen.slice('/activity/'.length).trim();
    if (rawId.length > 0 && !rawId.includes('/')) {
      const target: NotificationRoute = `/activity/${rawId}`;
      return {
        href: target,
        usedFallback: false,
        reason: `Deep link langsung detail jejak: ${target}.`,
      };
    }
  }

  return {
    href: DEFAULT_FALLBACK_ROUTE,
    usedFallback: true,
    reason: `Rute "${rawScreen}" tidak dikenali; dialihkan ke Beranda.`,
  };
}

export function routeToNotificationTarget(
  router: { push: (href: Href) => void },
  rawData: unknown,
): NotificationTargetResolution {
  const payload = extractNotificationPayload(rawData);
  const resolution = resolveNotificationTarget(payload);
  router.push(resolution.href as Href);
  return resolution;
}

// Pengujian push jarak jauh
export function buildSamplePushPayload(
  expoPushToken: string | null,
  screen: string,
  activityId?: string,
): Record<string, unknown> {
  const dataPayload: Record<string, string> = {
    screen,
    message: 'Uji push jarak jauh Jejakku',
  };

  if (activityId && activityId.trim().length > 0) {
    dataPayload.activityId = activityId.trim();
  }

  return {
    to: expoPushToken ?? 'ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]',
    title: 'Pembaruan Perjalanan Jejakku',
    body: 'Ketuk notifikasi ini untuk membuka halaman tujuan di aplikasi.',
    sound: 'default',
    data: dataPayload,
  };
}
