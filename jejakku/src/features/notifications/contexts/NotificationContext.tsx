import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { useAuth } from '../../auth/hooks/useAuth';
import { useNotificationObserver } from '../hooks/useNotificationObserver';
import {
  cancelSpecificNotification,
  clearAllNotifications,
  dismissTrackingNotification,
  DEFAULT_DELAY_SECONDS,
  ensureLocalNotificationReady,
  getPendingScheduledNotifications,
  registerForPushNotificationsAsync,
  scheduleDailyActivityReminder,
  scheduleDelayedActivityNotification,
  scheduleInstantActivityNotification,
} from '../services/notificationService';
import type {
  NotificationContextValue,
  NotificationLogEntry,
  PendingNotificationItem,
  PushPermissionState,
  PushRegistrationResult,
} from '../types/notification';

const MAX_LOG_ENTRIES = 50;

const NotificationContext = createContext<NotificationContextValue | undefined>(
  undefined,
);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] =
    useState<PushPermissionState>(
    Platform.OS === 'web' ? 'unavailable' : 'undetermined',
  );
  const [isPhysicalDevice] = useState<boolean>(() => Boolean(Device.isDevice));
  const [channelConfigured, setChannelConfigured] = useState<boolean>(
    Platform.OS !== 'android',
  );
  const [registrationError, setRegistrationError] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [lastScheduledNotificationId, setLastScheduledNotificationId] = useState<
    string | null
  >(null);
  const [pendingNotifications, setPendingNotifications] = useState<
    PendingNotificationItem[]
  >([]);
  const [notificationLogs, setNotificationLogs] = useState<
    NotificationLogEntry[]
  >([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const refreshPendingNotifications = useCallback(async () => {
    try {
      const items = await getPendingScheduledNotifications();
      setPendingNotifications(items);
    } catch {
      setPendingNotifications([]);
    }
  }, []);

  const handleNotificationEvent = useCallback((entry: NotificationLogEntry) => {
    setNotificationLogs((previous) => {
      if (previous.some((item) => item.id === entry.id)) {
        return previous;
      }
      return [entry, ...previous].slice(0, MAX_LOG_ENTRIES);
    });
    setUnreadCount((previous) => previous + 1);
  }, []);

  // Hapus notifikasi status yang tertinggal jika aplikasi sebelumnya ditutup paksa
  useEffect(() => {
    dismissTrackingNotification().catch(() => undefined);
  }, []);

  useNotificationObserver({
    isAuthResolved: !isAuthLoading,
    isAuthenticated: Boolean(user),
    onNotificationEvent: handleNotificationEvent,
  });

  useEffect(() => {
    getPendingScheduledNotifications()
      .then(setPendingNotifications)
      .catch(() => setPendingNotifications([]));

    if (Platform.OS === 'web') {
      return;
    }

    Notifications.getPermissionsAsync()
      .then((result) => {
        if (result.status === 'granted') {
          setPermissionStatus('granted');
        } else if (result.status === 'denied') {
          setPermissionStatus('denied');
        } else {
          setPermissionStatus('undetermined');
        }
      })
      .catch(() => undefined);
  }, []);

  const registerForPush = useCallback(async (): Promise<PushRegistrationResult> => {
    setIsRegistering(true);
    setRegistrationError(null);
    try {
      const result = await registerForPushNotificationsAsync();
      setPermissionStatus(result.permissionStatus);
      setChannelConfigured(result.channelConfigured);
      setExpoPushToken(result.token);
      setRegistrationError(result.errorMessage);
      return result;
    } finally {
      setIsRegistering(false);
    }
  }, []);

  const ensurePermissionForLocal = useCallback(async (): Promise<boolean> => {
    const status = await ensureLocalNotificationReady();
    setPermissionStatus(status);
    if (status === 'granted' && Platform.OS === 'android') {
      setChannelConfigured(true);
    }
    return status === 'granted';
  }, []);

  const sendInstantNotification = useCallback(async (): Promise<string | null> => {
    const ready = await ensurePermissionForLocal();
    if (!ready) {
      return null;
    }
    const id = await scheduleInstantActivityNotification();
    setLastScheduledNotificationId(id);
    await refreshPendingNotifications();
    return id;
  }, [ensurePermissionForLocal, refreshPendingNotifications]);

  const sendDelayedNotification = useCallback(
    async (seconds: number = DEFAULT_DELAY_SECONDS): Promise<string | null> => {
      const ready = await ensurePermissionForLocal();
      if (!ready) {
        return null;
      }
      const id = await scheduleDelayedActivityNotification(seconds);
      setLastScheduledNotificationId(id);
      await refreshPendingNotifications();
      return id;
    },
    [ensurePermissionForLocal, refreshPendingNotifications],
  );

  const scheduleDailyReminder = useCallback(
    async (hour: number, minute: number): Promise<string | null> => {
      const ready = await ensurePermissionForLocal();
      if (!ready) {
        return null;
      }
      const id = await scheduleDailyActivityReminder(hour, minute);
      setLastScheduledNotificationId(id);
      await refreshPendingNotifications();
      return id;
    },
    [ensurePermissionForLocal, refreshPendingNotifications],
  );

  const cancelNotificationById = useCallback(
    async (notificationId: string): Promise<boolean> => {
      if (!notificationId.trim()) {
        return false;
      }
      await cancelSpecificNotification(notificationId);
      setLastScheduledNotificationId((current) =>
        current === notificationId ? null : current,
      );
      await refreshPendingNotifications();
      return true;
    },
    [refreshPendingNotifications],
  );

  const clearAllScheduledAndTray = useCallback(async (): Promise<void> => {
    await clearAllNotifications();
    setLastScheduledNotificationId(null);
    await refreshPendingNotifications();
  }, [refreshPendingNotifications]);

  const markAllAsRead = useCallback(() => {
    setUnreadCount(0);
  }, []);

  const clearNotificationLogs = useCallback(() => {
    setNotificationLogs([]);
    setUnreadCount(0);
  }, []);

  const value = useMemo<NotificationContextValue>(
    () => ({
      expoPushToken,
      permissionStatus,
      isPhysicalDevice,
      channelConfigured,
      registrationError,
      isRegistering,
      lastScheduledNotificationId,
      pendingNotifications,
      notificationLogs,
      unreadCount,
      registerForPush,
      sendInstantNotification,
      sendDelayedNotification,
      scheduleDailyReminder,
      cancelNotificationById,
      clearAllScheduledAndTray,
      refreshPendingNotifications,
      markAllAsRead,
      clearNotificationLogs,
    }),
    [
      expoPushToken,
      permissionStatus,
      isPhysicalDevice,
      channelConfigured,
      registrationError,
      isRegistering,
      lastScheduledNotificationId,
      pendingNotifications,
      notificationLogs,
      unreadCount,
      registerForPush,
      sendInstantNotification,
      sendDelayedNotification,
      scheduleDailyReminder,
      cancelNotificationById,
      clearAllScheduledAndTray,
      refreshPendingNotifications,
      markAllAsRead,
      clearNotificationLogs,
    ],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export function useNotifications(): NotificationContextValue {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      'useNotifications harus dipanggil di dalam NotificationProvider.',
    );
  }
  return context;
}
