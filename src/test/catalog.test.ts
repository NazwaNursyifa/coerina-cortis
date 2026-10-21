import { describe, expect, it } from "vitest";
import { PRODUCTS } from "@/lib/products";
import { buildWhatsAppUrl, filterProducts, type Filters } from "@/lib/catalog";

const base: Filters = { query: "", category: "all", min: null, max: null, freeOnly: false, sort: "relevant" };

describe("catalog", () => {
  it("has 31 products with correct category counts", () => {
    expect(PRODUCTS).toHaveLength(31);
    const count = (c: string) => PRODUCTS.filter((p) => p.category === c).length;
    expect([count("Kaos"), count("Album"), count("Photocard & Stiker"), count("Boneka Rajut"), count("Gantungan & Aksesoris")]).toEqual([6, 6, 8, 5, 6]);
  });
  it("keeps prices in category ranges", () => {
    const r: Record<string, [number, number]> = {
      Kaos: [120000, 250000], Album: [250000, 450000], "Photocard & Stiker": [15000, 75000],
      "Boneka Rajut": [45000, 120000], "Gantungan & Aksesoris": [35000, 90000],
    };
    for (const p of PRODUCTS) {
      expect(p.price).toBeGreaterThanOrEqual(r[p.category]![0]);
      expect(p.price).toBeLessThanOrEqual(r[p.category]![1]);
    }
  });
  it("search 'cortis' is case-insensitive and finds all", () => {
    expect(filterProducts(PRODUCTS, { ...base, query: "CORTIS" })).toHaveLength(31);
  });
  it("filters by price range and free shipping", () => {
    const res = filterProducts(PRODUCTS, { ...base, min: 50000, max: 100000, freeOnly: true });
    expect(res.length).toBeGreaterThan(0);
    expect(res.every((p) => p.price >= 50000 && p.price <= 100000 && p.freeShipping)).toBe(true);
    expect(filterProducts(PRODUCTS, { ...base, freeOnly: true }).length).toBeLessThan(31);
  });
  it("sorts by price ascending", () => {
    const res = filterProducts(PRODUCTS, { ...base, sort: "price-asc" });
    expect(res[0]!.price).toBe(15000);
    expect(res[30]!.price).toBe(450000);
  });
  it("whatsapp url uses checkout number", () => {
    expect(buildWhatsAppUrl("6281917351293", [{ name: "A", price: 1000, qty: 2 }])).toMatch(/^https:\/\/wa\.me\/6281917351293\?text=/);
  });
});
