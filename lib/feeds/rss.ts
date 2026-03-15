import Parser from "rss-parser";
import type { Signal, SignalCategory } from "@/types/signal";
import {
  assignImpactLevel,
  assignBucket,
  assignLuminoraSignal,
  createSignalId,
  truncateSummary,
  stripHtml,
  extractImageUrl,
} from "@/lib/signal-utils";

const parser = new Parser();

export interface RssFeedConfig {
  url: string;
  source: string;
  category: SignalCategory;
}

const RSS_FEEDS: RssFeedConfig[] = [
  // Big AI company blogs
  {
    url: "https://openai.com/news/rss.xml",
    source: "OpenAI",
    category: "ai-models",
  },
  {
    url: "https://www.anthropic.com/news/feed_anthropic.xml",
    source: "Anthropic",
    category: "ai-models",
  },
  {
    url: "https://deepmind.google/blog/feed.xml",
    source: "Google DeepMind",
    category: "ai-models",
  },
  {
    url: "https://feeds.feedburner.com/blogspot/gJZg",
    source: "Google AI",
    category: "ai-models",
  },
  // Curated AI newsletters & aggregators
  {
    url: "https://www.bensbites.com/feed",
    source: "Ben's Bites",
    category: "ai-models",
  },
  {
    url: "https://www.latent.space/feed",
    source: "Latent Space",
    category: "ai-models",
  },
  {
    url: "https://deprecations.info/v1/feed.xml",
    source: "AI Deprecations",
    category: "infrastructure",
  },
  // Startup ecosystem: help, funding, AI startups
  {
    url: "https://blog.ycombinator.com/feed/",
    source: "Y Combinator",
    category: "industry",
  },
  {
    url: "https://techcrunch.com/feed/",
    source: "TechCrunch",
    category: "industry",
  },
  {
    url: "https://venturebeat.com/feed/",
    source: "VentureBeat",
    category: "industry",
  },
  {
    url: "https://www.saastr.com/feed/",
    source: "SaaStr",
    category: "industry",
  },
];

export async function fetchRssFeeds(): Promise<Signal[]> {
  const results = await Promise.allSettled(
    RSS_FEEDS.map(async (feed) => {
      const response = await fetch(feed.url, {
        next: { revalidate: 300 },
        headers: {
          "User-Agent":
            "SignalBrief/1.0 (CTO Intelligence Dashboard; +https://github.com)",
        },
      });
      const xml = await response.text();
      const parsed = await parser.parseString(xml);
      return (parsed.items || []).map((item) => {
        const title = item.title || "Untitled";
        const url = item.link || item.guid || "";
        const rawContent = item.content || item.summary || "";
        const contentForSummary = item.contentSnippet || rawContent || "";
        const summary = truncateSummary(stripHtml(contentForSummary));
        const pubDate = item.pubDate || item.isoDate || new Date().toISOString();
        const id = createSignalId(url, title);
        const titleVal = title;
        const summaryVal = summary || title;
        const imageUrl = extractImageUrl(rawContent, item.enclosure);
        return {
          id,
          title: titleVal,
          url,
          source: feed.source,
          category: feed.category,
          summary: summaryVal,
          timestamp: new Date(pubDate).toISOString(),
          impactLevel: assignImpactLevel(feed.source, undefined, feed.category),
          bucket: assignBucket(feed.category),
          luminoraSignal: assignLuminoraSignal(titleVal, summaryVal, feed.category),
          saved: false,
          read: false,
          content: rawContent || undefined,
          imageUrl: imageUrl || undefined,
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
