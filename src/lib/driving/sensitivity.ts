import { BASE_THRESHOLDS, DEFAULT_DETECTOR_CONFIG } from "./constants";
import type { DetectorConfig, ScaledThresholds } from "./types";

export type SensitivityPreset = "relaxed" | "balanced" | "aggressive";

const PRESET_SCALE: Record<SensitivityPreset, number> = {
  relaxed: 1.15,
  balanced: 1,
  aggressive: 0.85,
};

function scaleThresholds(
  base: ScaledThresholds,
  scale: number,
): ScaledThresholds {
  const s = (v: number) => v * scale;

  return {
    braking: {
      mild: s(base.braking.mild),
      moderate: s(base.braking.moderate),
      harsh: s(base.braking.harsh),
    },
    acceleration: {
      moderate: s(base.acceleration.moderate),
      harsh: s(base.acceleration.harsh),
    },
    turn: {
      moderate: s(base.turn.moderate),
      harsh: s(base.turn.harsh),
    },
    turnYawRadPerSec: s(base.turnYawRadPerSec),
    bump: {
      moderate: s(base.bump.moderate),
      harsh: s(base.bump.harsh),
    },
    phoneMagnitudeG: s(base.phoneMagnitudeG),
    phoneRotationRadPerSec: s(base.phoneRotationRadPerSec),
    aggressiveSteeringRadPerSec: s(base.aggressiveSteeringRadPerSec),
    aggressiveSteeringMinMs: s(base.aggressiveSteeringMinMs),
    excessiveMovementMagnitudeG: s(base.excessiveMovementMagnitudeG),
  };
}

export function getDetectorConfig(
  preset: SensitivityPreset = "balanced",
): DetectorConfig {
  const scale = PRESET_SCALE[preset];
  return {
    ...DEFAULT_DETECTOR_CONFIG,
    thresholds: scaleThresholds(BASE_THRESHOLDS, scale),
  };
}
