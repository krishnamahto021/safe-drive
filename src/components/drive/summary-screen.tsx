import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { type Href, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDriveSession } from "@/context/drive-session-context";
import {
  formatDuration,
  PENALTIES,
} from "@/lib/session/score";
import { formatScoreEventLabel } from "@/lib/driving/format";
import type { ScoreEventType } from "@/lib/session/types";
import { ScoreBadge } from "./score-badge";

const SCORE_EVENT_TYPES: ScoreEventType[] = [
  "harsh_braking",
  "harsh_acceleration",
  "sharp_turn",
  "aggressive_steering",
  "excessive_device_movement",
  "phone_handling",
];

export function SummaryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { session, resetSession, durationMs } = useDriveSession();

  const scoringEvents = session.events.filter((e) => e.countsTowardScore);
  const totalEvents = session.events.length;

  const handleNewDrive = () => {
    resetSession();
    router.replace("/" as Href);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 16 },
      ]}
    >
      <Text style={styles.title}>Drive Summary</Text>

      <ScoreBadge
        score={session.score}
        safetyRating={session.safetyRating}
        large
      />

      <View style={styles.statsRow}>
        <Stat label="Duration" value={formatDuration(durationMs)} />
        <Stat label="Total events" value={String(totalEvents)} />
        <Stat
          label="Scoring events"
          value={String(scoringEvents.length)}
        />
      </View>

      <Text style={styles.section}>Event breakdown</Text>
      <View style={styles.card}>
        {SCORE_EVENT_TYPES.map((type) => {
          const count = session.breakdown[type];
          if (count === 0) return null;
          return (
            <View key={type} style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>
                {formatScoreEventLabel(type)}
              </Text>
              <Text style={styles.breakdownValue}>
                {count} (−{PENALTIES[type] * count} pts)
              </Text>
            </View>
          );
        })}
        {scoringEvents.length === 0 && (
          <Text style={styles.empty}>No scoring events — perfect drive!</Text>
        )}
      </View>

      <Text style={styles.section}>Score penalties reference</Text>
      <View style={styles.card}>
        {SCORE_EVENT_TYPES.map((type) => (
          <Text key={type} style={styles.penaltyLine}>
            {formatScoreEventLabel(type)}: −{PENALTIES[type]} per event (harsh
            only)
          </Text>
        ))}
      </View>

      <Pressable style={styles.btn} onPress={handleNewDrive}>
        <Text style={styles.btnText}>Start new drive</Text>
      </Pressable>
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    alignItems: "center",
    gap: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0f172a",
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  stat: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
  },
  statLabel: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 4,
  },
  section: {
    alignSelf: "flex-start",
    fontSize: 12,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  card: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    gap: 10,
  },
  breakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  breakdownLabel: {
    fontSize: 14,
    color: "#334155",
    flex: 1,
  },
  breakdownValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#dc2626",
  },
  empty: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
  },
  penaltyLine: {
    fontSize: 12,
    color: "#64748b",
  },
  btn: {
    width: "100%",
    backgroundColor: "#208AEF",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 8,
  },
  btnText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
  },
});
