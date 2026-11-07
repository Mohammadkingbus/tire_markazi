import { createFileRoute } from "@tanstack/react-router";
import { catalog } from "@/lib/catalog/repository";

/** Sitemap: only canonical, indexable URLs. Filter URLs and drafts are excluded. */
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const paths = ["/", "/tires", "/about", "/contact"];
        const [brands, cats, posts] = await Promise.all([
          catalog.listBrands(),
          catalog.listVehicleCategories(),
          catalog.listPosts(),
        ]);
        for (const b of brands) {
          const has = (await catalog.listProducts({ brand: b.slug, per_page: 1 })).meta.total > 0;
          if (b.seo.indexable && has) paths.push(`/brands/${b.slug}`);
        }
        for (const c of cats) {
          const has = (await catalog.listProducts({ vehicle: c.slug, per_page: 1 })).meta.total > 0;
          if (c.seo.indexable && has) paths.push(`/applications/${c.slug}`);
        }
        for (const p of posts) {
          const full = await catalog.getPost(p.slug);
          if (full?.seo.indexable) paths.push(`/blog/${p.slug}`);
        }
        const all = await catalog.listProducts({ per_page: 48 });
        for (const s of all.data) {
          const full = await catalog.getProduct(s.slug);
          if (full?.seo.indexable) paths.push(`/tires/${s.slug}`);
        }
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
          .map((p) => `  <url><loc>${origin}${p}</loc></url>`)
          .join("\n")}\n</urlset>`;
        return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
      },
    },
  },
});
