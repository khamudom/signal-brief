import type { ActionState } from "@/types/signal";

const STORAGE_KEY = "signal-brief-state";

export interface StoredSignalState {
  actionState?: ActionState;
  saved: boolean;
  read: boolean;
}

export interface StoredState {
  [signalId: string]: StoredSignalState;
}

export function getStoredState(): StoredState {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as StoredState;
  } catch {
    return {};
  }
}

export function updateSignalState(
  signalId: string,
  updates: Partial<StoredSignalState>
): StoredState {
  const state = getStoredState();
  const current = state[signalId] || {
    actionState: undefined,
    saved: false,
    read: false,
  };
  state[signalId] = { ...current, ...updates };
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
  return state;
}

export function getSavedSignalIds(): string[] {
  const state = getStoredState();
  return Object.entries(state)
    .filter(([, s]) => s.saved)
    .map(([id]) => id);
}

// Interesting Ideas (CTO pattern collection)
const IDEAS_KEY = "signal-brief-ideas";

export interface Idea {
  id: string;
  text: string;
  sourceSignalId?: string;
  createdAt: string;
}

export function getIdeas(): Idea[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(IDEAS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Idea[];
    return parsed.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch {
    return [];
  }
}

export function addIdea(text: string, sourceSignalId?: string): Idea {
  const ideas = getIdeas();
  const idea: Idea = {
    id: `idea_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    text: text.trim(),
    sourceSignalId,
    createdAt: new Date().toISOString(),
  };
  ideas.unshift(idea);
  if (typeof window !== "undefined") {
    localStorage.setItem(IDEAS_KEY, JSON.stringify(ideas));
  }
  return idea;
}

export function removeIdea(id: string): void {
  const ideas = getIdeas().filter((i) => i.id !== id);
  if (typeof window !== "undefined") {
    localStorage.setItem(IDEAS_KEY, JSON.stringify(ideas));
  }
}
