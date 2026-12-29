import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import NotificationHistoryTab from '../components/NotificationHistoryTab';
import NotificationTabBar, {
  type NotificationTabKey,
} from '../components/NotificationTabBar';
import { notificationTints } from '../components/notificationStyles';
import PushSettingsTab from '../components/PushSettingsTab';
import RemindersTab from '../components/RemindersTab';
import { colors } from '../../../shared/constants/colors';
import { useNotifications } from '../contexts/NotificationContext';

export default function NotificationsScreen() {
  const router = useRouter();
  const {
    pendingNotifications,
    unreadCount,
    markAllAsRead,
    refreshPendingNotifications,
  } = useNotifications();

  const [activeTab, setActiveTab] = useState<NotificationTabKey>('inbox');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      markAllAsRead();
      refreshPendingNotifications();
    }, [markAllAsRead, refreshPendingNotifications]),
  );

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/');
  };

  const handleSelectTab = (tab: NotificationTabKey) => {
    setActiveTab(tab);
    setFeedbackMessage(null);
    if (tab === 'inbox') {
      markAllAsRead();
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerRow}>
          <Pressable
            onPress={handleBack}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Kembali ke halaman sebelumnya"
          >
            <Ionicons name="arrow-back" size={21} color={colors.text} />
          </Pressable>
          <View style={styles.headerTextWrap}>
            <Text style={styles.eyebrow}>JEJAKKU</Text>
            <Text style={styles.title}>Notifikasi</Text>
          </View>
        </View>

        <NotificationTabBar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          inboxBadgeCount={unreadCount}
          remindersBadgeCount={pendingNotifications.length}
        />

        {feedbackMessage && (
          <View style={styles.feedbackBanner}>
            <Ionicons
              name="checkmark-circle"
              size={18}
              color={colors.primary}
            />
            <Text style={styles.feedbackText}>{feedbackMessage}</Text>
          </View>
        )}

        {activeTab === 'inbox' && <NotificationHistoryTab />}
        {activeTab === 'reminders' && (
          <RemindersTab onFeedback={setFeedbackMessage} />
        )}
        {activeTab === 'settings' && (
          <PushSettingsTab onFeedback={setFeedbackMessage} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 22,
    paddingBottom: 48,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextWrap: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    color: colors.primary,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.text,
    marginTop: 2,
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: notificationTints.primarySoft,
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
  },
  feedbackText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryDark,
  },
});
