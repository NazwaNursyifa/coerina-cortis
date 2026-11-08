import { describe, it, expect } from "vitest";
import { productInput, validateImage } from "@/lib/product-schema";
const valid = { name: "Produk uji", category: "Kaos", price: 149000, stock: 3, description: "", full_description: "", benefits: "", image: "photo.jpg", image_path: null, free_shipping: false, published: true };
describe("product management validation", () => {
  it("accepts all five existing categories and rejects unsupported ones", () => {
    for (const category of ["Kaos", "Album", "Photocard & Stiker", "Boneka Rajut", "Gantungan & Aksesoris"]) expect(productInput.safeParse({ ...valid, category }).success).toBe(true);
    expect(productInput.safeParse({ ...valid, category: "Other" }).success).toBe(false);
  });
  it("rejects negative prices", () => expect(productInput.safeParse({ ...valid, price: -1 }).success).toBe(false));
  it("rejects negative stock but preserves unspecified legacy stock", () => {
    expect(productInput.safeParse({ ...valid, stock: -1 }).success).toBe(false);
    expect(productInput.parse({ ...valid, stock: null }).stock).toBeNull();
  });
  it("requires an image", () => expect(productInput.safeParse({ ...valid, image: "" }).success).toBe(false));
  it("allows JPEG, PNG and WebP but rejects SVG", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) expect(() => validateImage({ type, size: 100 })).not.toThrow();
    expect(() => validateImage({ type: "image/svg+xml", size: 100 })).toThrow();
  });
  it("limits image uploads to exactly 5 MB", () => {
    expect(() => validateImage({ type: "image/png", size: 5242880 })).not.toThrow();
    expect(() => validateImage({ type: "image/png", size: 5242881 })).toThrow();
  });
});