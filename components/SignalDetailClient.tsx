"use client";

import { useEffect } from "react";
import type { Signal } from "@/types/signal";
import { format } from "date-fns";
import { updateSignalState, addIdea } from "@/lib/storage";
import { stripHtml } from "@/lib/signal-utils";
import { getSourceFaviconUrl } from "@/lib/source-logos";
import styles from "./SignalDetail.module.css";

interface SignalDetailClientProps {
  signal: Signal;
}

export default function SignalDetailClient({ signal }: SignalDetailClientProps) {
  useEffect(() => {
    updateSignalState(signal.id, { read: true });
  }, [signal.id]);

  const badgeClass =
    signal.impactLevel === "high"
      ? styles.badgeHigh
      : signal.impactLevel === "medium"
        ? styles.badgeMedium
        : styles.badgeLow;

  return (
    <article className={styles.detail}>
      <div className={styles.meta}>
        <span className={`${styles.badge} ${badgeClass}`}>
          {signal.impactLevel}
        </span>
        <span className={styles.category}>{signal.category}</span>
        <span className={styles.source}>
          {getSourceFaviconUrl(signal.source, signal.url) && (
            <img
              src={getSourceFaviconUrl(signal.source, signal.url)}
              alt=""
              className={styles.sourceLogo}
              width={16}
              height={16}
            />
          )}
          {signal.source}
        </span>
        <span className={styles.timestamp}>
          {format(new Date(signal.timestamp), "MMM d, yyyy · h:mm a")}
        </span>
      </div>
      <h1 className={styles.title}>{signal.title}</h1>
      {signal.imageUrl && (
        <div className={styles.imageWrapper}>
          <img
            src={signal.imageUrl}
            alt=""
            className={styles.heroImage}
          />
        </div>
      )}
      {signal.summary && (
        <p className={styles.summary}>{signal.summary}</p>
      )}
      {signal.content && (
        <div className={styles.content}>
          {stripHtml(signal.content)}
        </div>
      )}
      <div className={styles.actions}>
        <a
          href={signal.url}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.link}
        >
          Read original article →
        </a>
        <button
          type="button"
          className={styles.ideaBtn}
          onClick={() => {
            const idea = prompt(
              "What idea did you spot?",
              signal.title.slice(0, 80)
            );
            if (idea?.trim()) addIdea(idea.trim(), signal.id);
          }}
        >
          + Add to Ideas
        </button>
      </div>
    </article>
  );
}
