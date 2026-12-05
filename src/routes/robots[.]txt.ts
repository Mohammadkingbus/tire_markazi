import { createFileRoute } from "@tanstack/react-router";
import { publicSiteOrigin } from "@/lib/seo";

/**
 * Filter URLs are NOT disallowed: they carry noindex,follow, and crawlers
 * must be able to read that tag (SEO_PERFORMANCE.md §4).
 */
export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const origin = publicSiteOrigin(request.url);
        return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`, {
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      },
    },
  },
});
