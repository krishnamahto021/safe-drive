import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { DriveSessionProvider } from "@/context/drive-session-context";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <DriveSessionProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </DriveSessionProvider>
    </SafeAreaProvider>
  );
}
