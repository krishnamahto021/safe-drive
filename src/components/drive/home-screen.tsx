import { Pressable, StyleSheet, Text, View } from "react-native";
import { type Href, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDriveSession } from "@/context/drive-session-context";
import { getMotionPermissionHint } from "@/hooks/use-sensor-suite";

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { startDrive } = useDriveSession();

  const handleStart = () => {
    startDrive();
    router.push("/drive" as Href);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 16 }]}>
      <Text style={styles.title}>Safe Drive</Text>
      <Text style={styles.subtitle}>
        Sensor-based driver safety monitor for telematics-style event detection.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Before you drive</Text>
        <Text style={styles.bullet}>
          • Mount phone portrait on dash, screen facing you
        </Text>
        <Text style={styles.bullet}>
          • Use Expo Go on a physical device (not emulator)
        </Text>
        <Text style={styles.bullet}>
          • Enable motion permissions for Expo Go (see below)
        </Text>
        <Text style={styles.note}>
          Sessions are stored in memory only — reloading the app clears history.
        </Text>
      </View>

      <View style={styles.permCard}>
        <Text style={styles.permTitle}>Expo Go permissions</Text>
        <Text style={styles.permText}>{getMotionPermissionHint()}</Text>
      </View>

      <Pressable style={styles.startBtn} onPress={handleStart}>
        <Text style={styles.startText}>Start Drive</Text>
      </Pressable>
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
    fontSize: 32,
    fontWeight: "800",
    color: "#0f172a",
  },
  subtitle: {
    fontSize: 15,
    color: "#64748b",
    marginTop: 8,
    marginBottom: 24,
    lineHeight: 22,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 4,
  },
  bullet: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 20,
  },
  note: {
    fontSize: 12,
    color: "#94a3b8",
    marginTop: 8,
    fontStyle: "italic",
  },
  permCard: {
    backgroundColor: "#eff6ff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 32,
  },
  permTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1d4ed8",
    marginBottom: 6,
  },
  permText: {
    fontSize: 13,
    color: "#334155",
    lineHeight: 20,
  },
  startBtn: {
    backgroundColor: "#208AEF",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  startText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
});
