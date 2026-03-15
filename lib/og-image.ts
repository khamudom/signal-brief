/**
 * Fetch og:image from a URL. Used for HN items that link to external articles.
 */

const OG_IMAGE_REGEX =
  /<meta[^>]+property=["'](?:og:image|twitter:image)["'][^>]+content=["']([^"']+)["']/i;
const OG_IMAGE_CONTENT_FIRST =
  /<meta[^>]+content=["']([^"']+)["'][^>]+property=["'](?:og:image|twitter:image)["']/i;

export async function fetchOgImage(url: string): Promise<string | undefined> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "SignalBrief/1.0 (CTO Intelligence Dashboard; +https://github.com)",
      },
      next: { revalidate: 3600 },
    });
    clearTimeout(timeout);

    if (!res.ok) return undefined;
    const html = await res.text();

    const match =
      html.match(OG_IMAGE_REGEX) ?? html.match(OG_IMAGE_CONTENT_FIRST);
    const imageUrl = match?.[1];
    if (!imageUrl) return undefined;

    return decodeHtmlEntities(imageUrl);
  } catch {
    return undefined;
  }
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'");
}
