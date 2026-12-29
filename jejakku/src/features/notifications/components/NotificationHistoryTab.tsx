import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import EmptyState from '../../../shared/components/EmptyState';
import { colors } from '../../../shared/constants/colors';
import { useNotifications } from '../contexts/NotificationContext';
import { routeToNotificationTarget } from '../services/notificationService';
import type {
  NotificationRoute,
} from '../types/notification';
import {
  notificationSharedStyles,
  notificationTints,
} from './notificationStyles';

function formatShortTime(isoString: string): string {
  const parsedDate = new Date(isoString);
  if (Number.isNaN(parsedDate.getTime())) {
    return isoString;
  }
  return parsedDate.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getRouteLabel(route: NotificationRoute): string {
  if (route === '/') {
    return 'Beranda';
  }
  if (route === '/tracking') {
    return 'Rekam Perjalanan';
  }
  if (route === '/record') {
    return 'Catat Lokasi';
  }
  if (route === '/timeline') {
    return 'Riwayat Jejak';
  }
  if (route === '/stats') {
    return 'Statistik';
  }
  if (route === '/search') {
    return 'Pencarian';
  }
  if (route === '/profile') {
    return 'Profil';
  }
  if (route === '/tracking-status') {
    return 'Status Perjalanan';
  }
  if (route === '/notifications') {
    return 'Notifikasi';
  }
  return 'Detail Jejak';
}

export default function NotificationHistoryTab() {
  const router = useRouter();
  const { notificationLogs, clearNotificationLogs } = useNotifications();
  return (
    <View>
      <View style={styles.headerRow}>
        <Text style={notificationSharedStyles.cardTitle}>
          Kotak Masuk ({notificationLogs.length})
        </Text>
        {notificationLogs.length > 0 && (
          <Pressable onPress={clearNotificationLogs}>
            <Text style={styles.clearLink}>Hapus Riwayat</Text>
          </Pressable>
        )}
      </View>

      {notificationLogs.length === 0 ? (
        <EmptyState
          title="Belum ada notifikasi"
          message="Pengingat dan pembaruan perjalanan yang masuk akan tersimpan di sini."
        />
      ) : (
        notificationLogs.map((entry) => {
          return (
            <Pressable
              key={entry.id}
              style={styles.logCard}
              onPress={() => routeToNotificationTarget(router, entry.payload)}
              accessibilityRole="button"
            >
              <View style={styles.topRow}>
                <View style={styles.iconWrap}>
                  <Ionicons
                    name={
                      entry.lifecycle === 'foreground'
                        ? 'notifications-outline'
                        : 'navigate-circle-outline'
                    }
                    size={19}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.bodyWrap}>
                  <View style={styles.titleRow}>
                    <Text style={styles.logTitle} numberOfLines={1}>
                      {entry.title}
                    </Text>
                    <Text style={styles.logTime}>
                      {formatShortTime(entry.timestampIso)}
                    </Text>
                  </View>
                  {entry.body.length > 0 && (
                    <Text style={styles.logBody}>{entry.body}</Text>
                  )}
                  <View style={styles.footerMeta}>
                    <Text style={styles.routeLabel}>
                      Tujuan: {getRouteLabel(entry.resolvedRoute)}
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={15}
                      color={colors.textLight}
                    />
                  </View>
                </View>
              </View>

            </Pressable>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  clearLink: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.danger,
  },
  logCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: notificationTints.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyWrap: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  logTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: '800',
    color: colors.text,
  },
  logTime: {
    fontSize: 10,
    color: colors.textLight,
  },
  logBody: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 17,
    marginTop: 3,
  },
  footerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 7,
  },
  routeLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
});
