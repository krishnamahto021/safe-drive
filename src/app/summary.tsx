import { useEffect } from "react";
import { useRouter } from "expo-router";
import { SummaryScreen } from "@/components/drive/summary-screen";
import { useDriveSession } from "@/context/drive-session-context";

export default function SummaryRoute() {
  const router = useRouter();
  const { session } = useDriveSession();

  useEffect(() => {
    if (session.phase !== "summary") {
      router.replace("/");
    }
  }, [session.phase, router]);

  if (session.phase !== "summary") {
    return null;
  }

  return <SummaryScreen />;
}
