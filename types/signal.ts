export type ImpactLevel = "high" | "medium" | "low";

export type ActionState =
  | "ignore"
  | "watch"
  | "discuss"
  | "act"
  | "save"
  | "read";

export type SignalCategory =
  | "ai-models"
  | "agents"
  | "avatars"
  | "infrastructure"
  | "competitors"
  | "industry";

/** CTO Filter: Bucket 1 = AI capability breakthroughs, Bucket 2 = Interface shifts, Bucket 3 = Cost changes */
export type SignalBucket = "capability" | "interface" | "cost";

/** Luminora-relevant signals: 1=reasoning, 2=memory, 3=avatar, 4=agents, 5=cost */
export type LuminoraSignal = 1 | 2 | 3 | 4 | 5;

export interface Signal {
  id: string;
  title: string;
  url: string;
  source: string;
  category: SignalCategory;
  summary: string;
  timestamp: string;
  impactLevel: ImpactLevel;
  /** CTO 3-Bucket Filter */
  bucket: SignalBucket;
  /** Luminora-relevant signal type (1-5) if applicable */
  luminoraSignal?: LuminoraSignal;
  actionState?: ActionState;
  saved: boolean;
  read: boolean;
  content?: string;
  /** Article/feed image URL for card display */
  imageUrl?: string;
}
