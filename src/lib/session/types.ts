import type { DrivingEvent } from "@/lib/driving/types";

export type DrivePhase = "idle" | "driving" | "summary";

export type ScoreEventType =
  | "harsh_braking"
  | "harsh_acceleration"
  | "sharp_turn"
  | "aggressive_steering"
  | "excessive_device_movement"
  | "phone_handling";

export type SessionEvent = DrivingEvent & {
  id: string;
  countsTowardScore: boolean;
  scoreType?: ScoreEventType;
  penalty: number;
};

export type EventBreakdown = Record<ScoreEventType, number>;

export type DriveSession = {
  phase: DrivePhase;
  startedAt: number | null;
  endedAt: number | null;
  events: SessionEvent[];
  score: number;
  safetyRating: string;
  breakdown: EventBreakdown;
};

export type SafetyRating =
  | "Excellent"
  | "Good"
  | "Fair"
  | "Needs improvement";
