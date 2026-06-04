import type { DrivingEvent, DrivingEventType, Severity } from "./types";

const EVENT_LABELS: Record<DrivingEventType, string> = {
  braking: "Braking",
  acceleration: "Hard acceleration",
  turn_right: "Sharp turn (right)",
  turn_left: "Sharp turn (left)",
  bump: "Bump / pothole",
  phone_handling: "Phone handling",
  phone_rotation: "Phone rotation",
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

export function formatSeverity(severity: Severity): string {
  return SEVERITY_LABELS[severity];
}

export function formatEventSummary(event: DrivingEvent): string {
  const g =
    event.valueG !== undefined ? ` (${event.valueG.toFixed(2)}g)` : "";
  return `${formatEventLabel(event.type)} — ${formatSeverity(event.severity)}${g}`;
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
