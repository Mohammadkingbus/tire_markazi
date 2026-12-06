/**
 * Domain types mirroring the Laravel REST contract (API.md, /api/v1).
 * Field names intentionally stay snake_case so a real API response can be
 * consumed without a mapping layer.
 */

export type Availability = "in_stock" | "out_of_stock" | "inquiry";

export const UNCONFIRMED_BRAND_SLUG = "brand-unconfirmed";
export type TireSizeType = "industrial_numeric" | "metric_radial" | "other";

export interface BrandRef {
  name: string;
  slug: string;
}

export interface TireSize {
  raw: string;
  normalized: string;
  type: TireSizeType;
  section_width: number | null;
  section_unit: "inch" | "mm" | null;
  aspect_ratio: number | null;
  rim_diameter_inch: number | null;
}

export interface Price {
  amount_irr: number;
  display_amount: number;
  display_unit: "toman" | "rial";
  formatted: string;
}

export interface ImageAsset {
  src: string;
  width: number;
  height: number;
  alt: string;
  variants?: { src: string; width: number; height: number; format: string }[];
  /** Crop anchor as percentages (0–100); maps to CSS object-position. */
  focal_point?: { x: number; y: number } | null;
}

export interface VehicleCategoryRef {
  name: string;
  slug: string;
}

export interface ProductSummary {
  id: number;
  name: string;
  slug: string;
  brand: BrandRef;
  model_code: string | null;
  size: TireSize;
  price: Price | null;
  availability: Availability;
  production_year: number | null;
  main_image: ImageAsset | null;
  /** Prototype flag: item comes from an advertisement and awaits owner review. */
  review_required?: boolean;
}

export interface Product extends ProductSummary {
  sku?: string | null;
  tread_pattern: string | null;
  production_date: string | null;
  ply_rating: number | null;
  tire_material: "steel" | "textile" | null;
  tube_type: "tubeless" | "tube_type" | null;
  tread_class: string | null;
  country_of_origin: string | null;
  short_description: string | null;
  description_html: string | null;
  technical_specs: Record<string, string>;
  vehicle_categories: VehicleCategoryRef[];
  images: ImageAsset[];
  related_products?: ProductSummary[];
  seo: SeoMeta;
}

export interface SeoMeta {
  title: string | null;
  description: string | null;
  og_image: string | null;
  indexable: boolean;
}

export interface Brand {
  name: string;
  slug: string;
  description: string;
  /** Tread patterns seen in source catalog photos; not mapped to sizes. */
  known_patterns?: string[];
  seo: SeoMeta;
}

export interface VehicleCategory {
  name: string;
  slug: string;
  short_name: string;
  description: string;
  hero_image: ImageAsset;
  seo: SeoMeta;
}

export interface PostSummary {
  title: string;
  slug: string;
  excerpt: string;
  cover_image: ImageAsset;
  published_at: string;
  category: { name: string; slug: string };
  is_placeholder: boolean;
}

export interface Post extends PostSummary {
  body_html: string;
  updated_at: string;
  related_product_slugs: string[];
  seo: SeoMeta;
}

export interface ContactPhone {
  name?: string;
  label: string;
  e164: string;
}

export interface StoreSettings {
  store_name: string;
  store_name_en: string;
  address_fa: string;
  landline: ContactPhone;
  mobile_contacts: ContactPhone[];
  fax?: ContactPhone | null;
  whatsapp_enabled: boolean;
  opening_hours: string | null;
  map_url: string | null;
  /** Contact data from the business card still awaits owner confirmation. */
  pending_verification: boolean;
}

export interface Paginated<T> {
  data: T[];
  meta: { current_page: number; per_page: number; total: number; last_page: number };
}

export interface SitemapEntry {
  path: string;
  lastmod: string;
}

export interface ProductQuery {
  q?: string | undefined;
  brand?: string | undefined;
  size?: string | undefined;
  vehicle?: string | undefined;
  page?: number | undefined;
  per_page?: number | undefined;
}

export interface ProductFacets {
  brands: BrandRef[];
  sizes: string[];
  vehicles: VehicleCategoryRef[];
}
