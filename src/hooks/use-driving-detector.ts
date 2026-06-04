import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import type { PermissionResponse } from "expo-modules-core";
import { DeviceMotion } from "expo-sensors";
import Constants from "expo-constants";
import { SAMPLE_INTERVAL_MS } from "@/lib/driving/constants";
import { toVehicleAccelerationG } from "@/lib/driving/axis-map";
import { createLowPassFilter } from "@/lib/driving/low-pass-filter";
import { createEventDebouncer } from "@/lib/driving/debounce";
import { createDrivingDetector } from "@/lib/driving/detect-events";
import {
  getDetectorConfig,
  type SensitivityPreset,
} from "@/lib/driving/sensitivity";
import type { DrivingEvent, FilteredSample } from "@/lib/driving/types";

const MAX_EVENTS = 40;
const LIVE_UI_INTERVAL_MS = 100;
const SENSOR_START_TIMEOUT_MS = 3000;

export type DetectorStatus =
  | "loading"
  | "unavailable"
  | "permission_denied"
  | "active";

type UseDrivingDetectorOptions = {
  sensitivity?: SensitivityPreset;
  enabled?: boolean;
};

/** Human-readable hint when the permission API reports denied. */
export function getMotionPermissionHint(): string {
  const inExpoGo = Constants.appOwnership === "expo";

  if (Platform.OS === "android") {
    return inExpoGo
      ? "In Expo Go: Settings → Apps → Expo Go → Permissions → enable Physical activity (not just general app access)."
      : "Settings → Apps → Safe Drive → Permissions → enable Physical activity.";
  }

  if (Platform.OS === "ios") {
    return inExpoGo
      ? "In Expo Go: Settings → Expo Go → Motion & Fitness → enable. Your safe-drive app.json message only applies to standalone builds."
      : "Settings → Safe Drive → Motion & Fitness → enable.";
  }

  return "Allow motion access in system settings, then reload the app.";
}

export function useDrivingDetector({
  sensitivity = "balanced",
  enabled = true,
}: UseDrivingDetectorOptions = {}) {
  const [status, setStatus] = useState<DetectorStatus>("loading");
  const [permission, setPermission] = useState<PermissionResponse | null>(
    null,
  );
  const [liveSample, setLiveSample] = useState<FilteredSample | null>(null);
  const [events, setEvents] = useState<DrivingEvent[]>([]);

  const sensitivityRef = useRef(sensitivity);
  sensitivityRef.current = sensitivity;

  useEffect(() => {
    if (!enabled) {
      setStatus("loading");
      return;
    }

    let subscription: { remove: () => void } | null = null;
    let cancelled = false;
    let lastUiUpdate = 0;
    let receivedSample = false;
    let startTimeout: ReturnType<typeof setTimeout> | null = null;

    setStatus("loading");
    setLiveSample(null);

    const start = async () => {
      const available = await DeviceMotion.isAvailableAsync();
      if (cancelled) return;

      if (!available) {
        setStatus("unavailable");
        return;
      }

      let perm = await DeviceMotion.getPermissionsAsync();
      if (!perm.granted && perm.canAskAgain) {
        perm = await DeviceMotion.requestPermissionsAsync();
      }
      if (cancelled) return;

      setPermission(perm);

      const config = getDetectorConfig(sensitivityRef.current);
      const filter = createLowPassFilter(config.filterAlpha);
      const debouncer = createEventDebouncer(config.cooldowns);
      const detector = createDrivingDetector(config);

      DeviceMotion.setUpdateInterval(SAMPLE_INTERVAL_MS);

      subscription = DeviceMotion.addListener((measurement) => {
        const vehicle = toVehicleAccelerationG(measurement);
        if (!vehicle) return;

        if (!receivedSample) {
          receivedSample = true;
          if (startTimeout) {
            clearTimeout(startTimeout);
            startTimeout = null;
          }
          setStatus("active");
        }

        const timestamp = Date.now();
        const filtered = filter.filter(vehicle, timestamp);

        if (timestamp - lastUiUpdate >= LIVE_UI_INTERVAL_MS) {
          lastUiUpdate = timestamp;
          setLiveSample(filtered);
        }

        const detected = detector.processSample(filtered, measurement);

        for (const event of detected) {
          if (debouncer.shouldEmit(event.type, event.timestamp)) {
            console.log("[SafeDrive]", event);
            setEvents((prev) => [event, ...prev].slice(0, MAX_EVENTS));
          }
        }
      });

      startTimeout = setTimeout(() => {
        if (cancelled || receivedSample) return;
        if (!perm.granted) {
          setStatus("permission_denied");
        } else {
          setStatus("unavailable");
        }
      }, SENSOR_START_TIMEOUT_MS);
    };

    start();

    return () => {
      cancelled = true;
      if (startTimeout) clearTimeout(startTimeout);
      subscription?.remove();
    };
  }, [enabled, sensitivity]);

  return {
    status,
    permission,
    permissionHint: getMotionPermissionHint(),
    liveSample,
    events,
    sensitivity,
  };
}
