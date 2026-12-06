import { afterEach, describe, expect, it, vi } from "vitest";
import { createHttpRepository } from "@/lib/catalog/http-repository";
import type { Product } from "@/lib/catalog/types";
import { sitemapXml } from "@/lib/sitemap";

const base = "http://127.0.0.1:3000/api/v1";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Laravel catalog repository", () => {
  it("includes indexable entries from later API pages in the canonical HTTPS sitemap", async () => {
    const lastmod = "2026-12-05T10:00:00Z";
    const fetch = vi.fn()
      .mockResolvedValueOnce(Response.json({
        data: [{ path: "/tires/test-tire", lastmod }],
        meta: { last_page: 2 },
      }))
      .mockResolvedValueOnce(Response.json({
        data: [{ path: "/blog/test-guide", lastmod }],
        meta: { last_page: 2 },
      }));
    vi.stubGlobal("fetch", fetch);

    const entries = await createHttpRepository(base).listSitemapEntries();
    const xml = sitemapXml("https://markazitire.ir", entries);

    expect(fetch).toHaveBeenNthCalledWith(1, `${base}/sitemap-data?page=1&per_page=48`, expect.anything());
    expect(fetch).toHaveBeenNthCalledWith(2, `${base}/sitemap-data?page=2&per_page=48`, expect.anything());
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(xml).toContain(`<loc>https://markazitire.ir/tires/test-tire</loc><lastmod>${lastmod}</lastmod>`);
    expect(xml).toContain("<loc>https://markazitire.ir/blog</loc>");
    expect(xml).toContain("<loc>https://markazitire.ir/blog/test-guide</loc>");
    expect(xml).not.toContain(base);
  });

  it("reads filter options from the backend", async () => {
    const facets = { brands: [], sizes: ["10-16.5"], vehicles: [] };
    const fetch = vi.fn().mockResolvedValue(Response.json({ data: facets }));
    vi.stubGlobal("fetch", fetch);

    await expect(createHttpRepository(base).getFacets()).resolves.toEqual(facets);
    expect(fetch).toHaveBeenCalledWith(`${base}/product-facets`, expect.anything());
  });

  it("uses the product detail's related cards without another request", async () => {
    const related = [{ id: 1 }, { id: 2 }];
    const fetch = vi.fn().mockResolvedValue(Response.json({ data: { related_products: related } }));
    vi.stubGlobal("fetch", fetch);
    const repository = createHttpRepository(base);

    const product = (await repository.getProduct("test-tire")) as Product;
    await expect(repository.getRelatedProducts(product, 1)).resolves.toEqual(related.slice(0, 1));
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("resolves only permanent redirects to a different product path", async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(Response.json({ data: { to_path: "/tires/current-tire", status_code: 301 } }))
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(Response.json({ data: { to_path: "/tires/old-tire", status_code: 301 } }))
      .mockResolvedValueOnce(Response.json({ data: { to_path: "//example.com/tires/test", status_code: 301 } }));
    vi.stubGlobal("fetch", fetch);
    const repository = createHttpRepository(base);

    await expect(repository.getProductRedirectSlug("old-tire")).resolves.toBe("current-tire");
    await expect(repository.getProductRedirectSlug("missing-tire")).resolves.toBeNull();
    await expect(repository.getProductRedirectSlug("old-tire")).resolves.toBeNull();
    await expect(repository.getProductRedirectSlug("old-tire")).resolves.toBeNull();
    await expect(repository.getProductRedirectSlug("old-tire\n")).resolves.toBeNull();
    expect(fetch).toHaveBeenNthCalledWith(1, `${base}/redirects?path=%2Ftires%2Fold-tire`, expect.anything());
    expect(fetch).toHaveBeenCalledTimes(4);
  });

  it("reports unavailable settings instead of substituting mock contact data", async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(new Response(null, { status: 404 }));
    vi.stubGlobal("fetch", fetch);

    await expect(createHttpRepository(base).getSettings()).rejects.toThrow("API 503");
    await expect(createHttpRepository(base).getSettings()).rejects.toThrow("API store settings are missing");
  });
});
