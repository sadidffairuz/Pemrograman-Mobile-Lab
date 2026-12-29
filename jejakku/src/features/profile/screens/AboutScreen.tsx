import Constants from 'expo-constants';
import { Text, View } from 'react-native';
import ScreenLayout, {
  screenStyles,
} from '../../../shared/components/ScreenLayout';

const FEATURES = [
  { title: 'Catat lokasi', text: 'Simpan tempat yang kamu kunjungi beserta catatan.' },
  { title: 'Rekam perjalanan', text: 'Titik GPS tersimpan otomatis saat aplikasi terbuka.' },
  { title: 'Riwayat dan pencarian', text: 'Temukan kembali jejak yang pernah kamu simpan.' },
  { title: 'Statistik', text: 'Lihat ringkasan tempat dan perjalananmu.' },
  { title: 'Pengingat', text: 'Notifikasi harian agar kamu tidak lupa mencatat.' },
];

export default function AboutScreen() {
  return (
    <ScreenLayout title="Tentang Jejakku">
      <View style={screenStyles.card}>
        <Text style={screenStyles.heading}>Jejakku</Text>
        <Text style={screenStyles.body}>
          Jurnal perjalanan pribadi. Versi {Constants.expoConfig?.version ?? '1.0.0'}
        </Text>
      </View>

      {FEATURES.map((feature) => (
        <View key={feature.title} style={screenStyles.card}>
          <Text style={screenStyles.heading}>{feature.title}</Text>
          <Text style={screenStyles.body}>{feature.text}</Text>
        </View>
      ))}

      <View style={screenStyles.card}>
        <Text style={screenStyles.heading}>Datamu</Text>
        <Text style={screenStyles.body}>
          Jejak disimpan di HP ini. Akun dikelola oleh Supabase, dan alamat
          dicari melalui © OpenStreetMap contributors.
        </Text>
      </View>
    </ScreenLayout>
  );
}
