import * as Notifications from 'expo-notifications';
import type { Href } from 'expo-router';
import { useRootNavigationState, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import {
  extractNotificationPayload,
  resolveNotificationTarget,
} from '../services/notificationService';
import type {
  NotificationLifecycleState,
  NotificationLogEntry,
  NotificationRoute,
} from '../types/notification';

interface UseNotificationObserverOptions {
  isAuthResolved: boolean;
  isAuthenticated: boolean;
  onNotificationEvent: (entry: NotificationLogEntry) => void;
}

function createLogEntry(
  notification: Notifications.Notification,
  lifecycle: NotificationLifecycleState,
): NotificationLogEntry {
  const payload = extractNotificationPayload(notification.request.content.data);
  const resolution = resolveNotificationTarget(payload);

  return {
    id: `${notification.request.identifier}-${lifecycle}-${notification.date}`,
    title: notification.request.content.title ?? 'Notifikasi Jejakku',
    body: notification.request.content.body ?? '',
    payload,
    resolvedRoute: resolution.href,
    usedFallback: resolution.usedFallback,
    lifecycle,
    timestampIso: new Date().toISOString(),
  };
}

export function useNotificationObserver({
  isAuthResolved,
  isAuthenticated,
  onNotificationEvent,
}: UseNotificationObserverOptions): void {
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();
  const isNavigationReady = Boolean(rootNavigationState?.key);

  const receivedSubscriptionRef = useRef<Notifications.EventSubscription | null>(null);
  const responseSubscriptionRef = useRef<Notifications.EventSubscription | null>(null);
  const handledResponseIdsRef = useRef<Set<string>>(new Set<string>());
  const [pendingRoute, setPendingRoute] = useState<NotificationRoute | null>(null);
  const onEventRef = useRef(onNotificationEvent);

  useEffect(() => {
    onEventRef.current = onNotificationEvent;
  }, [onNotificationEvent]);

  useEffect(() => {
    if (!pendingRoute || !isNavigationReady || !isAuthResolved || !isAuthenticated) {
      return;
    }

    const timerId = setTimeout(() => {
      router.navigate(pendingRoute as Href);
      setPendingRoute(null);
    }, 0);

    return () => clearTimeout(timerId);
  }, [pendingRoute, isNavigationReady, isAuthResolved, isAuthenticated, router]);

  useEffect(() => {
    if (Platform.OS === 'web') {
      return;
    }

    const handleResponse = (
      response: Notifications.NotificationResponse | null,
      lifecycle: NotificationLifecycleState,
    ) => {
      if (!response) {
        return;
      }

      const responseKey = `${response.notification.request.identifier}:${response.notification.date}`;
      if (handledResponseIdsRef.current.has(responseKey)) {
        return;
      }
      handledResponseIdsRef.current.add(responseKey);

      const entry = createLogEntry(response.notification, lifecycle);
      onEventRef.current(entry);

      setPendingRoute(entry.resolvedRoute);
      Notifications.clearLastNotificationResponseAsync().catch(() => undefined);
    };

    // penerima notifikasi
    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        handleResponse(response, 'cold-start');
      })
      .catch(() => undefined);

    receivedSubscriptionRef.current =
      Notifications.addNotificationReceivedListener((notification) => {
        const entry = createLogEntry(notification, 'foreground');
        onEventRef.current(entry);
      });

    responseSubscriptionRef.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        handleResponse(response, 'background');
      });

    return () => {
      receivedSubscriptionRef.current?.remove();
      responseSubscriptionRef.current?.remove();
      receivedSubscriptionRef.current = null;
      responseSubscriptionRef.current = null;
    };
  }, []);
}