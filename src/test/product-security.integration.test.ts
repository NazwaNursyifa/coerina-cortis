import { it, expect, describe } from "vitest";
import { PRODUCTS } from "@/lib/products";
const url = "https://dxjydvlchdcehvfkrmde.supabase.co";
const headers = { apikey: "sb_publishable_e8EYBEHJDdel6fgku6QWiA_3drC3955", "Content-Type": "application/json" };
describe("live anonymous Supabase access", () => {
  it("preserves every existing product and allows public catalog reads", async () => {
    const response = await fetch(`${url}/rest/v1/products?select=*`, { headers });
    expect(response.status).toBe(200);
    const rows = await response.json();
    for (const p of PRODUCTS) {
      const row = rows.find((r: { id: string }) => r.id === p.id);
      expect(row).toBeDefined();
      expect(row.name).toBe(p.name); expect(row.price).toBe(p.price); expect(row.category).toBe(p.category); expect(row.image).toBe(p.image);
    }
  }, 20000);
  it("denies product creation without login", async () => {
    const response = await fetch(`${url}/rest/v1/products`, { method: "POST", headers, body: JSON.stringify({ id: "anonymous-security-probe", name: "Probe", category: "Kaos", price: 1, image: "probe.jpg" }) });
    expect(response.status).toBe(401);
  }, 20000);
  it("denies product edits without login", async () => {
    const response = await fetch(`${url}/rest/v1/products?id=eq.anonymous-security-probe`, { method: "PATCH", headers, body: JSON.stringify({ price: 1 }) });
    expect(response.status).toBe(401);
  }, 20000);
  it("denies product deletion without login", async () => {
    const response = await fetch(`${url}/rest/v1/products?id=eq.anonymous-security-probe`, { method: "DELETE", headers });
    expect(response.status).toBe(401);
  }, 20000);
  it("denies image uploads without login", async () => {
    const response = await fetch(`${url}/storage/v1/object/product-images/anonymous-security-probe.png`, { method: "POST", headers: { ...headers, "Content-Type": "image/png" }, body: new Uint8Array([137,80,78,71]) });
    expect(response.ok).toBe(false);
    const data = await response.json(); expect(String(data.statusCode)).toMatch(/403|401/);
  }, 20000);
  it("does not expose profiles or role grants anonymously", async () => {
    for (const table of ["profiles", "user_roles"]) {
      const response = await fetch(`${url}/rest/v1/${table}?select=*`, { headers });
      expect(response.status).toBe(401);
    }
  }, 20000);
});