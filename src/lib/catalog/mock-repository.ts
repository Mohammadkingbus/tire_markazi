import type { CatalogRepository } from "./repository";
import type { Product, ProductSummary } from "./types";
import raw from "./mock/sample_products.json";
import { brands, posts, settings, vehicleCategories } from "./mock/content";
import { normalizeDigits } from "@/lib/format";

/**
 * Development mock that mimics the Laravel API.
 * NOTE: sample products are DRAFTS extracted from an advertisement
 * (review_required). They are shown for prototype review only and are
 * never indexable.
 */
const products = (raw as unknown as { data: Product[] }).data;

const toSummary = (p: Product): ProductSummary => ({
  id: p.id,
  name: p.name,
  slug: p.slug,
  brand: p.brand,
  model_code: p.model_code,
  size: p.size,
  price: p.price,
  availability: p.availability,
  production_year: p.production_year,
  main_image: p.main_image,
  review_required: (p as Product & { review_required?: boolean }).review_required ?? false,
});

const norm = (s: string) => normalizeDigits(s).toLowerCase().replace(/[\s/\-–—_.]+/g, "");

export const mockRepository: CatalogRepository = {
  getSettings: async () => settings,

  async listProducts({ q, brand, size, vehicle, page = 1, per_page = 12 }) {
    let list = products;
    if (brand) list = list.filter((p) => p.brand.slug === brand);
    if (size) list = list.filter((p) => p.size.normalized === size);
    if (vehicle) list = list.filter((p) => p.vehicle_categories.some((v) => v.slug === vehicle));
    if (q?.trim()) {
      const needle = norm(q.slice(0, 100));
      list = list.filter((p) =>
        [p.name, p.brand.name, p.model_code ?? "", p.size.normalized, p.size.raw, p.tread_pattern ?? ""]
          .some((f) => norm(f).includes(needle)) ||
        (needle.includes("ماکسام") && p.brand.slug === "maxam"),
      );
    }
    const total = list.length;
    const last_page = Math.max(1, Math.ceil(total / per_page));
    const current = Math.min(Math.max(1, page), last_page);
    return {
      data: list.slice((current - 1) * per_page, current * per_page).map(toSummary),
      meta: { current_page: current, per_page, total, last_page },
    };
  },

  getProduct: async (slug) => products.find((p) => p.slug === slug) ?? null,
  getProductRedirectSlug: async () => null,

  async getRelatedProducts(product, limit = 4) {
    const others = products.filter((p) => p.id !== product.id);
    const score = (p: Product) =>
      (p.size.rim_diameter_inch === product.size.rim_diameter_inch ? 2 : 0) +
      (p.brand.slug === product.brand.slug ? 1 : 0);
    return [...others].sort((a, b) => score(b) - score(a)).slice(0, limit).map(toSummary);
  },

  async getFacets() {
    const sizes = [...new Set(products.map((p) => p.size.normalized))].sort(
      (a, b) => parseFloat(a.split("-")[1] ?? "0") - parseFloat(b.split("-")[1] ?? "0") || parseFloat(a) - parseFloat(b),
    );
    return {
      brands: brands.map(({ name, slug }) => ({ name, slug })),
      sizes,
      vehicles: vehicleCategories.map(({ short_name, slug }) => ({ name: short_name, slug })),
    };
  },

  listBrands: async () => brands,
  getBrand: async (slug) => brands.find((b) => b.slug === slug) ?? null,
  listVehicleCategories: async () => vehicleCategories,
  getVehicleCategory: async (slug) => vehicleCategories.find((c) => c.slug === slug) ?? null,

  async listPosts(opts) {
    const list = posts
      .filter((p) => !opts?.category || p.category.slug === opts.category)
      .map(({ body_html: _b, updated_at: _u, related_product_slugs: _r, seo: _s, ...summary }) => summary);
    return opts?.limit ? list.slice(0, opts.limit) : list;
  },
  getPost: async (slug) => posts.find((p) => p.slug === slug) ?? null,
  listSitemapEntries: async () => [],
};

export const mockProductSlugs = () => products.map((p) => p.slug);
