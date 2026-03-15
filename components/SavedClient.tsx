"use client";

import { useCallback, useState } from "react";
import type { Signal } from "@/types/signal";
import { getStoredState, getSavedSignalIds } from "@/lib/storage";
import SignalCard from "./SignalCard";
import styles from "./SavedClient.module.css";

interface SavedClientProps {
  signals: Signal[];
}

function mergeWithStoredState(signals: Signal[]): Signal[] {
  const stored = getStoredState();
  return signals.map((s) => {
    const st = stored[s.id];
    if (!st) return s;
    return {
      ...s,
      actionState: st.actionState ?? s.actionState,
      saved: st.saved,
      read: st.read,
    };
  });
}

export default function SavedClient({ signals }: SavedClientProps) {
  const [savedIds, setSavedIds] = useState<string[]>(() => getSavedSignalIds());
  const [, setTick] = useState(0);
  const refresh = useCallback(() => {
    setSavedIds(getSavedSignalIds());
    setTick((t) => t + 1);
  }, []);

  const merged = mergeWithStoredState(signals);
  const savedSignals = merged.filter((s) => savedIds.includes(s.id));

  return (
    <div className={styles.wrapper}>
      {savedSignals.length === 0 ? (
        <p className={styles.empty}>
          No saved signals yet. Use the &ldquo;Save&rdquo; button on any signal
          card to save it here.
        </p>
      ) : (
        <div className={styles.list}>
          {savedSignals.map((signal) => (
            <SignalCard
              key={signal.id}
              signal={signal}
              onStateChange={refresh}
            />
          ))}
        </div>
      )}
    </div>
  );
}
