/**
 * Source-to-domain mapping for favicon lookup.
 * Uses Google's favicon service: https://www.google.com/s2/favicons?domain={domain}&sz={size}
 */
const SOURCE_DOMAINS: Record<string, string> = {
  "Latent Space": "latent.space",
  OpenAI: "openai.com",
  Anthropic: "anthropic.com",
  "Google DeepMind": "deepmind.google",
  "Google AI": "ai.googleblog.com",
  "Ben's Bites": "bensbites.com",
  "AI Deprecations": "deprecations.info",
  "Hacker News": "news.ycombinator.com",
  "Y Combinator": "ycombinator.com",
  TechCrunch: "techcrunch.com",
  VentureBeat: "venturebeat.com",
  SaaStr: "saastr.com",
};

const FAVICON_BASE = "https://www.google.com/s2/favicons";

/**
 * Get the favicon URL for a news source.
 * Falls back to extracting domain from article URL for unknown sources.
 */
export function getSourceFaviconUrl(
  source: string,
  articleUrl?: string,
  size: number = 32
): string {
  const domain = SOURCE_DOMAINS[source] ?? extractDomain(articleUrl);
  if (!domain) {
    return "";
  }
  return `${FAVICON_BASE}?domain=${encodeURIComponent(domain)}&sz=${size}`;
}

function extractDomain(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return undefined;
  }
}
