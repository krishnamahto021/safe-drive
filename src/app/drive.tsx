import { useEffect } from "react";
import { useRouter } from "expo-router";
import { ActiveDriveScreen } from "@/components/drive/active-drive-screen";
import { useDriveSession } from "@/context/drive-session-context";

export default function DriveScreen() {
  const router = useRouter();
  const { session } = useDriveSession();

  useEffect(() => {
    if (session.phase !== "driving") {
      router.replace("/");
    }
  }, [session.phase, router]);

  if (session.phase !== "driving") {
    return null;
  }

  return <ActiveDriveScreen />;
}
