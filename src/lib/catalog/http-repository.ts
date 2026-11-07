import type { CatalogRepository } from "./repository";
import type { Paginated, ProductSummary } from "./types";
import { mockRepository } from "./mock-repository";

/**
 * Laravel REST adapter (API.md v1.1). Read-only, public endpoints.
 * Not active until VITE_API_BASE_URL is set. Endpoints not yet in the
 * contract (related products, facets) fall back to the mock implementation.
 */
export function createHttpRepository(base: string): CatalogRepository {
  const root = base.replace(/\/$/, "");

  async function get<T>(path: string): Promise<T | null> {
    const res = await fetch(`${root}${path}`, { headers: { Accept: "application/json" } });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`API ${res.status} on ${path}`);
    return (await res.json()) as T;
  }
  const data = async <T>(path: string) => (await get<{ data: T }>(path))?.data ?? null;

  return {
    getSettings: async () => (await data("/settings")) ?? mockRepository.getSettings(),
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
    getRelatedProducts: mockRepository.getRelatedProducts,
    getFacets: mockRepository.getFacets,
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
  };
}
