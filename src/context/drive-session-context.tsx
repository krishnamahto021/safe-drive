import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { DrivingEvent } from "@/lib/driving/types";
import {
  buildBreakdown,
  calculateScore,
  getSafetyRating,
  toSessionEvent,
} from "@/lib/session/score";
import type { DriveSession, SessionEvent } from "@/lib/session/types";

type DriveSessionContextValue = {
  session: DriveSession;
  startDrive: () => void;
  endDrive: () => void;
  resetSession: () => void;
  recordEvent: (event: DrivingEvent) => void;
  durationMs: number;
};

const initialSession = (): DriveSession => ({
  phase: "idle",
  startedAt: null,
  endedAt: null,
  events: [],
  score: 100,
  safetyRating: "Excellent",
  breakdown: {
    harsh_braking: 0,
    harsh_acceleration: 0,
    sharp_turn: 0,
    aggressive_steering: 0,
    excessive_device_movement: 0,
    phone_handling: 0,
  },
});

const DriveSessionContext = createContext<DriveSessionContextValue | null>(
  null,
);

function DurationTicker({
  active,
  onTick,
}: {
  active: boolean;
  onTick: () => void;
}) {
  useEffect(() => {
    if (!active) return;
    const id = setInterval(onTick, 1000);
    return () => clearInterval(id);
  }, [active, onTick]);

  return null;
}

export function DriveSessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<DriveSession>(initialSession);
  const [tick, setTick] = useState(0);

  const durationMs = useMemo(() => {
    if (!session.startedAt) return 0;
    const end = session.endedAt ?? Date.now();
    return end - session.startedAt;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- tick drives live duration
  }, [session.startedAt, session.endedAt, tick]);

  const startDrive = useCallback(() => {
    setSession({
      ...initialSession(),
      phase: "driving",
      startedAt: Date.now(),
    });
  }, []);

  const endDrive = useCallback(() => {
    setSession((prev) => {
      if (prev.phase !== "driving" || !prev.startedAt) return prev;
      const endedAt = Date.now();
      const score = calculateScore(prev.events);
      return {
        ...prev,
        phase: "summary",
        endedAt,
        score,
        safetyRating: getSafetyRating(score),
        breakdown: buildBreakdown(prev.events),
      };
    });
  }, []);

  const resetSession = useCallback(() => {
    setSession(initialSession());
  }, []);

  const recordEvent = useCallback((event: DrivingEvent) => {
    setSession((prev) => {
      if (prev.phase !== "driving") return prev;

      const sessionEvent: SessionEvent = toSessionEvent(
        event,
        `${event.type}-${event.timestamp}-${Math.random().toString(36).slice(2, 7)}`,
      );

      const events = [sessionEvent, ...prev.events];
      const score = calculateScore(events);

      return {
        ...prev,
        events,
        score,
        safetyRating: getSafetyRating(score),
        breakdown: buildBreakdown(events),
      };
    });
  }, []);

  const onTick = useCallback(() => setTick((t) => t + 1), []);

  const value = useMemo(
    () => ({
      session,
      startDrive,
      endDrive,
      resetSession,
      recordEvent,
      durationMs,
    }),
    [session, startDrive, endDrive, resetSession, recordEvent, durationMs],
  );

  return (
    <DriveSessionContext.Provider value={value}>
      <DurationTicker
        active={session.phase === "driving"}
        onTick={onTick}
      />
      {children}
    </DriveSessionContext.Provider>
  );
}

export function useDriveSession() {
  const ctx = useContext(DriveSessionContext);
  if (!ctx) {
    throw new Error("useDriveSession must be used within DriveSessionProvider");
  }
  return ctx;
}
