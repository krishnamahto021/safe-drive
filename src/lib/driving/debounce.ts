import type { DrivingEventType } from "./types";

export function createEventDebouncer(cooldowns: {
  brakingMs: number;
  turnMs: number;
  bumpMs: number;
  phoneMs: number;
  accelerationMs: number;
}) {
  const lastFired: Partial<Record<DrivingEventType, number>> = {};

  const cooldownFor = (type: DrivingEventType): number => {
    switch (type) {
      case "braking":
        return cooldowns.brakingMs;
      case "acceleration":
        return cooldowns.accelerationMs;
      case "turn_right":
      case "turn_left":
        return cooldowns.turnMs;
      case "bump":
        return cooldowns.bumpMs;
      case "phone_handling":
      case "phone_rotation":
        return cooldowns.phoneMs;
    }
  };

  return {
    shouldEmit(type: DrivingEventType, now: number): boolean {
      const last = lastFired[type];
      if (last !== undefined && now - last < cooldownFor(type)) {
        return false;
      }
      lastFired[type] = now;
      return true;
    },
    reset() {
      for (const key of Object.keys(lastFired)) {
        delete lastFired[key as DrivingEventType];
      }
    },
  };
}
