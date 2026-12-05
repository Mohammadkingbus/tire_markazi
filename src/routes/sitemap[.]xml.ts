import { createFileRoute } from "@tanstack/react-router";
import { catalog } from "@/lib/catalog/repository";
import { publicSiteOrigin } from "@/lib/seo";
import { sitemapXml } from "@/lib/sitemap";

/** Sitemap: only canonical, indexable URLs. Filter URLs and drafts are excluded. */
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const entries = await catalog.listSitemapEntries();
        const xml = sitemapXml(publicSiteOrigin(request.url), entries);
        return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
      },
    },
  },
});
