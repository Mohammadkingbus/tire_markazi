import type { CatalogRepository } from "./repository";
import type { Paginated, ProductFacets, ProductSummary, SitemapEntry, StoreSettings } from "./types";

/** Read-only Laravel REST adapter. */
export function createHttpRepository(base: string): CatalogRepository {
  const root = base.replace(/\/$/, "");

  async function get<T>(path: string): Promise<T | null> {
    const res = await fetch(`${root}${path}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout?.(8000) ?? null,
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`API ${res.status} on ${path}`);
    return (await res.json()) as T;
  }
  const data = async <T>(path: string) => (await get<{ data: T }>(path))?.data ?? null;

  return {
    async getSettings() {
      const settings = await data<StoreSettings>("/settings");
      if (!settings) throw new Error("API store settings are missing");
      return settings;
    },
    async listProducts(query) {
      const p = new URLSearchParams();
      Object.entries(query).forEach(([k, v]) => v != null && v !== "" && p.set(k, String(v)));
      return (
        (await get<Paginated<ProductSummary>>(`/products?${p}`)) ?? {
          data: [],
          meta: { current_page: 1, per_page: 12, total: 0, last_page: 1 },
        }
      );
    },
    getProduct: (slug) => data(`/products/${encodeURIComponent(slug)}`),
    async getProductRedirectSlug(slug) {
      const path = `/tires/${slug}`;
      const productPath = /^\/tires\/([a-z0-9]+(?:-[a-z0-9]+)*)$/;
      if (slug.length > 190 || !productPath.test(path)) return null;

      const params = new URLSearchParams({ path });
      const redirect = await data<{ to_path: string; status_code: number }>(`/redirects?${params}`);
      if (redirect?.status_code !== 301 || redirect.to_path === path) return null;

      return productPath.exec(redirect.to_path)?.[1] ?? null;
    },
    getRelatedProducts: async (product, limit = 4) => (product.related_products ?? []).slice(0, limit),
    async getFacets() {
      const facets = await data<ProductFacets>("/product-facets");
      if (!facets) throw new Error("API product facets are missing");
      return facets;
    },
    listBrands: async () => (await data("/brands")) ?? [],
    getBrand: (slug) => data(`/brands/${encodeURIComponent(slug)}`),
    listVehicleCategories: async () => (await data("/vehicle-categories")) ?? [],
    getVehicleCategory: (slug) => data(`/vehicle-categories/${encodeURIComponent(slug)}`),
    async listPosts(opts) {
      const p = new URLSearchParams();
      if (opts?.category) p.set("category", opts.category);
      if (opts?.limit) p.set("per_page", String(opts.limit));
      return (await data(`/posts?${p}`)) ?? [];
    },
    getPost: (slug) => data(`/posts/${encodeURIComponent(slug)}`),
    async listSitemapEntries() {
      const entries: SitemapEntry[] = [];
      let lastPage = 1;
      for (let page = 1; page <= lastPage; page++) {
        const result = await get<Paginated<SitemapEntry>>(`/sitemap-data?page=${page}&per_page=48`);
        if (!result) throw new Error("API sitemap data is missing");
        entries.push(...result.data);
        lastPage = result.meta.last_page;
      }
      return entries;
    },
  };
}
