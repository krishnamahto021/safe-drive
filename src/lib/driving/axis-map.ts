import type { DeviceMotionMeasurement } from "expo-sensors";
import { G } from "./constants";
import { ms2ToG } from "./units";
import type { VehicleAccelerationG } from "./types";

/**
 * Portrait dash mount, screen faces driver.
 * Vehicle forward = toward windshield = -device Z.
 */
export function toVehicleAccelerationG(
  measurement: DeviceMotionMeasurement,
): VehicleAccelerationG | null {
  const accel = measurement.acceleration;
  if (!accel) {
    return null;
  }

  return {
    forwardG: -ms2ToG(accel.z),
    lateralG: ms2ToG(accel.x),
    verticalG: ms2ToG(accel.y),
  };
}

export function toIncludingGravityMagnitudeG(
  measurement: DeviceMotionMeasurement,
): number {
  const { x, y, z } = measurement.accelerationIncludingGravity;
  return Math.sqrt(x * x + y * y + z * z) / G;
}
