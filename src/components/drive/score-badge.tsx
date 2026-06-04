import { StyleSheet, Text, View } from "react-native";
import { safetyRatingColor } from "@/lib/driving/format";

type ScoreBadgeProps = {
  score: number;
  safetyRating: string;
  large?: boolean;
};

export function ScoreBadge({ score, safetyRating, large }: ScoreBadgeProps) {
  const color = safetyRatingColor(safetyRating);

  return (
    <View style={[styles.wrap, large && styles.wrapLarge]}>
      <Text style={[styles.score, large && styles.scoreLarge]}>{score}</Text>
      <Text style={[styles.label, { color }]}>{safetyRating}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    gap: 4,
  },
  wrapLarge: {
    paddingVertical: 8,
  },
  score: {
    fontSize: 36,
    fontWeight: "800",
    color: "#0f172a",
    fontVariant: ["tabular-nums"],
  },
  scoreLarge: {
    fontSize: 56,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
  },
});
