import { ScrollView, StyleSheet, Text, View } from "react-native";
import {
  formatEventSummary,
  severityColor,
} from "@/lib/driving/format";
import type { SessionEvent } from "@/lib/session/types";

type EventListProps = {
  events: SessionEvent[];
  emptyMessage?: string;
};

function EventRow({ event }: { event: SessionEvent }) {
  const time = new Date(event.timestamp).toLocaleTimeString();
  const penalty =
    event.countsTowardScore ? `  −${event.penalty}` : "  (no score impact)";

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.stripe,
          { backgroundColor: severityColor(event.severity) },
        ]}
      />
      <View style={styles.body}>
        <Text style={styles.title}>{formatEventSummary(event)}</Text>
        <Text style={styles.meta}>
          {time}
          {penalty}
        </Text>
      </View>
    </View>
  );
}

export function EventList({ events, emptyMessage }: EventListProps) {
  if (events.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.empty}>{emptyMessage ?? "No events yet"}</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.list}
      nestedScrollEnabled
      showsVerticalScrollIndicator
    >
      {events.map((item) => (
        <EventRow key={item.id} event={item} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
  },
  empty: {
    textAlign: "center",
    color: "#94a3b8",
    fontSize: 14,
    padding: 24,
  },
  row: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 10,
    marginBottom: 8,
    overflow: "hidden",
  },
  stripe: {
    width: 4,
  },
  body: {
    flex: 1,
    padding: 10,
    gap: 2,
  },
  title: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0f172a",
  },
  meta: {
    fontSize: 11,
    color: "#94a3b8",
  },
});
