
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/colors';
import { getRecordingJourneyId } from '../hooks/useJourneyTracking';
import { listJourneys, listTrackPoints } from '../services/databaseService';

export default function TrackingStatusScreen() {
 
  const [trip, setTrip] = useState<TripStatus | null>(null);

  const load = useCallback(async () => {
    const id = getRecordingJourneyId();
    const journey = (await listJourneys()).find((item) => item.id === id);
    if (!journey) {
      setTrip(null);
      return;
    }
    const started = new Date(journey.startedAt);
    setTrip({
      startedAt: started.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      minutes: Math.floor((Date.now() - started.getTime()) / 60000),
      points: points.length,
    });
  }, []);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={styles.screen}>
      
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
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 22,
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
