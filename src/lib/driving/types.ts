export type Severity = "mild" | "moderate" | "harsh" | "alert";

export type DrivingEventType =
  | "braking"
  | "acceleration"
  | "turn_right"
  | "turn_left"
  | "bump"
  | "phone_handling"
  | "phone_rotation"
  | "aggressive_steering"
  | "excessive_device_movement";

export type DrivingEvent = {
  type: DrivingEventType;
  severity: Severity;
  timestamp: number;
  valueG?: number;
};

export type VehicleAccelerationG = {
  forwardG: number;
  lateralG: number;
  verticalG: number;
};

export type FilteredSample = VehicleAccelerationG & {
  timestamp: number;
};

export type ScaledThresholds = {
  braking: { mild: number; moderate: number; harsh: number };
  acceleration: { moderate: number; harsh: number };
  turn: { moderate: number; harsh: number };
  turnYawRadPerSec: number;
  bump: { moderate: number; harsh: number };
  phoneMagnitudeG: number;
  phoneRotationRadPerSec: number;
  aggressiveSteeringRadPerSec: number;
  aggressiveSteeringMinMs: number;
  excessiveMovementMagnitudeG: number;
};

export type DetectorConfig = {
  thresholds: ScaledThresholds;
  filterAlpha: number;
  bumpMaxDurationMs: number;
  phoneSustainedMs: number;
  cooldowns: {
    brakingMs: number;
    turnMs: number;
    bumpMs: number;
    phoneMs: number;
    accelerationMs: number;
    aggressiveSteeringMs: number;
    excessiveMovementMs: number;
  };
};
