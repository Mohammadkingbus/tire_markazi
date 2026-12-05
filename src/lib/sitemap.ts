import type { SitemapEntry } from "@/lib/catalog/types";

const staticPaths = ["/", "/tires", "/about", "/contact"];
const detailPath = /^\/(?:tires|applications|brands|blog)\/[a-z0-9]+(?:-[a-z0-9]+)*$/;

const escapeXml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function sitemapXml(origin: string, entries: SitemapEntry[]) {
  const paths = new Map<string, string | null>(staticPaths.map((path) => [path, null]));

  for (const { path, lastmod } of entries) {
    if (!detailPath.test(path)) continue;
    if (path.startsWith("/blog/")) paths.set("/blog", null);
    paths.set(path, lastmod);
  }

  const urls = Array.from(paths, ([path, lastmod]) => {
    const loc = escapeXml(new URL(path, origin).href);
    const updated = lastmod ? `<lastmod>${escapeXml(lastmod)}</lastmod>` : "";
    return `  <url><loc>${loc}</loc>${updated}</url>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}
