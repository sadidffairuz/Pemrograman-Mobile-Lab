import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../shared/constants/colors';
import { notificationTints } from './notificationStyles';

export type NotificationTabKey = 'inbox' | 'reminders' | 'settings';

interface NotificationTabBarProps {
  activeTab: NotificationTabKey;
  onSelectTab: (tab: NotificationTabKey) => void;
  inboxBadgeCount?: number;
  remindersBadgeCount?: number;
}

const TAB_ITEMS: ReadonlyArray<{ key: NotificationTabKey; label: string }> = [
  { key: 'inbox', label: 'Masuk' },
  { key: 'reminders', label: 'Pengingat' },
  { key: 'settings', label: 'Pengaturan' },
];

export default function NotificationTabBar({
  activeTab,
  onSelectTab,
  inboxBadgeCount = 0,
  remindersBadgeCount = 0,
}: NotificationTabBarProps) {
  const getBadgeCount = (key: NotificationTabKey): number => {
    if (key === 'inbox') {
      return inboxBadgeCount;
    }
    if (key === 'reminders') {
      return remindersBadgeCount;
    }
    return 0;
  };

  return (
    <View style={styles.container}>
      {TAB_ITEMS.map((tab) => {
        const isActive = activeTab === tab.key;
        const badgeCount = getBadgeCount(tab.key);

        return (
          <Pressable
            key={tab.key}
            style={[styles.tab, isActive && styles.activeTab]}
            onPress={() => onSelectTab(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <Text style={[styles.tabText, isActive && styles.activeTabText]}>
              {tab.label}
            </Text>
            {badgeCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {badgeCount > 9 ? '9+' : String(badgeCount)}
                </Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: notificationTints.track,
    borderRadius: 16,
    padding: 4,
    marginBottom: 18,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 12,
  },
  activeTab: {
    backgroundColor: colors.surface,
    elevation: 2,
    shadowColor: notificationTints.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  activeTabText: {
    color: colors.primary,
    fontWeight: '800',
  },
  badge: {
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 4,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '800',
  },
});
