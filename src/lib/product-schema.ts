import { z } from "zod";
export const IMAGE_LIMIT = 5 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const productInput = z.object({
  id: z.string().optional(), name: z.string().trim().min(1).max(200),
  category: z.enum(["Kaos", "Album", "Photocard & Stiker", "Boneka Rajut", "Gantungan & Aksesoris"]),
  price: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  stock: z.number().int().nonnegative().nullable(),
  description: z.string().max(1000), full_description: z.string().max(10000), benefits: z.string().max(5000),
  image: z.string().min(1), image_path: z.string().nullable(),
  free_shipping: z.boolean(), published: z.boolean(),
});
export type ProductInput = z.infer<typeof productInput>;
export function validateImage(file: { type: string; size: number }) {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error("Gunakan gambar JPEG, PNG, atau WebP.");
  if (file.size <= 0 || file.size > IMAGE_LIMIT) throw new Error("Ukuran gambar maksimal 5 MB.");
}