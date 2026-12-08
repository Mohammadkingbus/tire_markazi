import { expect, it } from "vitest";
import { mockRepository } from "@/lib/catalog/mock-repository";
import type { Product } from "@/lib/catalog/types";
import { Route } from "@/routes/tires.$slug";

const head = Route.options.head!;
type HeadContext = Parameters<typeof head>[0];

async function productSchema(overrides: Partial<Product> = {}) {
  const sample = await mockRepository.getProduct("maxam-10-16-5-hammer-10pr");
  if (!sample) throw new Error("Missing sample tire");

  const product = { ...sample, ...overrides };
  const context: Pick<HeadContext, "params" | "loaderData"> = {
    params: { slug: product.slug },
    loaderData: { product, related: [], settings: await mockRepository.getSettings(), sizeGuideSlug: null },
  };
  const result = await head(context as HeadContext);

  return (result?.scripts ?? []).map((script) => {
    if (typeof script?.children !== "string") throw new Error("Expected a JSON-LD script");
    return JSON.parse(script.children);
  });
}

it("keeps breadcrumbs and omits Product markup for an inquiry-only tire", async () => {
  const scripts = await productSchema();
  expect(scripts.map((item) => item["@type"])).toEqual(["BreadcrumbList"]);
});

it.each([
  ["in_stock", "https://schema.org/InStock"],
  ["out_of_stock", "https://schema.org/OutOfStock"],
  ["inquiry", undefined],
] as const)("includes the IRR offer with accurate availability for %s", async (availability, expected) => {
  const scripts = await productSchema({
    availability,
    price: { amount_irr: 150_000_000, display_amount: 15_000_000, display_unit: "toman", formatted: "۱۵٬۰۰۰٬۰۰۰ تومان" },
  });
  const offer = scripts.find((item) => item["@type"] === "Product")?.offers;
  expect(offer).toMatchObject({ "@type": "Offer", price: 150_000_000, priceCurrency: "IRR" });
  expect(offer.availability).toBe(expected);
});
