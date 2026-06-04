import { useCallback } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { type Href, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDriveSession } from "@/context/drive-session-context";
import { useSensorSuite } from "@/hooks/use-sensor-suite";
import { formatDuration } from "@/lib/session/score";
import { EventList } from "./event-list";
import { ScoreBadge } from "./score-badge";
import { SensorReadout } from "./sensor-readout";

export function ActiveDriveScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { session, endDrive, recordEvent, durationMs } = useDriveSession();

  const onEvent = useCallback(
    (event: Parameters<typeof recordEvent>[0]) => {
      recordEvent(event);
      console.log("[SafeDrive]", event);
    },
    [recordEvent],
  );

  const { status, readings, permissionHint } = useSensorSuite({
    enabled: session.phase === "driving",
    onEvent,
  });

  const handleEnd = () => {
    endDrive();
    router.replace("/summary" as Href);
  };

  const statusLabel =
    status === "active"
      ? "Monitoring"
      : status === "loading"
        ? "Starting sensors…"
        : status === "permission_denied"
          ? "Permission issue"
          : status === "unavailable"
            ? "Sensors unavailable"
            : "Idle";

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.duration}>{formatDuration(durationMs)}</Text>
          <Text style={styles.status}>{statusLabel}</Text>
        </View>
        <ScoreBadge
          score={session.score}
          safetyRating={session.safetyRating}
        />
      </View>

      {status === "permission_denied" && (
        <Text style={styles.hint}>{permissionHint}</Text>
      )}

      <Pressable style={styles.endBtn} onPress={handleEnd}>
        <Text style={styles.endText}>End Drive</Text>
      </Pressable>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        <Text style={styles.section}>Live sensors</Text>
        <SensorReadout readings={readings} />

        <Text style={styles.section}>
          Events ({session.events.length})
        </Text>
        <View style={styles.eventBox}>
          <EventList
            events={session.events}
            emptyMessage="Shake or move the phone to test detection."
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f8fafc",
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  duration: {
    fontSize: 28,
    fontWeight: "700",
    color: "#0f172a",
    fontVariant: ["tabular-nums"],
  },
  status: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 2,
  },
  hint: {
    fontSize: 12,
    color: "#b45309",
    marginBottom: 8,
    lineHeight: 18,
  },
  endBtn: {
    backgroundColor: "#dc2626",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  endText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
    gap: 8,
  },
  section: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 8,
    marginBottom: 6,
  },
  eventBox: {
    height: 220,
  },
});
