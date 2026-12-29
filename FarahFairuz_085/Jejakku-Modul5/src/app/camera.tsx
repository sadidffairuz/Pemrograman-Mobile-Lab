import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions, type CameraType } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library/legacy';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';

export default function CameraScreen() {
  const router = useRouter();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [capturing, setCapturing] = useState(false);

  const capture = async () => {
    if (!cameraRef.current || capturing) return;
    setCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.85 });
      if (!photo?.uri) throw new Error('Foto tidak berhasil dibuat.');
      if (!mediaPermission?.granted) {
        const result = await requestMediaPermission();
        if (!result.granted) {
          Alert.alert('Foto diambil', 'Izin galeri ditolak. Foto tersedia sementara dan belum disimpan ke galeri.');
          return;
        }
      }
      await MediaLibrary.createAssetAsync(photo.uri);
      Alert.alert('Berhasil', 'Foto perjalanan disimpan ke galeri perangkat.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Kamera', error instanceof Error ? error.message : 'Gagal mengambil foto.');
    } finally {
      setCapturing(false);
    }
  };

  if (!permission) return <View style={styles.center}><ActivityIndicator color="#fff" /></View>;
  if (!permission.granted) return (
    <View style={styles.center}>
      <Ionicons name="camera-outline" size={42} color="#fff" />
      <Text style={styles.permissionText}>Jejakku memerlukan izin kamera untuk mengambil foto tempat.</Text>
      <Pressable style={styles.action} onPress={requestPermission}><Text style={styles.actionText}>Izinkan Kamera</Text></Pressable>
      <Pressable onPress={() => router.back()}><Text style={styles.cancel}>Kembali</Text></Pressable>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing={facing} />
      <View style={styles.topBar}>
        <Pressable style={styles.round} onPress={() => router.back()}><Ionicons name="close" size={23} color="#fff" /></Pressable>
        <Text style={styles.heading}>Foto Perjalanan</Text>
        <Pressable style={styles.round} onPress={() => setFacing((v) => v === 'back' ? 'front' : 'back')}><Ionicons name="camera-reverse" size={22} color="#fff" /></Pressable>
      </View>
      <View style={styles.bottomBar}>
        <Pressable style={styles.shutterOuter} disabled={capturing} onPress={capture}>
          {capturing ? <ActivityIndicator color={colors.primary} /> : <View style={styles.shutterInner} />}
        </Pressable>
        <Text style={styles.hint}>Ambil foto kenangan tempat yang kamu kunjungi</Text>
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' }, center: { flex: 1, backgroundColor: '#17211c', alignItems: 'center', justifyContent: 'center', padding: 28 },
  permissionText: { color: '#fff', textAlign: 'center', marginVertical: 18, lineHeight: 22 }, action: { backgroundColor: colors.accent, paddingHorizontal: 22, paddingVertical: 13, borderRadius: 14 }, actionText: { color: '#201b15', fontWeight: '800' }, cancel: { color: '#fff', marginTop: 18 },
  topBar: { position: 'absolute', top: 48, left: 20, right: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, round: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' }, heading: { color: '#fff', fontSize: 16, fontWeight: '800' },
  bottomBar: { position: 'absolute', bottom: 34, left: 20, right: 20, alignItems: 'center' }, shutterOuter: { width: 78, height: 78, borderRadius: 39, borderWidth: 5, borderColor: '#fff', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.15)' }, shutterInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#fff' }, hint: { color: '#fff', fontSize: 12, marginTop: 14, textAlign: 'center' },
});
