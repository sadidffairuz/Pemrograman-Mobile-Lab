export type StaticNotificationRoute =
  | '/'
  | '/tracking'
  | '/record'
  | '/stats'
  | '/timeline'
  | '/search'
  | '/profile'
  | '/notifications'
  | '/tracking-status';

export type NotificationRoute =
  | StaticNotificationRoute
  | `/activity/${string}`;

export interface NotificationPayload {
  screen?: string;
  activityId?: string;
  message?: string;
  promoCode?: string;
  [key: string]: unknown;
}

export type NotificationLifecycleState =
  | 'foreground'
  | 'background'
  | 'cold-start';

export interface NotificationLogEntry {
  id: string;
  title: string;
  body: string;
  payload: NotificationPayload;
  resolvedRoute: NotificationRoute;
  usedFallback: boolean;
  lifecycle: NotificationLifecycleState;
  timestampIso: string;
}

export interface PendingNotificationItem {
  id: string;
  title: string;
  body: string;
  triggerSummary: string;
}

export type PushPermissionState =
  | 'granted'
  | 'denied'
  | 'undetermined'
  | 'unavailable';

export interface PushRegistrationResult {
  token: string | null;
  permissionStatus: PushPermissionState;
  isPhysicalDevice: boolean;
  channelConfigured: boolean;
  errorMessage: string | null;
}

export interface NotificationTargetResolution {
  href: NotificationRoute;
  usedFallback: boolean;
  reason: string;
}

export interface NotificationContextValue {
  expoPushToken: string | null;
  permissionStatus: PushPermissionState;
  isPhysicalDevice: boolean;
  channelConfigured: boolean;
  registrationError: string | null;
  isRegistering: boolean;
  lastScheduledNotificationId: string | null;
  pendingNotifications: PendingNotificationItem[];
  notificationLogs: NotificationLogEntry[];
  unreadCount: number;
  registerForPush: () => Promise<PushRegistrationResult>;
  sendInstantNotification: () => Promise<string | null>;
  sendDelayedNotification: (seconds?: number) => Promise<string | null>;
  scheduleDailyReminder: (hour: number, minute: number) => Promise<string | null>;
  cancelNotificationById: (notificationId: string) => Promise<boolean>;
  clearAllScheduledAndTray: () => Promise<void>;
  refreshPendingNotifications: () => Promise<void>;
  markAllAsRead: () => void;
  clearNotificationLogs: () => void;
}
