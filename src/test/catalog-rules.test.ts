import { describe, expect, it } from "vitest";
import { mockRepository } from "@/lib/catalog/mock-repository";

describe("catalog rules", () => {
  it("sample products carry no fabricated price or production year", async () => {
    const { data } = await mockRepository.listProducts({ per_page: 48 });
    expect(data.length).toBe(6);
    for (const p of data) {
      expect(p.price).toBeNull();
      expect(p.production_year).toBeNull();
    }
  });

  it("draft sample products are never indexable", async () => {
    const p = await mockRepository.getProduct("maxam-10-16-5-hammer-10pr");
    expect(p?.seo.indexable).toBe(false);
  });

  it("filters by normalized industrial size", async () => {
    const r = await mockRepository.listProducts({ size: "23.5-25" });
    expect(r.meta.total).toBe(2);
  });
});
