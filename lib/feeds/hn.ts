import type { Signal, SignalCategory } from "@/types/signal";
import {
  assignImpactLevel,
  assignBucket,
  assignLuminoraSignal,
  createSignalId,
  truncateSummary,
  stripHtml,
} from "@/lib/signal-utils";

const HN_API = "https://hn.algolia.com/api/v1/search_by_date";

export interface HnQueryConfig {
  query: string;
  source: string;
  category: SignalCategory;
}

const HN_QUERIES: HnQueryConfig[] = [
  { query: "AI agent", source: "Hacker News", category: "agents" },
  { query: "AI avatar", source: "Hacker News", category: "avatars" },
  { query: "digital human AI", source: "Hacker News", category: "avatars" },
  { query: "AI reasoning", source: "Hacker News", category: "ai-models" },
  { query: "AI memory", source: "Hacker News", category: "agents" },
  { query: "AI games", source: "Hacker News", category: "avatars" },
  { query: "AI 3D game", source: "Hacker News", category: "avatars" },
  { query: "agentic AI", source: "Hacker News", category: "agents" },
  {
    query: "GPU inference",
    source: "Hacker News",
    category: "infrastructure",
  },
  {
    query: "model hosting",
    source: "Hacker News",
    category: "infrastructure",
  },
  // Startup ecosystem: help, funding, AI startups
  { query: "startup funding", source: "Hacker News", category: "industry" },
  { query: "AI startup", source: "Hacker News", category: "industry" },
  { query: "seed round", source: "Hacker News", category: "industry" },
  { query: "series A", source: "Hacker News", category: "industry" },
  { query: "YC startup", source: "Hacker News", category: "industry" },
  { query: "founder advice", source: "Hacker News", category: "industry" },
];

interface HnHit {
  objectID: string;
  title: string;
  url?: string;
  story_text?: string;
  points: number;
  created_at: string;
  author: string;
}

interface HnResponse {
  hits: HnHit[];
}

export async function fetchHnStories(): Promise<Signal[]> {
  const results = await Promise.allSettled(
    HN_QUERIES.map(async (config) => {
      const params = new URLSearchParams({
        query: config.query,
        tags: "story",
        hitsPerPage: "15",
      });
      const response = await fetch(`${HN_API}?${params}`, {
        next: { revalidate: 300 },
      });
      const data: HnResponse = await response.json();
      return (data.hits || []).map((hit) => {
        const url =
          hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`;
        const summary = truncateSummary(
          stripHtml(hit.story_text || hit.title || "")
        );
        const id = createSignalId(url, hit.title);
        const titleVal = hit.title;
        const summaryVal = summary || hit.title;
        return {
          id,
          title: titleVal,
          url,
          source: config.source,
          category: config.category,
          summary: summaryVal,
          timestamp: hit.created_at,
          impactLevel: assignImpactLevel(config.source, hit.points),
          bucket: assignBucket(config.category),
          luminoraSignal: assignLuminoraSignal(titleVal, summaryVal, config.category),
          saved: false,
          read: false,
          content: hit.story_text || undefined,
        } satisfies Signal;
      });
    })
  );

  const signals: Signal[] = [];
  for (const result of results) {
    if (result.status === "fulfilled") {
      signals.push(...result.value);
    }
  }
  return signals;
}
