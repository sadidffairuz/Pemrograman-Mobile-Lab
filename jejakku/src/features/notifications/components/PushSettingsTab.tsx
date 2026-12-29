import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors } from '../../../shared/constants/colors';
import { useNotifications } from '../contexts/NotificationContext';
import {
  buildSamplePushPayload,
  EXPO_PUSH_ENDPOINT,
  EXPO_PUSH_TOOL_URL,
} from '../services/notificationService';
import {
  notificationSharedStyles,
  notificationTints,
} from './notificationStyles';

interface PushSettingsTabProps {
  onFeedback: (message: string | null) => void;
}

const PERMISSION_LABELS: Record<string, string> = {
  granted: 'Diizinkan',
  denied: 'Ditolak',
  undetermined: 'Belum diminta',
  unavailable: 'Tidak tersedia',
};

export default function PushSettingsTab({ onFeedback }: PushSettingsTabProps) {
  const {
    expoPushToken,
    permissionStatus,
    isPhysicalDevice,
    channelConfigured,
    registrationError,
    isRegistering,
    registerForPush,
  } = useNotifications();

  const [isDeveloperToolsOpen, setIsDeveloperToolsOpen] = useState(false);

  const samplePayloadJson = useMemo(() => {
    const payload = buildSamplePushPayload(expoPushToken, '/tracking');
    return JSON.stringify(payload, null, 2);
  }, [expoPushToken]);

  const handleActivatePush = async () => {
    onFeedback(null);
    const result = await registerForPush();
    if (result.token) {
      onFeedback('Notifikasi push berhasil diaktifkan untuk perangkat ini.');
    }
  };

  const handleCopyToken = async () => {
    if (!expoPushToken) {
      return;
    }
    await Clipboard.setStringAsync(expoPushToken);
    Alert.alert('Tersalin', 'Token perangkat berhasil disalin.');
  };

  const handleCopyPayload = async () => {
    await Clipboard.setStringAsync(samplePayloadJson);
    Alert.alert('Tersalin', 'Contoh payload JSON berhasil disalin.');
  };

  const channelStatusLabel =
    Platform.OS !== 'android'
      ? 'Otomatis'
      : channelConfigured
        ? 'Siap (MAX)'
        : 'Belum siap';

  return (
    <View>
      <View style={notificationSharedStyles.card}>
        <Text style={notificationSharedStyles.cardTitle}>
          Status Notifikasi Push
        </Text>
        <Text style={notificationSharedStyles.cardSubtitle}>
          Kelola izin pemberitahuan agar kamu tetap menerima pembaruan saat
          aplikasi tidak dibuka.
        </Text>

        <View style={styles.statusGrid}>
          <View style={styles.statusItem}>
            <Text style={styles.statusLabel}>Perangkat</Text>
            <Text style={styles.statusValue}>
              {isPhysicalDevice ? 'Fisik' : 'Emulator'}
            </Text>
          </View>
          <View style={styles.statusItem}>
            <Text style={styles.statusLabel}>Saluran</Text>
            <Text style={styles.statusValue}>{channelStatusLabel}</Text>
          </View>
          <View style={styles.statusItem}>
            <Text style={styles.statusLabel}>Izin</Text>
            <Text style={styles.statusValue}>
              {PERMISSION_LABELS[permissionStatus] ?? permissionStatus}
            </Text>
          </View>
        </View>

        <Pressable
          style={[
            notificationSharedStyles.primaryButton,
            isRegistering && notificationSharedStyles.disabled,
          ]}
          onPress={handleActivatePush}
          disabled={isRegistering}
        >
          {isRegistering ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Ionicons
              name={expoPushToken ? 'refresh-outline' : 'notifications-outline'}
              size={18}
              color={colors.white}
            />
          )}
          <Text style={notificationSharedStyles.primaryButtonText}>
            {isRegistering
              ? 'Memproses...'
              : expoPushToken
                ? 'Perbarui Token'
                : 'Aktifkan Notifikasi Push'}
          </Text>
        </Pressable>

        {registrationError && (
          <View style={styles.errorBox}>
            <Ionicons
              name="alert-circle-outline"
              size={18}
              color={colors.danger}
            />
            <Text style={styles.errorText}>{registrationError}</Text>
          </View>
        )}

        {expoPushToken && (
          <View style={styles.tokenSection}>
            <Text style={notificationSharedStyles.inputLabel}>
              Token Perangkat
            </Text>
            <Text style={styles.tokenText} selectable>
              {expoPushToken}
            </Text>
            <Pressable
              style={[
                notificationSharedStyles.secondaryButton,
                styles.tokenCopyButton,
              ]}
              onPress={handleCopyToken}
            >
              <Ionicons name="copy-outline" size={16} color={colors.primary} />
              <Text style={notificationSharedStyles.secondaryButtonText}>
                Salin Token
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      <View style={notificationSharedStyles.card}>
        <Pressable
          style={styles.accordionHeader}
          onPress={() => setIsDeveloperToolsOpen((current) => !current)}
          accessibilityRole="button"
          accessibilityState={{ expanded: isDeveloperToolsOpen }}
        >
          <View style={styles.accordionTitleWrap}>
            <Ionicons
              name="construct-outline"
              size={17}
              color={colors.textSecondary}
            />
            <Text style={styles.accordionTitle}>Alat Uji Pengembang</Text>
          </View>
          <Ionicons
            name={isDeveloperToolsOpen ? 'chevron-up' : 'chevron-down'}
            size={18}
            color={colors.textSecondary}
          />
        </Pressable>

        {isDeveloperToolsOpen && (
          <View style={styles.accordionBody}>
            <Text style={styles.helperText}>
              Kirim pengujian jarak jauh melalui {EXPO_PUSH_TOOL_URL} atau HTTP
              POST ke endpoint berikut:
            </Text>
            <Text style={styles.endpointText} selectable>
              {EXPO_PUSH_ENDPOINT}
            </Text>
            <View style={notificationSharedStyles.codeBox}>
              <Text style={notificationSharedStyles.codeText} selectable>
                {samplePayloadJson}
              </Text>
            </View>
            <Pressable
              style={[
                notificationSharedStyles.secondaryButton,
                styles.payloadCopyButton,
              ]}
              onPress={handleCopyPayload}
            >
              <Ionicons
                name="clipboard-outline"
                size={16}
                color={colors.primary}
              />
              <Text style={notificationSharedStyles.secondaryButtonText}>
                Salin Payload
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  statusGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  statusItem: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textLight,
  },
  statusValue: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.text,
    marginTop: 3,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: notificationTints.dangerSoft,
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: colors.danger,
  },
  tokenSection: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tokenText: {
    fontSize: 12,
    color: colors.text,
    backgroundColor: colors.background,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tokenCopyButton: {
    marginTop: 10,
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  accordionTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  accordionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  accordionBody: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  helperText: {
    fontSize: 11,
    lineHeight: 16,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  endpointText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 10,
  },
  payloadCopyButton: {
    marginTop: 10,
  },
});
