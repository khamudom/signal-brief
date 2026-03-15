"use client";

import { useState, useCallback, useEffect } from "react";
import { getIdeas, addIdea, removeIdea, type Idea } from "@/lib/storage";
import { formatDistanceToNow } from "date-fns";
import styles from "./IdeasClient.module.css";

export default function IdeasClient() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [newIdea, setNewIdea] = useState("");

  const loadIdeas = useCallback(() => {
    setIdeas(getIdeas());
  }, []);

  useEffect(() => {
    loadIdeas();
  }, [loadIdeas]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newIdea.trim();
    if (!trimmed) return;
    addIdea(trimmed);
    setNewIdea("");
    loadIdeas();
  };

  const handleRemove = (id: string) => {
    removeIdea(id);
    loadIdeas();
  };

  const currentIdeas = ideas;

  return (
    <div className={styles.wrapper}>
      <form onSubmit={handleAdd} className={styles.form}>
        <input
          type="text"
          value={newIdea}
          onChange={(e) => setNewIdea(e.target.value)}
          placeholder="e.g. avatars + agents, emotional memory systems..."
          className={styles.input}
          maxLength={200}
        />
        <button type="submit" className={styles.addBtn} disabled={!newIdea.trim()}>
          Add idea
        </button>
      </form>

      <ul className={styles.list}>
        {currentIdeas.map((idea) => (
          <li key={idea.id} className={styles.item}>
            <span className={styles.text}>{idea.text}</span>
            <div className={styles.meta}>
              <span className={styles.time}>
                {formatDistanceToNow(new Date(idea.createdAt), { addSuffix: true })}
              </span>
              <button
                type="button"
                className={styles.removeBtn}
                onClick={() => handleRemove(idea.id)}
                aria-label="Remove idea"
              >
                ×
              </button>
            </div>
          </li>
        ))}
      </ul>

      {currentIdeas.length === 0 && (
        <p className={styles.empty}>
          No ideas yet. Add patterns you notice while scanning signals.
        </p>
      )}
    </div>
  );
}
