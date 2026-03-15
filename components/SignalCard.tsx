"use client";

import Link from "next/link";
import type { Signal, ImpactLevel } from "@/types/signal";
import { formatDistanceToNow } from "date-fns";
import ActionBar from "./ActionBar";
import { updateSignalState } from "@/lib/storage";
import { useCallback, useEffect, useState } from "react";
import { getSourceFaviconUrl } from "@/lib/source-logos";
import styles from "./SignalCard.module.css";

interface SignalCardProps {
  signal: Signal;
  onStateChange?: () => void;
}

const LUMINORA_LABELS: Record<number, string> = {
  1: "Reasoning",
  2: "Memory",
  3: "Avatar",
  4: "Agents",
  5: "Cost",
};

function ImpactBadge({ level }: { level: ImpactLevel }) {
  const cls =
    level === "high"
      ? styles.badgeHigh
      : level === "medium"
        ? styles.badgeMedium
        : styles.badgeLow;
  return <span className={`${styles.badge} ${cls}`}>{level}</span>;
}

function LuminoraBadge({ signal }: { signal: 1 | 2 | 3 | 4 | 5 }) {
  return (
    <span className={`${styles.badge} ${styles.badgeLuminora}`}>
      {LUMINORA_LABELS[signal]}
    </span>
  );
}

const HN_DOMAIN = "news.ycombinator.com";

function isExternalArticleUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return !parsed.hostname.includes(HN_DOMAIN);
  } catch {
    return false;
  }
}

export default function SignalCard({ signal, onStateChange }: SignalCardProps) {
  const [state, setState] = useState({
    actionState: signal.actionState,
    saved: signal.saved,
    read: signal.read,
  });
  const [lazyImageUrl, setLazyImageUrl] = useState<string | null>(null);

  useEffect(() => {
    setState((s) => ({
      ...s,
      actionState: signal.actionState ?? s.actionState,
      saved: signal.saved,
      read: signal.read,
    }));
  }, [signal.actionState, signal.saved, signal.read]);

  useEffect(() => {
    if (signal.imageUrl || !isExternalArticleUrl(signal.url)) return;
    const encoded = encodeURIComponent(signal.url);
    fetch(`/api/og-image?url=${encoded}`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.imageUrl) setLazyImageUrl(data.imageUrl);
      })
      .catch(() => {});
  }, [signal.id, signal.url, signal.imageUrl]);

  const handleAction = useCallback(
    (
      id: string,
      updates: {
        actionState?: Signal["actionState"];
        saved?: boolean;
        read?: boolean;
      }
    ) => {
      updateSignalState(id, updates);
      setState((s) => ({ ...s, ...updates }));
      onStateChange?.();
    },
    [onStateChange]
  );

  const timeAgo = formatDistanceToNow(new Date(signal.timestamp), {
    addSuffix: true,
  });

  return (
    <article className={styles.card}>
      <div className={styles.cardInner}>
        <div className={styles.cardContent}>
          <div className={styles.meta}>
            <ImpactBadge level={signal.impactLevel} />
            {signal.luminoraSignal && (
              <LuminoraBadge signal={signal.luminoraSignal} />
            )}
            <span className={styles.category}>{signal.category}</span>
            <span className={styles.timestamp}>{timeAgo}</span>
          </div>
          <Link href={`/signals/${signal.id}`} className={styles.title}>
            {signal.title}
          </Link>
          {signal.summary && (
            <p className={styles.summary}>{signal.summary}</p>
          )}
          <div className={styles.source}>
            {getSourceFaviconUrl(signal.source, signal.url) && (
              <img
                src={getSourceFaviconUrl(signal.source, signal.url)}
                alt=""
                className={styles.sourceLogo}
                width={16}
                height={16}
              />
            )}
            <span>{signal.source}</span>
          </div>
          <ActionBar
            signalId={signal.id}
            actionState={state.actionState}
            saved={state.saved}
            read={state.read}
            signalTitle={signal.title}
            onAction={handleAction}
            onIdeaAdded={onStateChange}
          />
        </div>
        {(signal.imageUrl || lazyImageUrl) && (
          <Link
            href={`/signals/${signal.id}`}
            className={styles.thumbnail}
            aria-hidden
          >
            <img
              src={signal.imageUrl || lazyImageUrl || ""}
              alt=""
              width={120}
              height={80}
              loading="lazy"
            />
          </Link>
        )}
      </div>
    </article>
  );
}
