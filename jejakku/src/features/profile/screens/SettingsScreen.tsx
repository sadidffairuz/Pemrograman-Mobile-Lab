import * as Notifications from 'expo-notifications';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, Pressable, Text, View } from 'react-native';
import ScreenLayout, {
  screenStyles,
} from '../../../shared/components/ScreenLayout';
import { ensureLocalNotificationReady } from '../../notifications/services/notificationService';

export default function SettingsScreen() {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  const check = useCallback(() => {
    Notifications.getPermissionsAsync()
      .then((result) => setAllowed(result.status === 'granted'))
      .catch(() => setAllowed(false));
  }, []);

  useFocusEffect(check);

  // Periksa lagi setelah user kembali dari pengaturan HP
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => listener.remove();
  }, [check]);

  const allow = async () => {
    const status = await ensureLocalNotificationReady();
    if (status === 'granted') setAllowed(true);
    else await Linking.openSettings();
  };

  return (
    <ScreenLayout title="Pengaturan">
      <View style={screenStyles.card}>
        <Text style={screenStyles.heading}>
          Notifikasi {allowed ? 'aktif' : 'belum aktif'}
        </Text>
        <Text style={screenStyles.body}>
          Dipakai untuk pengingat harian dan status perekaman perjalanan.
        </Text>
        <Pressable
          style={screenStyles.button}
          onPress={allowed ? () => Linking.openSettings() : allow}
        >
          <Text style={screenStyles.buttonText}>
            {allowed ? 'Kelola di pengaturan HP' : 'Aktifkan notifikasi'}
          </Text>
        </Pressable>
      </View>

      <View style={screenStyles.card}>
        <Text style={screenStyles.heading}>Pengingat harian</Text>
        <Text style={screenStyles.body}>
          Pilih jam untuk diingatkan mencatat jejak.
        </Text>
        <Pressable
          style={screenStyles.button}
          onPress={() =>
            router.push({
              pathname: '/notifications',
              params: { tab: 'reminders' },
            })
          }
        >
          <Text style={screenStyles.buttonText}>Atur pengingat</Text>
        </Pressable>
      </View>
    </ScreenLayout>
  );
}
