/** Halaman Status Perjalanan (`/tracking-status`), tujuan ketukan notifikasi. */
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/colors';
import { getRecordingJourneyId } from '../hooks/useJourneyTracking';
import { listJourneys, listTrackPoints } from '../services/databaseService';

interface TripStatus {
  startedAt: string;
  minutes: number;
  points: number;
}

export default function TrackingStatusScreen() {
  const router = useRouter();
  const [trip, setTrip] = useState<TripStatus | null>(null);

  const load = useCallback(async () => {
    const id = getRecordingJourneyId();
    const journey = (await listJourneys()).find((item) => item.id === id);
    if (!journey) {
      setTrip(null);
      return;
    }
    const points = await listTrackPoints(journey.id);
    const started = new Date(journey.startedAt);
    setTrip({
      startedAt: started.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      minutes: Math.floor((Date.now() - started.getTime()) / 60000),
      points: points.length,
    });
  }, []);

  // Muat saat halaman dibuka, lalu perbarui tiap 5 detik
  useFocusEffect(
    useCallback(() => {
      const refresh = () => load().catch(() => undefined);
      refresh();
      const timer = setInterval(refresh, 5000);
      return () => clearInterval(timer);
    }, [load]),
  );

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Status Perjalanan</Text>
      <View style={styles.card}>
        {trip ? (
          <>
            <Text style={styles.status}>Sedang direkam</Text>
            <Text style={styles.text}>Mulai pukul {trip.startedAt}</Text>
            <Text style={styles.text}>Durasi {trip.minutes} menit</Text>
            <Text style={styles.text}>{trip.points} titik GPS tersimpan</Text>
          </>
        ) : (
          <Text style={styles.text}>Tidak ada perjalanan yang sedang direkam.</Text>
        )}
      </View>
      <Pressable style={styles.button} onPress={back}>
        <Text style={styles.buttonText}>Kembali</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 22,
    // Jarak aman dari status bar tanpa dependency tambahan
    paddingTop: (StatusBar.currentHeight ?? 44) + 16,
  },
  title: { fontSize: 24, fontWeight: '900', color: colors.text, marginBottom: 16 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    gap: 8,
  },
  status: { fontSize: 16, fontWeight: '800', color: colors.primary },
  text: { fontSize: 13, color: colors.textSecondary },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 15,
    padding: 15,
    marginTop: 18,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '800' },
});
