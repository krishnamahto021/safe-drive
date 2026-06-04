import type { DeviceMotionMeasurement } from "expo-sensors";
import { toIncludingGravityMagnitudeG } from "./axis-map";
import type {
  DetectorConfig,
  DrivingEvent,
  FilteredSample,
  Severity,
} from "./types";
import { degPerSecToRadPerSec } from "./units";

type BumpState = {
  active: boolean;
  startTime: number;
  peakVerticalG: number;
};

type PhoneHandlingState = {
  aboveThresholdSince: number | null;
};

type AggressiveSteeringState = {
  aboveThresholdSince: number | null;
};

type DetectorState = {
  bump: BumpState;
  phoneHandling: PhoneHandlingState;
  aggressiveSteering: AggressiveSteeringState;
};

export function createDrivingDetector(config: DetectorConfig) {
  const state: DetectorState = {
    bump: { active: false, startTime: 0, peakVerticalG: 0 },
    phoneHandling: { aboveThresholdSince: null },
    aggressiveSteering: { aboveThresholdSince: null },
  };

  return {
    processSample(
      filtered: FilteredSample,
      measurement: DeviceMotionMeasurement,
    ): DrivingEvent[] {
      const events: DrivingEvent[] = [];
      const now = filtered.timestamp;

      const braking = detectBraking(filtered.forwardG, config);
      if (braking) {
        events.push({
          type: "braking",
          severity: braking,
          timestamp: now,
          valueG: filtered.forwardG,
        });
      }

      const acceleration = detectAcceleration(filtered.forwardG, config);
      if (acceleration) {
        events.push({
          type: "acceleration",
          severity: acceleration,
          timestamp: now,
          valueG: filtered.forwardG,
        });
      }

      const turn = detectTurn(filtered.lateralG, config);
      if (turn) {
        events.push({
          type: turn.type,
          severity: turn.severity,
          timestamp: now,
          valueG: filtered.lateralG,
        });
      }

      const bumpEvents = processBump(filtered, config, state.bump);
      events.push(...bumpEvents);

      const phoneHandling = processPhoneHandling(
        measurement,
        now,
        config,
        state.phoneHandling,
      );
      if (phoneHandling) {
        events.push(phoneHandling);
      }

      const excessive = detectExcessiveMovement(measurement, config, now);
      if (excessive) {
        events.push(excessive);
      }

      const aggressive = processAggressiveSteering(
        measurement,
        now,
        config,
        state.aggressiveSteering,
      );
      if (aggressive) {
        events.push(aggressive);
      }

      return events;
    },
    reset() {
      state.bump = { active: false, startTime: 0, peakVerticalG: 0 };
      state.phoneHandling = { aboveThresholdSince: null };
      state.aggressiveSteering = { aboveThresholdSince: null };
    },
  };
}

function detectBraking(
  forwardG: number,
  config: DetectorConfig,
): Severity | null {
  const { mild, moderate, harsh } = config.thresholds.braking;
  if (forwardG < harsh) return "harsh";
  if (forwardG < moderate) return "moderate";
  if (forwardG < mild) return "mild";
  return null;
}

function detectAcceleration(
  forwardG: number,
  config: DetectorConfig,
): Severity | null {
  const { moderate, harsh } = config.thresholds.acceleration;
  if (forwardG > harsh) return "harsh";
  if (forwardG > moderate) return "moderate";
  return null;
}

function detectTurn(
  lateralG: number,
  config: DetectorConfig,
): { type: "turn_right" | "turn_left"; severity: Severity } | null {
  const { moderate, harsh } = config.thresholds.turn;

  if (lateralG > harsh) {
    return { type: "turn_right", severity: "harsh" };
  }
  if (lateralG > moderate) {
    return { type: "turn_right", severity: "moderate" };
  }
  if (lateralG < -harsh) {
    return { type: "turn_left", severity: "harsh" };
  }
  if (lateralG < -moderate) {
    return { type: "turn_left", severity: "moderate" };
  }
  return null;
}

const BUMP_ACTIVATE_G = 0.5;

function processBump(
  filtered: FilteredSample,
  config: DetectorConfig,
  bumpState: BumpState,
): DrivingEvent[] {
  const events: DrivingEvent[] = [];
  const { moderate, harsh } = config.thresholds.bump;
  const now = filtered.timestamp;

  if (!bumpState.active && filtered.verticalG > BUMP_ACTIVATE_G) {
    bumpState.active = true;
    bumpState.startTime = now;
    bumpState.peakVerticalG = filtered.verticalG;
    return events;
  }

  if (bumpState.active) {
    if (filtered.verticalG > bumpState.peakVerticalG) {
      bumpState.peakVerticalG = filtered.verticalG;
    }

    if (filtered.verticalG < moderate * 0.5) {
      const duration = now - bumpState.startTime;
      const peak = bumpState.peakVerticalG;

      if (duration <= config.bumpMaxDurationMs) {
        let severity: Severity | null = null;
        if (peak > harsh) severity = "harsh";
        else if (peak > moderate) severity = "moderate";

        if (severity) {
          events.push({
            type: "bump",
            severity,
            timestamp: now,
            valueG: peak,
          });
        }
      }

      bumpState.active = false;
      bumpState.peakVerticalG = 0;
    }
  }

  return events;
}

function processPhoneHandling(
  measurement: DeviceMotionMeasurement,
  now: number,
  config: DetectorConfig,
  phoneState: PhoneHandlingState,
): DrivingEvent | null {
  const magnitudeG = toIncludingGravityMagnitudeG(measurement);
  const threshold = config.thresholds.phoneMagnitudeG;

  if (magnitudeG > threshold) {
    if (phoneState.aboveThresholdSince === null) {
      phoneState.aboveThresholdSince = now;
    } else if (now - phoneState.aboveThresholdSince >= config.phoneSustainedMs) {
      phoneState.aboveThresholdSince = null;
      return {
        type: "phone_handling",
        severity: "alert",
        timestamp: now,
        valueG: magnitudeG,
      };
    }
  } else {
    phoneState.aboveThresholdSince = null;
  }

  return null;
}

function detectExcessiveMovement(
  measurement: DeviceMotionMeasurement,
  config: DetectorConfig,
  now: number,
): DrivingEvent | null {
  const rate = measurement.rotationRate;
  const magnitudeG = toIncludingGravityMagnitudeG(measurement);
  const rotThreshold = config.thresholds.phoneRotationRadPerSec;
  const magThreshold = config.thresholds.excessiveMovementMagnitudeG;

  let triggered = false;
  let value = magnitudeG;

  if (rate) {
    const alpha = Math.abs(degPerSecToRadPerSec(rate.alpha));
    const beta = Math.abs(degPerSecToRadPerSec(rate.beta));
    if (alpha > rotThreshold || beta > rotThreshold) {
      triggered = true;
      value = Math.max(alpha, beta);
    }
  }

  if (magnitudeG > magThreshold) {
    triggered = true;
    value = magnitudeG;
  }

  if (triggered) {
    return {
      type: "excessive_device_movement",
      severity: "harsh",
      timestamp: now,
      valueG: value,
    };
  }

  return null;
}

function processAggressiveSteering(
  measurement: DeviceMotionMeasurement,
  now: number,
  config: DetectorConfig,
  steerState: AggressiveSteeringState,
): DrivingEvent | null {
  const rate = measurement.rotationRate;
  if (!rate) return null;

  const alpha = Math.abs(degPerSecToRadPerSec(rate.alpha));
  const beta = Math.abs(degPerSecToRadPerSec(rate.beta));
  const rollPitch = Math.max(alpha, beta);
  const threshold = config.thresholds.aggressiveSteeringRadPerSec;
  const minDuration = config.thresholds.aggressiveSteeringMinMs;

  if (rollPitch > threshold) {
    if (steerState.aboveThresholdSince === null) {
      steerState.aboveThresholdSince = now;
    } else if (now - steerState.aboveThresholdSince >= minDuration) {
      steerState.aboveThresholdSince = null;
      return {
        type: "aggressive_steering",
        severity: "harsh",
        timestamp: now,
        valueG: rollPitch,
      };
    }
  } else {
    steerState.aboveThresholdSince = null;
  }

  return null;
}
