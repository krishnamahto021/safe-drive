import type { FilteredSample, VehicleAccelerationG } from "./types";

export function createLowPassFilter(alpha: number) {
  let state: VehicleAccelerationG | null = null;

  return {
    filter(sample: VehicleAccelerationG, timestamp: number): FilteredSample {
      if (!state) {
        state = { ...sample };
        return { ...sample, timestamp };
      }

      state = {
        forwardG: alpha * sample.forwardG + (1 - alpha) * state.forwardG,
        lateralG: alpha * sample.lateralG + (1 - alpha) * state.lateralG,
        verticalG: alpha * sample.verticalG + (1 - alpha) * state.verticalG,
      };

      return { ...state, timestamp };
    },
    reset() {
      state = null;
    },
  };
}
