import type {
  Signal,
  ImpactLevel,
  SignalCategory,
  SignalBucket,
  LuminoraSignal,
} from "@/types/signal";

const HIGH_IMPACT_SOURCES = [
  "openai",
  "anthropic",
  "deepmind",
  "google deepmind",
  "google ai",
  "deprecations",
  "latent space",
  "ben's bites",
];

/** Map category to CTO 3-Bucket Filter */
export function assignBucket(category: SignalCategory): SignalBucket {
  switch (category) {
    case "ai-models":
    case "agents":
      return "capability";
    case "avatars":
    case "competitors":
      return "interface";
    case "infrastructure":
    case "industry":
      return "cost";
    default:
      return "capability";
  }
}

/** Detect Luminora-relevant signals: 1=reasoning, 2=memory, 3=avatar, 4=agents, 5=cost */
export function assignLuminoraSignal(
  title: string,
  summary: string,
  category: SignalCategory
): LuminoraSignal | undefined {
  const text = `${title} ${summary}`.toLowerCase();
  if (/reasoning|reason|chain.?of.?thought|cot|o1|o3|thinking/i.test(text))
    return 1;
  if (/memory|remember|persistent|context.?window|recall|retention/i.test(text))
    return 2;
  if (
    /avatar|digital.?human|character|companion|genies|ready.?player|replika|character\.ai/i.test(
      text
    ) ||
    category === "avatars"
  )
    return 3;
  if (
    /agent|orchestrat|tool.?call|mcp|harness|framework/i.test(text) ||
    category === "agents"
  )
    return 4;
  if (
    /gpu|inference.?cost|pricing|open.?source|together|nvidia/i.test(text) ||
    category === "infrastructure"
  )
    return 5;
  return undefined;
}

export function assignImpactLevel(
  source: string,
  points?: number,
  feedCategory?: SignalCategory
): ImpactLevel {
  const sourceLower = source.toLowerCase();
  if (HIGH_IMPACT_SOURCES.some((s) => sourceLower.includes(s))) {
    return "high";
  }
  if (sourceLower.includes("hacker news") && points && points >= 50) {
    return "medium";
  }
  if (sourceLower.includes("hacker news") && points && points >= 20) {
    return "medium";
  }
  return "low";
}

export function createSignalId(url: string, title: string): string {
  const str = `${url}-${title}`;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return `sig_${Math.abs(hash).toString(36)}`;
}

export function truncateSummary(text: string, maxLength: number = 160): string {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + "…";
}

/** Decode HTML entities (e.g. &#x2F; → /, &#x27; → ') */
function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec) =>
      String.fromCharCode(parseInt(dec, 10))
    )
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

export function stripHtml(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  );
}

/** Extract first image URL from HTML content or enclosure */
export function extractImageUrl(
  content: string | undefined,
  enclosure?: { url?: string; type?: string }
): string | undefined {
  if (enclosure?.url && enclosure.type?.startsWith("image/")) {
    return enclosure.url;
  }
  if (!content) return undefined;
  const match = content.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match?.[1] ?? undefined;
}
