import { afterEach, describe, expect, it, vi } from "vitest";
import { createHttpRepository } from "@/lib/catalog/http-repository";
import type { Product } from "@/lib/catalog/types";

const base = "http://127.0.0.1:3000/api/v1";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Laravel catalog repository", () => {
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

  it("reports unavailable settings instead of substituting mock contact data", async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(new Response(null, { status: 404 }));
    vi.stubGlobal("fetch", fetch);

    await expect(createHttpRepository(base).getSettings()).rejects.toThrow("API 503");
    await expect(createHttpRepository(base).getSettings()).rejects.toThrow("API store settings are missing");
  });
});
