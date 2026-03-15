import type { Signal } from "@/types/signal";
import { fetchRssFeeds } from "./rss";
import { fetchHnStories } from "./hn";

/** Priority sources (RSS / big AI / startup) - ensure we get at least some from each */
const PRIORITY_SOURCES = [
  "OpenAI",
  "Anthropic",
  "Google DeepMind",
  "Google AI",
  "Ben's Bites",
  "Latent Space",
  "AI Deprecations",
  "Y Combinator",
  "TechCrunch",
];

/** Max signals to take per priority source before filling remaining slots */
const MAX_PER_PRIORITY_SOURCE = 6;

export async function fetchAllSignals(): Promise<Signal[]> {
  const [rssSignals, hnSignals] = await Promise.all([
    fetchRssFeeds(),
    fetchHnStories(),
  ]);

  const all = [...rssSignals, ...hnSignals];
  const byUrl = new Map<string, Signal>();
  for (const s of all) {
    if (!byUrl.has(s.url)) {
      byUrl.set(s.url, s);
    }
  }

  const deduped = Array.from(byUrl.values());
  const bySource = new Map<string, Signal[]>();
  for (const s of deduped) {
    const list = bySource.get(s.source) ?? [];
    list.push(s);
    bySource.set(s.source, list);
  }

  // Sort each source's signals by timestamp (newest first)
  for (const list of bySource.values()) {
    list.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  const result: Signal[] = [];
  const used = new Set<string>();

  // 1. Take up to MAX_PER_PRIORITY_SOURCE from each priority source
  for (const source of PRIORITY_SOURCES) {
    const list = bySource.get(source) ?? [];
    let count = 0;
    for (const s of list) {
      if (count >= MAX_PER_PRIORITY_SOURCE || used.has(s.id)) continue;
      result.push(s);
      used.add(s.id);
      count++;
    }
  }

  // 2. Fill remaining slots (up to 50) with most recent from rest (including HN)
  const remaining = deduped
    .filter((s) => !used.has(s.id))
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

  for (const s of remaining) {
    if (result.length >= 50) break;
    result.push(s);
  }

  // 3. Sort final result by timestamp
  result.sort(
    (a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return result;
}
