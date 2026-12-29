import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as MediaLibrary from 'expo-media-library/legacy';
import * as Network from 'expo-network';
import * as Battery from 'expo-battery';
import { Accelerometer } from 'expo-sensors';
import { colors } from '../constants/colors';
import { countPendingLocationSync } from '../services/databaseService';
import { syncPendingLocations } from '../services/offlineSyncService';

type PhotoAsset = { id: string; uri: string };
export default function DeviceScreen() {
  const router = useRouter();
  const [network, setNetwork] = useState<Network.NetworkState | null>(null);
  const [battery, setBattery] = useState<number | null>(null);
  const [batteryState, setBatteryState] = useState<string>('Memeriksa');
  const [motion, setMotion] = useState('Menunggu sensor');
  const [pending, setPending] = useState(0);
  const [documentName, setDocumentName] = useState('Belum ada dokumen dipilih');
  const [photos, setPhotos] = useState<PhotoAsset[]>([]);
  const [mediaGranted, setMediaGranted] = useState(false);
  const [loadingPhotos, setLoadingPhotos] = useState(false);

  const refreshStatus = useCallback(async () => {
    try {
      const state = await Network.getNetworkStateAsync(); setNetwork(state);
      const level = await Battery.getBatteryLevelAsync(); setBattery(level);
      const stateValue = await Battery.getBatteryStateAsync(); setBatteryState(Battery.BatteryState[stateValue] ?? 'Tidak diketahui');
      setPending(await countPendingLocationSync());
      if (state.isConnected && state.isInternetReachable !== false) {
        const result = await syncPendingLocations(); setPending(result.remaining);
      }
    } catch { /* status perangkat dapat tidak tersedia pada simulator tertentu */ }
  }, []);

  const loadPhotos = useCallback(async () => {
    setLoadingPhotos(true);
    try {
      let permission = await MediaLibrary.getPermissionsAsync();
      if (!permission.granted) permission = await MediaLibrary.requestPermissionsAsync(false, ['photo']);
      setMediaGranted(permission.granted);
      if (permission.granted) {
        const result = await MediaLibrary.getAssetsAsync({ first: 12, mediaType: 'photo' });
        setPhotos(result.assets.map(({ id, uri }) => ({ id, uri })));
      }
    } catch { Alert.alert('Galeri', 'Tidak dapat membaca galeri perangkat.'); }
    finally { setLoadingPhotos(false); }
  }, []);

  useFocusEffect(useCallback(() => { refreshStatus(); loadPhotos(); }, [refreshStatus, loadPhotos]));
  useEffect(() => {
    const networkSub = Network.addNetworkStateListener((state) => {
      setNetwork(state);
      if (state.isConnected && state.isInternetReachable !== false) refreshStatus();
    });
    const batterySub = Battery.addBatteryLevelListener(({ batteryLevel }) => setBattery(batteryLevel));
    Accelerometer.setUpdateInterval(1000);
    const sensorSub = Accelerometer.addListener(({ x, y, z }) => {
      const magnitude = Math.sqrt(x*x + y*y + z*z);
      setMotion(magnitude > 1.25 ? 'Gerakan terdeteksi' : 'Perangkat relatif stabil');
    });
    return () => { networkSub.remove(); batterySub.remove(); sensorSub.remove(); };
  }, [refreshStatus]);

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, multiple: false });
      if (!result.canceled && result.assets[0]) setDocumentName(`${result.assets[0].name} · ${result.assets[0].size ? Math.round(result.assets[0].size / 1024) + ' KB' : 'ukuran tidak diketahui'}`);
    } catch { Alert.alert('Dokumen', 'Gagal membuka pemilih dokumen.'); }
  };

  const connectionLabel = network?.isConnected ? (network.isInternetReachable === false ? 'Terhubung tanpa internet' : 'Online') : 'Offline';
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable style={styles.back} onPress={() => router.back()}><Ionicons name="arrow-back" size={20} color={colors.text} /></Pressable>
        <Text style={styles.eyebrow}>DEVICE ACCESS</Text><Text style={styles.title}>Perangkat & Kenangan</Text>
        <Text style={styles.subtitle}>Akses kamera, dokumen, galeri, konektivitas, baterai, dan sensor perangkat.</Text>
        <View style={styles.statusGrid}>
          <View style={styles.statusCard}><Ionicons name="wifi" size={20} color={colors.primary}/><Text style={styles.statusLabel}>Jaringan</Text><Text style={styles.statusValue}>{connectionLabel}</Text></View>
          <View style={styles.statusCard}><Ionicons name="battery-half" size={20} color={colors.primary}/><Text style={styles.statusLabel}>Baterai</Text><Text style={styles.statusValue}>{battery == null ? '—' : `${Math.round(battery*100)}%`}</Text><Text style={styles.small}>{batteryState}</Text></View>
          <View style={styles.statusCard}><Ionicons name="sync" size={20} color={colors.primary}/><Text style={styles.statusLabel}>Antrean sinkronisasi</Text><Text style={styles.statusValue}>{pending} item</Text></View>
          <View style={styles.statusCard}><Ionicons name="walk" size={20} color={colors.primary}/><Text style={styles.statusLabel}>Sensor gerak</Text><Text style={styles.statusValue}>{motion}</Text></View>
        </View>
        <Pressable style={styles.primaryAction} onPress={() => router.push('/camera')}><Ionicons name="camera" size={20} color="#fff"/><Text style={styles.primaryText}>Buka Kamera Jejakku</Text><Ionicons name="chevron-forward" size={18} color="#fff"/></Pressable>
        <Pressable style={styles.action} onPress={pickDocument}><Ionicons name="document-attach-outline" size={20} color={colors.primary}/><View style={styles.actionBody}><Text style={styles.actionTitle}>Pilih dokumen perjalanan</Text><Text style={styles.actionDescription}>{documentName}</Text></View><Ionicons name="chevron-forward" size={18} color={colors.textLight}/></Pressable>
        <View style={styles.sectionRow}><Text style={styles.sectionTitle}>Foto dari galeri</Text><Pressable onPress={loadPhotos}><Text style={styles.link}>Muat ulang</Text></Pressable></View>
        {!mediaGranted && !loadingPhotos && <Text style={styles.small}>Izinkan akses foto untuk melihat kenangan dari galeri.</Text>}
        {loadingPhotos ? <ActivityIndicator color={colors.primary} style={{margin:20}}/> : photos.length > 0 ? <View style={styles.photoGrid}>{photos.map((photo) => <View key={photo.id} style={styles.photoWrap}><Image source={{uri: photo.uri}} style={styles.photo}/></View>)}</View> : <Text style={styles.empty}>Belum ada foto yang dapat ditampilkan.</Text>}
        <Text style={styles.note}>Mode offline menyimpan catatan lokasi pada SQLite terlebih dahulu. Pengiriman ke Supabase dicoba kembali saat koneksi internet tersedia. Sensor gerak hanya menjadi indikator sederhana, bukan alat ukur aktivitas medis.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
 screen:{flex:1,backgroundColor:colors.background},content:{padding:22,paddingBottom:40},back:{width:42,height:42,borderRadius:14,backgroundColor:colors.surface,alignItems:'center',justifyContent:'center',marginBottom:20},eyebrow:{fontSize:10,fontWeight:'900',letterSpacing:1.5,color:colors.primary},title:{fontSize:27,fontWeight:'900',color:colors.text,marginTop:7},subtitle:{fontSize:13,lineHeight:20,color:colors.textSecondary,marginTop:6,marginBottom:20},statusGrid:{flexDirection:'row',flexWrap:'wrap',gap:10,marginBottom:18},statusCard:{width:'48%',flexGrow:1,backgroundColor:colors.surface,borderRadius:17,padding:15,borderWidth:1,borderColor:colors.border,minHeight:112},statusLabel:{fontSize:11,color:colors.textSecondary,marginTop:10},statusValue:{fontSize:15,fontWeight:'900',color:colors.text,marginTop:3},small:{fontSize:10,color:colors.textSecondary,marginTop:4},primaryAction:{backgroundColor:colors.primary,borderRadius:16,padding:16,flexDirection:'row',alignItems:'center',gap:11,marginBottom:10},primaryText:{color:'#fff',fontWeight:'800',flex:1},action:{backgroundColor:colors.surface,borderRadius:16,padding:15,flexDirection:'row',alignItems:'center',gap:12,borderWidth:1,borderColor:colors.border},actionBody:{flex:1},actionTitle:{fontSize:13,fontWeight:'800',color:colors.text},actionDescription:{fontSize:10,color:colors.textSecondary,marginTop:4},sectionRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:24,marginBottom:12},sectionTitle:{fontSize:17,fontWeight:'900',color:colors.text},link:{fontSize:12,fontWeight:'800',color:colors.primary},photoGrid:{flexDirection:'row',flexWrap:'wrap',gap:8},photoWrap:{width:'31.5%',aspectRatio:1,borderRadius:12,overflow:'hidden'},photo:{width:'100%',height:'100%'},empty:{fontSize:12,color:colors.textSecondary,padding:18,backgroundColor:colors.surface,borderRadius:14},note:{fontSize:10,lineHeight:16,color:colors.textSecondary,marginTop:22}
});
