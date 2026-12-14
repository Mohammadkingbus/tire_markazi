import type { StoreSettings } from "@/lib/catalog/types";

/** Optional absolute origin for canonical URLs (set VITE_SITE_URL in production). */
export const SITE_URL = ((import.meta.env["VITE_SITE_URL"] as string | undefined) ?? "").replace(/\/$/, "");
export const SITE_NAME = "تایر مرکزی";
export const abs = (path: string) => `${SITE_URL}${path}`;
export const publicSiteOrigin = (requestUrl: string) => SITE_URL || new URL(requestUrl).origin;

interface PageMeta {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article" | "product";
  noindex?: boolean;
  /** Override canonical (e.g. filtered listings canonicalise to the base path). */
  canonical?: string;
  image?: string | undefined;
}

export function pageHead({ title, description, path, type = "website", noindex, canonical, image }: PageMeta) {
  const full = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  const socialImage = image && /^https?:\/\//.test(image) ? image : abs("/images/hero-1600.webp");
  const meta: Array<Record<string, string>> = [
    { title: full },
    { name: "description", content: description },
    { property: "og:title", content: full },
    { property: "og:description", content: description },
    { property: "og:type", content: type === "product" ? "product" : type },
    { property: "og:url", content: abs(canonical ?? path) },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: "fa_IR" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: full },
    { name: "twitter:description", content: description },
  ];
  if (/^https?:\/\//.test(socialImage)) {
    meta.push({ property: "og:image", content: socialImage }, { name: "twitter:image", content: socialImage });
  }
  if (noindex) meta.push({ name: "robots", content: "noindex,follow" });
  return { meta, links: [{ rel: "canonical", href: abs(canonical ?? path) }] };
}

export const jsonLd = (data: object) => ({ type: "application/ld+json", children: JSON.stringify(data) });

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return jsonLd({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  });
}

/** LocalBusiness with verified card facts only — no hours, geo, ratings. */
export function localBusinessLd(s: StoreSettings) {
  return jsonLd({
    "@context": "https://schema.org",
    "@type": "TireShop",
    name: s.store_name,
    alternateName: s.store_name_en,
    url: abs("/"),
    telephone: [s.landline.e164, ...s.mobile_contacts.map((m) => m.e164)],
    address: {
      "@type": "PostalAddress",
      streetAddress: s.address_fa,
      addressLocality: "تهران",
      addressCountry: "IR",
    },
  });
}
