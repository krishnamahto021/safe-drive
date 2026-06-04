import type { DrivingEvent, DrivingEventType, Severity } from "@/lib/driving/types";
import type {
  EventBreakdown,
  SafetyRating,
  ScoreEventType,
  SessionEvent,
} from "./types";

export const STARTING_SCORE = 100;

export const PENALTIES: Record<ScoreEventType, number> = {
  harsh_braking: 5,
  harsh_acceleration: 5,
  sharp_turn: 3,
  aggressive_steering: 4,
  excessive_device_movement: 6,
  phone_handling: 10,
};

const EMPTY_BREAKDOWN = (): EventBreakdown => ({
  harsh_braking: 0,
  harsh_acceleration: 0,
  sharp_turn: 0,
  aggressive_steering: 0,
  excessive_device_movement: 0,
  phone_handling: 0,
});

export function mapToScoreType(
  type: DrivingEventType,
  severity: Severity,
): ScoreEventType | null {
  switch (type) {
    case "braking":
      return severity === "harsh" ? "harsh_braking" : null;
    case "acceleration":
      return severity === "harsh" ? "harsh_acceleration" : null;
    case "turn_left":
    case "turn_right":
      return severity === "harsh" ? "sharp_turn" : null;
    case "aggressive_steering":
      return severity === "harsh" ? "aggressive_steering" : null;
    case "excessive_device_movement":
      return severity === "harsh" || severity === "alert"
        ? "excessive_device_movement"
        : null;
    case "phone_handling":
      return severity === "alert" ? "phone_handling" : null;
    default:
      return null;
  }
}

export function toSessionEvent(event: DrivingEvent, id: string): SessionEvent {
  const scoreType = mapToScoreType(event.type, event.severity);
  const countsTowardScore = scoreType !== null;
  const penalty = scoreType ? PENALTIES[scoreType] : 0;

  return {
    ...event,
    id,
    countsTowardScore,
    scoreType: scoreType ?? undefined,
    penalty,
  };
}

export function calculateScore(events: SessionEvent[]): number {
  const totalPenalty = events
    .filter((e) => e.countsTowardScore)
    .reduce((sum, e) => sum + e.penalty, 0);
  return Math.max(0, STARTING_SCORE - totalPenalty);
}

export function buildBreakdown(events: SessionEvent[]): EventBreakdown {
  const breakdown = EMPTY_BREAKDOWN();
  for (const event of events) {
    if (event.scoreType) {
      breakdown[event.scoreType] += 1;
    }
  }
  return breakdown;
}

export function getSafetyRating(score: number): SafetyRating {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Good";
  if (score >= 60) return "Fair";
  return "Needs improvement";
}

export function formatDuration(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec.toString().padStart(2, "0")}`;
}
