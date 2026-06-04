import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import Constants from "expo-constants";
import {
  Accelerometer,
  DeviceMotion,
  Gyroscope,
  Magnetometer,
  type AccelerometerMeasurement,
  type DeviceMotionMeasurement,
  type GyroscopeMeasurement,
  type MagnetometerMeasurement,
} from "expo-sensors";
import {
  LIVE_UI_INTERVAL_MS,
  MAGNETOMETER_INTERVAL_MS,
  SAMPLE_INTERVAL_MS,
} from "@/lib/driving/constants";
import { toVehicleAccelerationG } from "@/lib/driving/axis-map";
import { createLowPassFilter } from "@/lib/driving/low-pass-filter";
import { createEventDebouncer } from "@/lib/driving/debounce";
import { createDrivingDetector } from "@/lib/driving/detect-events";
import { getDetectorConfig } from "@/lib/driving/sensitivity";
import type { DrivingEvent, FilteredSample } from "@/lib/driving/types";

const SENSOR_START_TIMEOUT_MS = 3000;

export type SensorSuiteStatus =
  | "idle"
  | "loading"
  | "unavailable"
  | "permission_denied"
  | "active";

export type SensorReadings = {
  accelerometer: AccelerometerMeasurement | null;
  gyroscope: GyroscopeMeasurement | null;
  deviceMotion: DeviceMotionMeasurement | null;
  filtered: FilteredSample | null;
  magnetometer: MagnetometerMeasurement | null;
  heading: number | null;
};

export function getMotionPermissionHint(): string {
  const inExpoGo = Constants.appOwnership === "expo";

  if (Platform.OS === "android") {
    return inExpoGo
      ? "Settings → Apps → Expo Go → Permissions → Physical activity"
      : "Settings → Apps → Safe Drive → Permissions → Physical activity";
  }

  if (Platform.OS === "ios") {
    return inExpoGo
      ? "Settings → Expo Go → Motion & Fitness"
      : "Settings → Safe Drive → Motion & Fitness";
  }

  return "Enable motion access in system settings.";
}

type UseSensorSuiteOptions = {
  enabled: boolean;
  onEvent: (event: DrivingEvent) => void;
};

export function useSensorSuite({ enabled, onEvent }: UseSensorSuiteOptions) {
  const [status, setStatus] = useState<SensorSuiteStatus>("idle");
  const [readings, setReadings] = useState<SensorReadings>({
    accelerometer: null,
    gyroscope: null,
    deviceMotion: null,
    filtered: null,
    magnetometer: null,
    heading: null,
  });

  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  useEffect(() => {
    if (!enabled) {
      setStatus("idle");
      return;
    }

    let cancelled = false;
    let lastUiUpdate = 0;
    let receivedSample = false;
    let startTimeout: ReturnType<typeof setTimeout> | null = null;

    const subs: { remove: () => void }[] = [];

    const accelRef = { current: null as AccelerometerMeasurement | null };
    const gyroRef = { current: null as GyroscopeMeasurement | null };
    const motionRef = { current: null as DeviceMotionMeasurement | null };
    const magRef = { current: null as MagnetometerMeasurement | null };
    const filteredRef = { current: null as FilteredSample | null };

    setStatus("loading");

    const pushUi = (timestamp: number) => {
      if (timestamp - lastUiUpdate < LIVE_UI_INTERVAL_MS) return;
      lastUiUpdate = timestamp;
      setReadings({
        accelerometer: accelRef.current,
        gyroscope: gyroRef.current,
        deviceMotion: motionRef.current,
        filtered: filteredRef.current,
        magnetometer: magRef.current,
        heading: computeHeading(magRef.current),
      });
    };

    const start = async () => {
      const motionAvailable = await DeviceMotion.isAvailableAsync();
      const accelAvailable = await Accelerometer.isAvailableAsync();
      const gyroAvailable = await Gyroscope.isAvailableAsync();

      if (cancelled) return;

      if (!motionAvailable || !accelAvailable || !gyroAvailable) {
        setStatus("unavailable");
        return;
      }

      let perm = await DeviceMotion.getPermissionsAsync();
      if (!perm.granted && perm.canAskAgain) {
        perm = await DeviceMotion.requestPermissionsAsync();
      }
      if (cancelled) return;

      const config = getDetectorConfig("balanced");
      const filter = createLowPassFilter(config.filterAlpha);
      const debouncer = createEventDebouncer(config.cooldowns);
      const detector = createDrivingDetector(config);

      Accelerometer.setUpdateInterval(SAMPLE_INTERVAL_MS);
      Gyroscope.setUpdateInterval(SAMPLE_INTERVAL_MS);
      DeviceMotion.setUpdateInterval(SAMPLE_INTERVAL_MS);

      subs.push(
        Accelerometer.addListener((data) => {
          accelRef.current = data;
          pushUi(Date.now());
        }),
      );

      subs.push(
        Gyroscope.addListener((data) => {
          gyroRef.current = data;
          pushUi(Date.now());
        }),
      );

      subs.push(
        DeviceMotion.addListener((measurement) => {
          motionRef.current = measurement;
          const vehicle = toVehicleAccelerationG(measurement);
          if (!vehicle) return;

          const timestamp = Date.now();

          if (!receivedSample) {
            receivedSample = true;
            if (startTimeout) {
              clearTimeout(startTimeout);
              startTimeout = null;
            }
            setStatus("active");
          }

          filteredRef.current = filter.filter(vehicle, timestamp);
          pushUi(timestamp);

          const detected = detector.processSample(
            filteredRef.current,
            measurement,
          );

          for (const event of detected) {
            if (debouncer.shouldEmit(event.type, event.timestamp)) {
              onEventRef.current(event);
            }
          }
        }),
      );

      const magAvailable = await Magnetometer.isAvailableAsync();
      if (magAvailable && !cancelled) {
        Magnetometer.setUpdateInterval(MAGNETOMETER_INTERVAL_MS);
        subs.push(
          Magnetometer.addListener((data) => {
            magRef.current = data;
            pushUi(Date.now());
          }),
        );
      }

      startTimeout = setTimeout(() => {
        if (cancelled || receivedSample) return;
        setStatus(perm.granted ? "unavailable" : "permission_denied");
      }, SENSOR_START_TIMEOUT_MS);
    };

    start();

    return () => {
      cancelled = true;
      if (startTimeout) clearTimeout(startTimeout);
      subs.forEach((s) => s.remove());
    };
  }, [enabled]);

  return { status, readings, permissionHint: getMotionPermissionHint() };
}

function computeHeading(
  mag: MagnetometerMeasurement | null,
): number | null {
  if (!mag) return null;
  const heading =
    (Math.atan2(mag.y, mag.x) * (180 / Math.PI) + 360) % 360;
  return Math.round(heading);
}
