import { DeviceMotion, type DeviceMotionMeasurement } from "expo-sensors";
import { useEffect, useState } from "react";
import { SAMPLE_INTERVAL_MS } from "@/lib/driving/constants";

/**
 * Raw DeviceMotion hook for debugging only.
 * Prefer useDrivingDetector for harsh-event detection.
 */
export function useDeviceMotion() {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [latest, setLatest] = useState<DeviceMotionMeasurement | null>(null);

  useEffect(() => {
    let subscription: { remove: () => void } | null = null;
    let cancelled = false;

    const start = async () => {
      const isAvailable = await DeviceMotion.isAvailableAsync();
      if (cancelled) return;
      setAvailable(isAvailable);
      if (!isAvailable) return;

      const perm = await DeviceMotion.getPermissionsAsync();
      if (!perm.granted && perm.canAskAgain) {
        await DeviceMotion.requestPermissionsAsync();
      }

      DeviceMotion.setUpdateInterval(SAMPLE_INTERVAL_MS);
      subscription = DeviceMotion.addListener((event) => {
        setLatest(event);
      });
    };

    start();

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, []);

  return { available, latest };
}
