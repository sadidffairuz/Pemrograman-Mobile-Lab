import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors } from '../../constants/colors';
import { useNotifications } from '../../contexts/NotificationContext';
import {
  DAILY_REMINDER_DEFAULT_HOUR,
  DAILY_REMINDER_DEFAULT_MINUTE,
  DEFAULT_DELAY_SECONDS,
} from '../../services/notificationService';
import {
  notificationSharedStyles,
  notificationTints,
} from './notificationStyles';

interface RemindersTabProps {
  onFeedback: (message: string | null) => void;
}

function parseBoundedInteger(
  rawText: string,
  minValue: number,
  maxValue: number,
): number | null {
  const trimmed = rawText.trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }
  const numeric = Number(trimmed);
  if (!Number.isInteger(numeric) || numeric < minValue || numeric > maxValue) {
    return null;
  }
  return numeric;
}

function formatTwoDigits(value: number): string {
  return String(value).padStart(2, '0');
}

export default function RemindersTab({ onFeedback }: RemindersTabProps) {
  const {
    lastScheduledNotificationId,
    pendingNotifications,
    sendInstantNotification,
    sendDelayedNotification,
    scheduleDailyReminder,
    cancelNotificationById,
    clearAllScheduledAndTray,
    refreshPendingNotifications,
  } = useNotifications();

  const [hourInput, setHourInput] = useState(
    formatTwoDigits(DAILY_REMINDER_DEFAULT_HOUR),
  );
  const [minuteInput, setMinuteInput] = useState(
    formatTwoDigits(DAILY_REMINDER_DEFAULT_MINUTE),
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const handleSaveDailyReminder = async () => {
    const parsedHour = parseBoundedInteger(hourInput, 0, 23);
    const parsedMinute = parseBoundedInteger(minuteInput, 0, 59);

    if (parsedHour === null || parsedMinute === null) {
      setFormError('Masukkan jam (0–23) dan menit (0–59) yang valid.');
      return;
    }

    setFormError(null);
    setIsBusy(true);
    onFeedback(null);
    try {
      const scheduledId = await scheduleDailyReminder(parsedHour, parsedMinute);
      if (!scheduledId) {
        Alert.alert(
          'Izin Diperlukan',
          'Aktifkan izin notifikasi agar pengingat harian dapat dijadwalkan.',
        );
        return;
      }
      onFeedback(
        `Pengingat harian pukul ${formatTwoDigits(parsedHour)}:${formatTwoDigits(parsedMinute)} tersimpan.`,
      );
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Gagal menyimpan pengingat harian.',
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleSendNow = async () => {
    setIsBusy(true);
    onFeedback(null);
    try {
      const scheduledId = await sendInstantNotification();
      if (!scheduledId) {
        Alert.alert(
          'Izin Diperlukan',
          'Aktifkan izin notifikasi pada perangkat untuk mengirim pengingat.',
        );
        return;
      }
      onFeedback('Pengingat instan berhasil dikirim.');
    } catch (error) {
      Alert.alert(
        'Gagal Mengirim',
        error instanceof Error ? error.message : 'Terjadi kesalahan.',
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleSendDelayed = async () => {
    setIsBusy(true);
    onFeedback(null);
    try {
      const scheduledId = await sendDelayedNotification(DEFAULT_DELAY_SECONDS);
      if (!scheduledId) {
        Alert.alert(
          'Izin Diperlukan',
          'Aktifkan izin notifikasi untuk menjadwalkan pengingat.',
        );
        return;
      }
      onFeedback(`Pengingat akan muncul dalam ${DEFAULT_DELAY_SECONDS} detik.`);
    } catch (error) {
      Alert.alert(
        'Gagal Menjadwalkan',
        error instanceof Error ? error.message : 'Terjadi kesalahan.',
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleCancelItem = async (notificationId: string) => {
    setIsBusy(true);
    onFeedback(null);
    try {
      const canceled = await cancelNotificationById(notificationId);
      if (canceled) {
        onFeedback('Pengingat berhasil dibatalkan.');
      }
    } catch (error) {
      Alert.alert(
        'Gagal Membatalkan',
        error instanceof Error ? error.message : 'Terjadi kesalahan.',
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleClearAll = async () => {
    setIsBusy(true);
    onFeedback(null);
    try {
      await clearAllScheduledAndTray();
      onFeedback('Semua pengingat aktif telah dihapus.');
    } catch (error) {
      Alert.alert(
        'Gagal Menghapus',
        error instanceof Error ? error.message : 'Terjadi kesalahan.',
      );
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <View>
      <View style={notificationSharedStyles.card}>
        <Text style={notificationSharedStyles.cardTitle}>Pengingat Harian</Text>
        <Text style={notificationSharedStyles.cardSubtitle}>
          Atur waktu rutin untuk mengingatkanmu mencatat perjalanan setiap hari.
        </Text>
        <View style={styles.timeRow}>
          <View style={styles.timeField}>
            <Text style={notificationSharedStyles.inputLabel}>Jam (0–23)</Text>
            <TextInput
              value={hourInput}
              onChangeText={setHourInput}
              keyboardType="number-pad"
              maxLength={2}
              placeholder="08"
              placeholderTextColor={colors.textLight}
              style={styles.input}
            />
          </View>
          <View style={styles.timeField}>
            <Text style={notificationSharedStyles.inputLabel}>Menit (0–59)</Text>
            <TextInput
              value={minuteInput}
              onChangeText={setMinuteInput}
              keyboardType="number-pad"
              maxLength={2}
              placeholder="00"
              placeholderTextColor={colors.textLight}
              style={styles.input}
            />
          </View>
        </View>
        {formError && <Text style={styles.errorText}>{formError}</Text>}
        <Pressable
          style={[
            notificationSharedStyles.primaryButton,
            isBusy && notificationSharedStyles.disabled,
          ]}
          onPress={handleSaveDailyReminder}
          disabled={isBusy}
        >
          <Ionicons name="alarm-outline" size={18} color={colors.white} />
          <Text style={notificationSharedStyles.primaryButtonText}>
            Simpan Pengingat Harian
          </Text>
        </Pressable>
      </View>

      <View style={notificationSharedStyles.card}>
        <Text style={notificationSharedStyles.cardTitle}>
          Uji Pengingat Cepat
        </Text>
        <Text style={notificationSharedStyles.cardSubtitle}>
          Coba notifikasi lokal secara offline langsung dari perangkatmu.
        </Text>
        <View style={styles.quickRow}>
          <Pressable
            style={[
              notificationSharedStyles.primaryButton,
              styles.quickButton,
              isBusy && notificationSharedStyles.disabled,
            ]}
            onPress={handleSendNow}
            disabled={isBusy}
          >
            <Ionicons name="flash" size={16} color={colors.white} />
            <Text style={notificationSharedStyles.primaryButtonText}>
              Kirim Sekarang
            </Text>
          </Pressable>
          <Pressable
            style={[
              notificationSharedStyles.secondaryButton,
              styles.quickButton,
              isBusy && notificationSharedStyles.disabled,
            ]}
            onPress={handleSendDelayed}
            disabled={isBusy}
          >
            <Ionicons name="timer-outline" size={16} color={colors.primary} />
            <Text style={notificationSharedStyles.secondaryButtonText}>
              Tunda {DEFAULT_DELAY_SECONDS} Detik
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={notificationSharedStyles.card}>
        <View style={styles.listHeader}>
          <Text style={notificationSharedStyles.cardTitle}>
            Pengingat Aktif ({pendingNotifications.length})
          </Text>
          <Pressable onPress={refreshPendingNotifications}>
            <Text style={styles.refreshText}>Muat Ulang</Text>
          </Pressable>
        </View>

        {pendingNotifications.length === 0 ? (
          <Text style={styles.emptyText}>
            Belum ada pengingat yang sedang menunggu waktu kirim.
          </Text>
        ) : (
          pendingNotifications.map((item) => {
            const isLatest = item.id === lastScheduledNotificationId;
            return (
              <View key={item.id} style={styles.itemRow}>
                <View style={styles.itemContent}>
                  <View style={styles.itemTitleRow}>
                    <Text style={styles.itemTitle}>{item.title}</Text>
                    {isLatest && (
                      <View style={styles.latestBadge}>
                        <Text style={styles.latestBadgeText}>Terbaru</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.itemMeta}>{item.triggerSummary}</Text>
                </View>
                <Pressable
                  style={styles.cancelButton}
                  onPress={() => handleCancelItem(item.id)}
                  disabled={isBusy}
                >
                  <Text style={styles.cancelText}>Batal</Text>
                </Pressable>
              </View>
            );
          })
        )}

        {pendingNotifications.length > 0 && (
          <Pressable
            style={[
              styles.clearAllButton,
              isBusy && notificationSharedStyles.disabled,
            ]}
            onPress={handleClearAll}
            disabled={isBusy}
          >
            <Ionicons name="trash-outline" size={15} color={colors.danger} />
            <Text style={styles.clearAllText}>Hapus Semua</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  timeRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 10,
  },
  timeField: {
    flex: 1,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  errorText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.danger,
    marginBottom: 8,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quickButton: {
    flex: 1,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  refreshText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.primary,
  },
  emptyText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  itemContent: {
    flex: 1,
  },
  itemTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.text,
  },
  latestBadge: {
    backgroundColor: notificationTints.primarySoft,
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: 6,
  },
  latestBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.primary,
  },
  itemMeta: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: 2,
  },
  cancelButton: {
    backgroundColor: notificationTints.dangerSoft,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  cancelText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.danger,
  },
  clearAllButton: {
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
  },
  clearAllText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '800',
  },
});
