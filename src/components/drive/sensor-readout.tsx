import { StyleSheet, Text, View } from "react-native";
import type { SensorReadings } from "@/hooks/use-sensor-suite";

type SensorReadoutProps = {
  readings: SensorReadings;
};

function fmt(n: number | undefined, digits = 2): string {
  if (n === undefined) return "—";
  return n.toFixed(digits);
}

function SensorCard({
  title,
  lines,
}: {
  title: string;
  lines: string[];
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {lines.map((line) => (
        <Text key={line} style={styles.line}>
          {line}
        </Text>
      ))}
    </View>
  );
}

export function SensorReadout({ readings }: SensorReadoutProps) {
  const a = readings.accelerometer;
  const g = readings.gyroscope;
  const f = readings.filtered;
  const m = readings.magnetometer;

  return (
    <View style={styles.grid}>
      <SensorCard
        title="Accelerometer"
        lines={
          a
            ? [
                `x: ${fmt(a.x)} m/s²`,
                `y: ${fmt(a.y)} m/s²`,
                `z: ${fmt(a.z)} m/s²`,
              ]
            : ["Waiting…"]
        }
      />
      <SensorCard
        title="Gyroscope"
        lines={
          g
            ? [
                `α: ${fmt(g.x)} rad/s`,
                `β: ${fmt(g.y)} rad/s`,
                `γ: ${fmt(g.z)} rad/s`,
              ]
            : ["Waiting…"]
        }
      />
      <SensorCard
        title="Device Motion (vehicle)"
        lines={
          f
            ? [
                `Forward: ${fmt(f.forwardG)}g`,
                `Lateral: ${fmt(f.lateralG)}g`,
                `Vertical: ${fmt(f.verticalG)}g`,
              ]
            : ["Waiting…"]
        }
      />
      <SensorCard
        title="Magnetometer"
        lines={
          m
            ? [
                `x: ${fmt(m.x, 1)} µT`,
                `y: ${fmt(m.y, 1)} µT`,
                `z: ${fmt(m.z, 1)} µT`,
                readings.heading !== null
                  ? `Heading: ${readings.heading}°`
                  : "",
              ].filter(Boolean)
            : ["N/A on this device"]
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: 10,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#208AEF",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  line: {
    fontSize: 13,
    color: "#334155",
    fontFamily: "monospace",
  },
});
