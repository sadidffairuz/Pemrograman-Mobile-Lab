import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../shared/constants/colors';
import { useNotifications } from '../contexts/NotificationContext';

const MAX_DISPLAYED_BADGE_COUNT = 9;

export default function NotificationBellButton() {
  const router = useRouter();
  const { unreadCount, pendingNotifications } = useNotifications();
  const hasUnread = unreadCount > 0;
  const hasPending = !hasUnread && pendingNotifications.length > 0;
  const badgeLabel =
    unreadCount > MAX_DISPLAYED_BADGE_COUNT
      ? `${MAX_DISPLAYED_BADGE_COUNT}+`
      : String(unreadCount);

  return (
    <Pressable
      onPress={() => router.push('/notifications')}
      style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
      accessibilityRole="button"
      accessibilityLabel={
        hasUnread
          ? `Buka pusat notifikasi, ${unreadCount} notifikasi belum dibaca`
          : 'Buka pusat notifikasi'
      }
    >
      <Ionicons
        name={hasUnread ? 'notifications' : 'notifications-outline'}
        size={21}
        color={colors.text}
      />
      {hasUnread && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badgeLabel}</Text>
        </View>
      )}
      {hasPending && <View style={styles.dot} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  buttonPressed: {
    opacity: 0.75,
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.background,
  },
  badgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '900',
  },
  dot: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
    borderWidth: 1.5,
    borderColor: colors.surface,
  },
});
