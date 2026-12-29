/**
 * Custom hook untuk memantau status baterai perangkat secara real-time
 * menggunakan library `expo-battery`.
 */
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as Battery from 'expo-battery';

/** Struktur data status baterai yang dikembalikan ke komponen UI. */
export interface BatteryStatus {
  /** Persentase daya baterai (0–100), atau `null` jika tidak tersedia. */
  levelPercent: number | null;
  /** Status pengisian daya dari sistem (CHARGING, FULL, UNPLUGGED, UNKNOWN). */
  batteryState: Battery.BatteryState;
  /** Bernilai `true` apabila mode hemat daya perangkat sedang aktif. */
  lowPowerMode: boolean;
  /** Bernilai `true` jika perangkat sedang diisi daya atau sudah penuh. */
  isCharging: boolean;
  /** Bernilai `true` jika persentase baterai berada pada 20% atau kurang. */
  isLowBattery: boolean;
}

/**
 * Mengambil informasi awal baterai lalu berlangganan pembaruan real-time
 * pada platform Android/iOS (aman di Web tanpa mendaftarkan listener).
 */
export function useBatteryStatus(): BatteryStatus {
  const [level, setLevel] = useState<number>(-1);
  const [batteryState, setBatteryState] = useState<Battery.BatteryState>(
    Battery.BatteryState.UNKNOWN,
  );
  const [lowPowerMode, setLowPowerMode] = useState(false);

  useEffect(() => {
    let mounted = true;

    // Ambil level, status pengisian, dan mode hemat daya secara paralel saat komponen dimuat
    Promise.all([
      Battery.getBatteryLevelAsync().catch(() => -1),
      Battery.getBatteryStateAsync().catch(() => Battery.BatteryState.UNKNOWN),
      Battery.isLowPowerModeEnabledAsync().catch(() => false),
    ]).then(([batteryLevel, currentState, powerMode]) => {
      if (!mounted) return;
      setLevel(batteryLevel);
      setBatteryState(currentState);
      setLowPowerMode(powerMode);
    });

    // ExpoBattery di Web tidak mendukung event listener, jadi cukup berhenti di pembacaan awal
    if (Platform.OS === 'web') {
      return () => {
        mounted = false;
      };
    }

    const subscriptions: { remove: () => void }[] = [];

    try {
      // Daftarkan listener untuk memantau perubahan daya perangkat secara real-time
      subscriptions.push(
        Battery.addBatteryLevelListener(({ batteryLevel }) => {
          setLevel(batteryLevel);
        }),
        Battery.addBatteryStateListener((event) => {
          setBatteryState(event.batteryState);
        }),
        Battery.addLowPowerModeListener((event) => {
          setLowPowerMode(event.lowPowerMode);
        }),
      );
    } catch {
      return () => {
        mounted = false;
      };
    }

    // Cleanup: cegah update state setelah unmount dan lepas semua listener
    return () => {
      mounted = false;
      subscriptions.forEach((sub) => sub.remove());
    };
  }, []);

  // Konversi nilai 0..1 menjadi persen; -1 berarti sensor baterai tidak tersedia (mis. simulator)
  const levelPercent = level >= 0 ? Math.round(level * 100) : null;
  const isCharging =
    batteryState === Battery.BatteryState.CHARGING ||
    batteryState === Battery.BatteryState.FULL;
  const isLowBattery = levelPercent !== null && levelPercent <= 20;

  return {
    levelPercent,
    batteryState,
    lowPowerMode,
    isCharging,
    isLowBattery,
  };
}
