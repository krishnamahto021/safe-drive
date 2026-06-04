import type { DetectorConfig, ScaledThresholds } from "./types";

export const G = 9.80665;

export const SAMPLE_INTERVAL_MS = 50;
export const MAGNETOMETER_INTERVAL_MS = 100;
export const LIVE_UI_INTERVAL_MS = 100;

export const BASE_THRESHOLDS: ScaledThresholds = {
  braking: { mild: -0.5, moderate: -0.75, harsh: -1.0 },
  acceleration: { moderate: 0.4, harsh: 0.6 },
  turn: { moderate: 0.4, harsh: 0.6 },
  turnYawRadPerSec: 0.5,
  bump: { moderate: 0.8, harsh: 1.2 },
  phoneMagnitudeG: 1.2,
  phoneRotationRadPerSec: 1.5,
  aggressiveSteeringRadPerSec: 1.2,
  aggressiveSteeringMinMs: 400,
  excessiveMovementMagnitudeG: 1.35,
};

export const COOLDOWNS = {
  brakingMs: 2000,
  turnMs: 2000,
  bumpMs: 1000,
  phoneMs: 3000,
  accelerationMs: 2000,
  aggressiveSteeringMs: 2000,
  excessiveMovementMs: 2000,
};

export const FILTER_ALPHA = 0.3;
export const BUMP_MAX_DURATION_MS = 300;
export const PHONE_SUSTAINED_MS = 1000;

export const DEFAULT_DETECTOR_CONFIG: DetectorConfig = {
  thresholds: BASE_THRESHOLDS,
  filterAlpha: FILTER_ALPHA,
  bumpMaxDurationMs: BUMP_MAX_DURATION_MS,
  phoneSustainedMs: PHONE_SUSTAINED_MS,
  cooldowns: COOLDOWNS,
};
