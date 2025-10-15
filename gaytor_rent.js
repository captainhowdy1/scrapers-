// Gaytor.Rent scraper (JavaScript driver)
// Works with Stash v0.28+ JS driver. If your build expects CommonJS, scroll to the bottom.

function abs(url, base) {
  if (!url) return url;
  try {
    return new URL(url, base).href;
  } catch {
    return url;
  }
}

export async function scrapeScene(ctx) {
  const $ = ctx.$;               // Cheerio instance
  const base = ctx.requestUrl;   // The page URL we’re scraping

  // title
  const title =
    $("h1").first().text().trim() ||
    $('meta[property="og:title"]').attr("content") ||
    $('meta[name="twitter:title"]').attr("content") ||
    "";

  // description/details
  const details =
    $(".description, .entry-content, .post-content, .content")
      .clone()
      .find("script, style, noscript")
      .remove()
      .end()
      .text()
      .replace(/\s+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim() ||
    $('meta[name="description"]').attr("content") ||
    "";

  // date
  const date =
    $("time[datetime]").attr("datetime") ||
    $('meta[itemprop="datePublished"]').attr("content") ||
    $('meta[property="article:published_time"]').attr("content") ||
    "";

  // studio/uploader (best-effort)
  const studioName =
    $(".uploader a, .uploader, .author a, .author")
      .first()
      .text()
      .trim() || "";

  // tags
  const tags = Array.from(
    new Set(
      $("a.tag, .tags a, .torrent-tags a")
        .map((i, el) => $(el).text().trim())
        .get()
        .filter(Boolean)
    )
  );

  // performers
  const performers = Array.from(
    new Set(
      $("a.performer, .actors a, .cast a")
        .map((i, el) => $(el).text().trim())
        .get()
        .filter(Boolean)
    )
  ).map((name) => ({ name }));

  // images (prefer cover/thumb, then fall back)
  let images =
    $("img.cover, .poster img, .entry-content img, .content img, img")
      .map((i, el) => $(el).attr("src") || $(el).attr("data-src"))
      .get()
      .filter(Boolean);

  // absolutize URLs
  images = images.map((u) => abs(u, base));
  // de-dup + basic filtering for icons/spacers
  images = Array.from(
    new Set(
      images.filter((u) => !/sprite|icon|logo|spacer|\.svg$/i.test(u || ""))
    )
  );

  // canonical URL
  const canonical =
    $('link[rel="canonical"]').attr("href") || base;

  /** Build scene object */
  const scene = {
    title: title || undefined,
    details: details || undefined,
    date: date || undefined,
    urls: [abs(canonical, base)],
    studio: studioName ? { name: studioName } : undefined,
    tags,
    performers,
    images,
  };

  return scene;
}

// ---- If your Stash build expects CommonJS instead of ESM, uncomment below ----
// module.exports = { scrapeScene };
