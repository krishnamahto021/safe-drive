import type { DrivingEvent, DrivingEventType, Severity } from "./types";
import type { ScoreEventType } from "@/lib/session/types";

const EVENT_LABELS: Record<DrivingEventType, string> = {
  braking: "Braking",
  acceleration: "Acceleration",
  turn_right: "Turn (right)",
  turn_left: "Turn (left)",
  bump: "Bump / pothole",
  phone_handling: "Phone handling",
  phone_rotation: "Phone rotation",
  aggressive_steering: "Aggressive steering",
  excessive_device_movement: "Excessive device movement",
};

const SCORE_EVENT_LABELS: Record<ScoreEventType, string> = {
  harsh_braking: "Harsh braking",
  harsh_acceleration: "Harsh acceleration",
  sharp_turn: "Sharp turn",
  aggressive_steering: "Aggressive steering",
  excessive_device_movement: "Excessive device movement",
  phone_handling: "Phone handling",
};

const SEVERITY_LABELS: Record<Severity, string> = {
  mild: "Mild",
  moderate: "Moderate",
  harsh: "Harsh",
  alert: "Alert",
};

export function formatEventLabel(type: DrivingEventType): string {
  return EVENT_LABELS[type];
}

export function formatScoreEventLabel(type: ScoreEventType): string {
  return SCORE_EVENT_LABELS[type];
}

export function formatSeverity(severity: Severity): string {
  return SEVERITY_LABELS[severity];
}

function formatValueSuffix(event: DrivingEvent): string {
  if (event.valueG === undefined) return "";
  const isRotation =
    event.type === "aggressive_steering" ||
    (event.type === "excessive_device_movement" && event.valueG < 5);
  const unit = isRotation ? " rad/s" : "g";
  return ` (${event.valueG.toFixed(2)}${unit})`;
}

export function formatEventSummary(event: DrivingEvent): string {
  return `${formatEventLabel(event.type)} — ${formatSeverity(event.severity)}${formatValueSuffix(event)}`;
}

export function severityColor(severity: Severity): string {
  switch (severity) {
    case "mild":
      return "#6b7280";
    case "moderate":
      return "#d97706";
    case "harsh":
      return "#dc2626";
    case "alert":
      return "#7c3aed";
  }
}

export function safetyRatingColor(rating: string): string {
  switch (rating) {
    case "Excellent":
      return "#059669";
    case "Good":
      return "#208AEF";
    case "Fair":
      return "#d97706";
    default:
      return "#dc2626";
  }
}
