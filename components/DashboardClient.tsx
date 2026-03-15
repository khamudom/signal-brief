"use client";

import { useCallback, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Signal } from "@/types/signal";
import { getStoredState } from "@/lib/storage";
import SignalList from "./SignalList";
import styles from "./DashboardClient.module.css";

interface DashboardClientProps {
  signals: Signal[];
}

function mergeWithStoredState(signals: Signal[], stored: ReturnType<typeof getStoredState>): Signal[] {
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

function groupSignals(signals: Signal[], stored: ReturnType<typeof getStoredState>): {
  luminora: Signal[];
  capability: Signal[];
  interface: Signal[];
  cost: Signal[];
} {
  const merged = mergeWithStoredState(signals, stored);
  const used = new Set<string>();
  const luminora: Signal[] = [];
  const capability: Signal[] = [];
  const interfaceSignals: Signal[] = [];
  const cost: Signal[] = [];

  // Luminora-relevant first (max 15)
  for (const s of merged) {
    if (s.luminoraSignal && luminora.length < 15 && !used.has(s.id)) {
      luminora.push(s);
      used.add(s.id);
    }
  }

  // Then by bucket
  for (const s of merged) {
    if (used.has(s.id)) continue;
    if (s.bucket === "capability" && capability.length < 12) {
      capability.push(s);
      used.add(s.id);
    }
  }
  for (const s of merged) {
    if (used.has(s.id)) continue;
    if (s.bucket === "interface" && interfaceSignals.length < 12) {
      interfaceSignals.push(s);
      used.add(s.id);
    }
  }
  for (const s of merged) {
    if (used.has(s.id)) continue;
    if (s.bucket === "cost" && cost.length < 10) {
      cost.push(s);
      used.add(s.id);
    }
  }

  return { luminora, capability, interface: interfaceSignals, cost };
}

export default function DashboardClient({ signals }: DashboardClientProps) {
  const router = useRouter();
  const [, setTick] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(600); // 10 min
  const [stored, setStored] = useState<ReturnType<typeof getStoredState>>({});
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refresh = useCallback(() => {
    setStored(getStoredState());
    setTick((t) => t + 1);
  }, []);

  const refreshNews = useCallback(() => {
    setIsRefreshing(true);
    router.refresh();
    setStored(getStoredState());
    setTick((t) => t + 1);
    setTimeout(() => setIsRefreshing(false), 2000);
  }, [router]);

  useEffect(() => {
    setStored(getStoredState());
  }, []);

  useEffect(() => {
    if (!timerActive || secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((s) => (s <= 0 ? 0 : s - 1)), 1000);
    return () => clearInterval(id);
  }, [timerActive, secondsLeft]);

  const { luminora, capability, interface: interfaceSignals, cost } = groupSignals(signals, stored);

  const sections = [
    ...(luminora.length > 0
      ? [
          {
            title: "For Luminora",
            signals: luminora,
            subtitle: "Reasoning · Memory · Avatar · Agents · Cost",
          },
        ]
      : []),
    {
      title: "Bucket 1 — AI Capability Breakthroughs",
      signals: capability,
      subtitle: "Reasoning, context, tool calling, inference",
    },
    {
      title: "Bucket 2 — Interface Shifts",
      signals: interfaceSignals,
      subtitle: "Avatars, voice, companions, wearable AI",
    },
    {
      title: "Bucket 3 — Cost Changes",
      signals: cost,
      subtitle: "GPU pricing, inference cost, open-source models",
    },
  ];

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.relevancePrompt}>
        <strong>Before reading, ask:</strong> &ldquo;Could this change something about our
        product, architecture, or strategy?&rdquo; If no → skip.
      </div>

      <div className={styles.timerRow}>
        <span className={styles.signalCount}>
          ~{signals.length} signals · scan in 10 min
        </span>
        <button
          type="button"
          className={styles.timerBtn}
          onClick={refreshNews}
          disabled={isRefreshing}
          aria-label="Refresh news"
        >
          {isRefreshing ? "Refreshing…" : "Refresh"}
        </button>
        {!timerActive ? (
          <button
            type="button"
            className={styles.timerBtn}
            onClick={() => {
              setTimerActive(true);
              setSecondsLeft(600);
            }}
          >
            Start 10-min scan
          </button>
        ) : (
          <span
            className={`${styles.timerDisplay} ${secondsLeft < 60 ? styles.timerLow : ""}`}
          >
            {formatTime(secondsLeft)} left
          </span>
        )}
      </div>

      <SignalList sections={sections} onStateChange={refresh} />
    </div>
  );
}
