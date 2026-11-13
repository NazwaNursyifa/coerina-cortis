import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Tables } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { productInput } from "./product-schema";
import type { Product, Category, Badge } from "./products";

async function mapProducts(client: SupabaseClient<Database>, rows: Tables<"products">[]): Promise<Product[]> {
  return Promise.all(rows.map(async (p) => {
    let image = p.image;
    if (p.image_path) {
      const { data, error } = await client.storage.from("product-images").createSignedUrl(p.image_path, 3600);
      if (error) throw new Error("Gambar produk tidak dapat dimuat.");
      image = data.signedUrl;
    }
    return { id: p.id, name: p.name, category: p.category as Category, price: p.price, image,
      rating: p.rating, reviewCount: p.review_count, freeShipping: p.free_shipping, createdAt: p.created_at,
      description: p.description, badge: (p.badge ?? undefined) as Badge | undefined, featured: p.featured,
      fullDescription: p.full_description, benefits: p.benefits, stock: p.stock, imagePath: p.image_path, published: p.published };
  }));
}

export const getCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new Error("Katalog belum dapat terhubung.");
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  const rows: Tables<"products">[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await client.from("products").select("*").eq("published", true).order("id").range(offset, offset + 499);
    if (error) throw new Error("Katalog tidak dapat dimuat. Silakan coba lagi.");
    rows.push(...data);
    if (data.length < 500) break;
  }
  // Storage reads are admin-only; sign links server-side, and only for published rows fetched above.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return mapProducts(supabaseAdmin, rows);
});

export const getAdminData = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: admin, error } = await context.supabase.rpc("is_store_admin");
  if (error) throw new Error("Hak akses tidak dapat diperiksa.");
  if (!admin) return { allowed: false, products: [] as Product[], profile: null };
  const rows: Tables<"products">[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error: loadError } = await context.supabase.from("products").select("*").order("created_at", { ascending: false }).order("id").range(offset, offset + 499);
    if (loadError) throw new Error("Daftar produk tidak dapat dimuat.");
    rows.push(...data);
    if (data.length < 500) break;
  }
  const { data: profile } = await context.supabase.from("profiles").select("display_name,avatar_url").eq("id", context.userId).maybeSingle();
  return { allowed: true, products: await mapProducts(context.supabase, rows), profile };
});

export const saveProduct = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => productInput.parse(input)).handler(async ({ data, context }) => {
    const { data: admin } = await context.supabase.rpc("is_store_admin");
    if (!admin) throw new Error("Akses ditolak.");
    const { id, ...values } = data;
    const result = id
      ? await context.supabase.from("products").update(values).eq("id", id).select("id").single()
      : await context.supabase.from("products").insert(values).select("id").single();
    if (result.error) throw new Error("Produk gagal disimpan.");
    return result.data;
  });

export const deleteProduct = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => input).handler(async ({ data, context }) => {
    const { data: admin } = await context.supabase.rpc("is_store_admin");
    if (!admin) throw new Error("Akses ditolak.");
    const { data: product, error } = await context.supabase.from("products").delete().eq("id", data.id).select("image_path").single();
    if (error) throw new Error("Produk gagal dihapus.");
    let imageRemoved = true;
    if (product.image_path) {
      const { error: imageError } = await context.supabase.storage.from("product-images").remove([product.image_path]);
      imageRemoved = !imageError;
    }
    return { imageRemoved };
  });