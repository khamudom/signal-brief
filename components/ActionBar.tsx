"use client";

import type { ActionState } from "@/types/signal";
import { addIdea } from "@/lib/storage";
import styles from "./ActionBar.module.css";

const ACTIONS: { value: ActionState; label: string }[] = [
  { value: "ignore", label: "Skip" },
  { value: "watch", label: "Watch" },
  { value: "discuss", label: "Discuss" },
  { value: "act", label: "Act" },
  { value: "save", label: "Save" },
  { value: "read", label: "Read" },
];

interface ActionBarProps {
  signalId: string;
  actionState?: ActionState;
  saved: boolean;
  read: boolean;
  signalTitle?: string;
  onAction: (
    id: string,
    updates: { actionState?: ActionState; saved?: boolean; read?: boolean }
  ) => void;
  onIdeaAdded?: () => void;
}

export default function ActionBar({
  signalId,
  actionState,
  saved,
  read,
  signalTitle = "",
  onAction,
  onIdeaAdded,
}: ActionBarProps) {
  const handleClick = (value: ActionState) => {
    if (value === "save") {
      onAction(signalId, { saved: !saved });
    } else if (value === "read") {
      onAction(signalId, { read: !read });
    } else {
      onAction(signalId, {
        actionState: actionState === value ? undefined : value,
      });
    }
  };

  const handleAddIdea = () => {
    const idea = prompt(
      "What idea did you spot? (e.g. avatars + agents, emotional memory)",
      signalTitle.slice(0, 80)
    );
    if (idea?.trim()) {
      addIdea(idea.trim(), signalId);
      onIdeaAdded?.();
    }
  };

  return (
    <div className={styles.bar}>
      {ACTIONS.map(({ value, label }) => {
        const isActive =
          (value === "save" && saved) ||
          (value === "read" && read) ||
          (value !== "save" && value !== "read" && actionState === value);
        return (
          <button
            key={value}
            type="button"
            className={`${styles.btn} ${isActive ? styles.btnActive : ""}`}
            onClick={() => handleClick(value)}
          >
            {label}
          </button>
        );
      })}
      <button
        type="button"
        className={styles.btn}
        onClick={handleAddIdea}
        title="Save as idea"
      >
        Idea
      </button>
    </div>
  );
}
