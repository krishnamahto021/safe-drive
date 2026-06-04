import { useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDrivingDetector } from "@/hooks/use-driving-detector";
import {
  formatEventSummary,
  severityColor,
} from "@/lib/driving/format";
import type { SensitivityPreset } from "@/lib/driving/sensitivity";
import type { DrivingEvent } from "@/lib/driving/types";
import type { DetectorStatus } from "@/hooks/use-driving-detector";

const PRESETS: SensitivityPreset[] = ["relaxed", "balanced", "aggressive"];

function StatusBadge({ status }: { status: DetectorStatus }) {
  const config = {
    loading: { label: "Starting…", color: "#6b7280", bg: "#f3f4f6" },
    unavailable: {
      label: "Motion sensor unavailable",
      color: "#dc2626",
      bg: "#fef2f2",
    },
    permission_denied: {
      label: "Motion permission denied",
      color: "#dc2626",
      bg: "#fef2f2",
    },
    active: { label: "Monitoring", color: "#059669", bg: "#ecfdf5" },
  }[status];

  return (
    <View style={[styles.badge, { backgroundColor: config.bg }]}>
      <View style={[styles.badgeDot, { backgroundColor: config.color }]} />
      <Text style={[styles.badgeText, { color: config.color }]}>
        {config.label}
      </Text>
    </View>
  );
}

function GForceRow({
  label,
  value,
  hint,
}: {
  label: string;
  value: number | null;
  hint: string;
}) {
  const display = value !== null ? value.toFixed(2) : "—";
  const barRatio =
    value !== null ? Math.min(1, Math.abs(value) / 1.5) : 0;

  return (
    <View style={styles.gRow}>
      <View style={styles.gHeader}>
        <Text style={styles.gLabel}>{label}</Text>
        <Text style={styles.gValue}>{display}g</Text>
      </View>
      <View style={styles.gTrack}>
        <View style={[styles.gFill, { flex: barRatio }]} />
        <View style={{ flex: 1 - barRatio }} />
      </View>
      <Text style={styles.gHint}>{hint}</Text>
    </View>
  );
}

function EventRow({ event }: { event: DrivingEvent }) {
  const time = new Date(event.timestamp).toLocaleTimeString();

  return (
    <View style={styles.eventRow}>
      <View
        style={[
          styles.severityStripe,
          { backgroundColor: severityColor(event.severity) },
        ]}
      />
      <View style={styles.eventBody}>
        <Text style={styles.eventTitle}>{formatEventSummary(event)}</Text>
        <Text style={styles.eventTime}>{time}</Text>
      </View>
    </View>
  );
}

export function DrivingMonitor() {
  const insets = useSafeAreaInsets();
  const [sensitivity, setSensitivity] = useState<SensitivityPreset>("balanced");
  const { status, liveSample, events, permissionHint } =
    useDrivingDetector({ sensitivity });

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12 }]}>
      <Text style={styles.title}>Safe Drive</Text>
      <Text style={styles.subtitle}>Harsh driving monitor</Text>

      <StatusBadge status={status} />
      {status === "permission_denied" && (
        <Text style={styles.permissionHint}>{permissionHint}</Text>
      )}

      <Text style={styles.sectionLabel}>Sensitivity</Text>
      <View style={styles.presetRow}>
        {PRESETS.map((preset) => {
          const selected = sensitivity === preset;
          return (
            <Pressable
              key={preset}
              onPress={() => setSensitivity(preset)}
              style={[styles.presetBtn, selected && styles.presetBtnSelected]}
            >
              <Text
                style={[
                  styles.presetText,
                  selected && styles.presetTextSelected,
                ]}
              >
                {preset.charAt(0).toUpperCase() + preset.slice(1)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.sectionLabel}>Live acceleration (filtered)</Text>
      <View style={styles.card}>
        <GForceRow
          label="Forward"
          value={liveSample?.forwardG ?? null}
          hint="Braking (−) · Acceleration (+)"
        />
        <GForceRow
          label="Lateral"
          value={liveSample?.lateralG ?? null}
          hint="Left (−) · Right (+)"
        />
        <GForceRow
          label="Vertical"
          value={liveSample?.verticalG ?? null}
          hint="Bump spikes (+)"
        />
      </View>

      <Text style={styles.sectionLabel}>
        Events {events.length > 0 ? `(${events.length})` : ""}
      </Text>
      <FlatList
        data={events}
        keyExtractor={(item) => `${item.type}-${item.timestamp}`}
        renderItem={({ item }) => <EventRow event={item} />}
        style={styles.eventList}
        contentContainerStyle={
          events.length === 0 ? styles.eventListEmpty : undefined
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {status === "active"
              ? "No events yet. Drive or simulate motion to test."
              : "Waiting for sensor…"}
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f8fafc",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#0f172a",
  },
  subtitle: {
    fontSize: 15,
    color: "#64748b",
    marginBottom: 16,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 20,
    gap: 8,
  },
  badgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: "600",
  },
  permissionHint: {
    fontSize: 13,
    color: "#b45309",
    lineHeight: 20,
    marginTop: -12,
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  presetRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 20,
  },
  presetBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#e2e8f0",
    alignItems: "center",
  },
  presetBtnSelected: {
    backgroundColor: "#208AEF",
  },
  presetText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
  },
  presetTextSelected: {
    color: "#fff",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  gRow: {
    gap: 4,
  },
  gHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  gLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0f172a",
  },
  gValue: {
    fontSize: 15,
    fontWeight: "700",
    color: "#208AEF",
    fontVariant: ["tabular-nums"],
  },
  gTrack: {
    height: 6,
    backgroundColor: "#e2e8f0",
    borderRadius: 3,
    overflow: "hidden",
    flexDirection: "row",
  },
  gFill: {
    height: "100%",
    backgroundColor: "#208AEF",
    borderRadius: 3,
  },
  gHint: {
    fontSize: 12,
    color: "#94a3b8",
  },
  eventList: {
    flex: 1,
  },
  eventListEmpty: {
    flexGrow: 1,
    justifyContent: "center",
  },
  emptyText: {
    textAlign: "center",
    color: "#94a3b8",
    fontSize: 14,
    paddingVertical: 24,
  },
  eventRow: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 8,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  severityStripe: {
    width: 4,
  },
  eventBody: {
    flex: 1,
    padding: 12,
    gap: 2,
  },
  eventTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0f172a",
  },
  eventTime: {
    fontSize: 12,
    color: "#94a3b8",
  },
});
