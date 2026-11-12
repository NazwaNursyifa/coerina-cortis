import { describe, expect, it } from "vitest";
import { PRODUCTS } from "@/lib/products";
import { buildWhatsAppUrl, filterProducts, type Filters } from "@/lib/catalog";

const base: Filters = { query: "", category: "all", min: null, max: null, freeOnly: false, sort: "relevant" };

describe("catalog", () => {
  it("has 39 products with correct category counts", () => {
    expect(PRODUCTS).toHaveLength(39);
    const count = (c: string) => PRODUCTS.filter((p) => p.category === c).length;
    expect([count("Kaos"), count("Album"), count("Photocard & Stiker"), count("Boneka Rajut"), count("Gantungan & Aksesoris")]).toEqual([7, 9, 9, 6, 8]);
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
    expect(filterProducts(PRODUCTS, { ...base, query: "CORTIS" })).toHaveLength(39);
  });
  it("filters by price range and free shipping", () => {
    const res = filterProducts(PRODUCTS, { ...base, min: 50000, max: 100000, freeOnly: true });
    expect(res.length).toBeGreaterThan(0);
    expect(res.every((p) => p.price >= 50000 && p.price <= 100000 && p.freeShipping)).toBe(true);
    expect(filterProducts(PRODUCTS, { ...base, freeOnly: true }).length).toBeLessThan(39);
  });
  it("sorts by price ascending", () => {
    const res = filterProducts(PRODUCTS, { ...base, sort: "price-asc" });
    expect(res[0]!.price).toBe(15000);
    expect(res[38]!.price).toBe(450000);
  });
  it("whatsapp url uses checkout number", () => {
    expect(buildWhatsAppUrl("6281917351293", [{ name: "A", price: 1000, qty: 2 }])).toMatch(/^https:\/\/wa\.me\/6281917351293\?text=/);
  });
});

import { buildOrderMessage } from "@/lib/catalog";
describe("order message", () => {
  it("includes items, total and buyer details", () => {
    const m = buildOrderMessage([{ name: "A", price: 1000, qty: 2 }, { name: "B", price: 500, qty: 1 }], { name: "Nia", phone: "0812", address: "Jl. X" });
    expect(m).toContain("2 x Rp1.000 = Rp2.000");
    expect(m).toContain("TOTAL CHECKOUT: Rp2.500");
    expect(m).toContain("Nama: Nia");
    expect(m).toContain("Alamat: Jl. X");
  });
});
