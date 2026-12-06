import type {
  Brand,
  Paginated,
  Post,
  PostSummary,
  Product,
  ProductFacets,
  ProductQuery,
  ProductSummary,
  SitemapEntry,
  StoreSettings,
  VehicleCategory,
} from "./types";
import { mockRepository } from "./mock-repository";
import { createHttpRepository } from "./http-repository";

/**
 * Single data-access boundary for the whole UI. Routes only talk to `catalog`.
 * Swap mock → Laravel by setting VITE_API_BASE_URL (e.g. https://api.example.com/api/v1).
 * Getters return `null` for missing/unpublished items so routes can throw notFound().
 */
export interface CatalogRepository {
  getSettings(): Promise<StoreSettings>;
  listProducts(query: ProductQuery): Promise<Paginated<ProductSummary>>;
  getProduct(slug: string): Promise<Product | null>;
  getProductRedirectSlug(slug: string): Promise<string | null>;
  getRelatedProducts(product: Product, limit?: number): Promise<ProductSummary[]>;
  getFacets(): Promise<ProductFacets>;
  listBrands(): Promise<Brand[]>;
  getBrand(slug: string): Promise<Brand | null>;
  listVehicleCategories(): Promise<VehicleCategory[]>;
  getVehicleCategory(slug: string): Promise<VehicleCategory | null>;
  listPosts(opts?: { category?: string; limit?: number }): Promise<PostSummary[]>;
  getPost(slug: string): Promise<Post | null>;
  listSitemapEntries(): Promise<SitemapEntry[]>;
}

const publicApiBase = import.meta.env["VITE_API_BASE_URL"] as string | undefined;
const internalApiBase = import.meta.env.SSR && typeof process !== "undefined"
  ? process.env["TIRE_INTERNAL_API_BASE_URL"]
  : undefined;
const apiBase = internalApiBase || publicApiBase;

export const catalog: CatalogRepository = apiBase ? createHttpRepository(apiBase) : mockRepository;

export async function getBobcatSizeGuideSlug() {
  const post = await catalog.getPost("how-to-read-bobcat-tire-size").catch(() => null);
  return post && !post.is_placeholder ? post.slug : null;
}
