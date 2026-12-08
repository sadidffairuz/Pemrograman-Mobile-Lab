import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as Battery from 'expo-battery';

export interface BatteryStatus {
  levelPercent: number | null;
  batteryState: Battery.BatteryState;
  lowPowerMode: boolean;
  isCharging: boolean;
  isLowBattery: boolean;
}

export function useBatteryStatus(): BatteryStatus {
  const [level, setLevel] = useState<number>(-1);
  const [batteryState, setBatteryState] = useState<Battery.BatteryState>(
    Battery.BatteryState.UNKNOWN,
  );
  const [lowPowerMode, setLowPowerMode] = useState(false);

  useEffect(() => {
    let mounted = true;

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

    if (Platform.OS === 'web') {
      return () => {
        mounted = false;
      };
    }

    const subscriptions: { remove: () => void }[] = [];

    try {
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

    return () => {
      mounted = false;
      subscriptions.forEach((sub) => sub.remove());
    };
  }, []);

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
