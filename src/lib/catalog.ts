import type { Category, Product } from "./products";

export type SortKey = "relevant" | "price-asc" | "price-desc" | "newest";

export interface Filters {
  query: string;
  category: Category | "all";
  min: number | null;
  max: number | null;
  freeOnly: boolean;
  sort: SortKey;
}

function relevance(p: Product, q: string) {
  if (!q) return 0;
  const n = p.name.toLowerCase();
  if (n.startsWith(q)) return 3;
  if (n.includes(q)) return 2;
  return 1;
}

export function matches(p: Product, q: string) {
  if (!q) return true;
  const hay = `${p.name} ${p.category} ${p.description}`.toLowerCase();
  return q.split(/\s+/).every((w) => hay.includes(w));
}

export function filterProducts(list: Product[], f: Filters): Product[] {
  const q = f.query.trim().toLowerCase();
  const out = list.filter(
    (p) =>
      matches(p, q) &&
      (f.category === "all" || p.category === f.category) &&
      (f.min == null || p.price >= f.min) &&
      (f.max == null || p.price <= f.max) &&
      (!f.freeOnly || p.freeShipping),
  );
  const sorted = [...out];
  switch (f.sort) {
    case "price-asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price);
    case "newest":
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    default:
      return sorted.sort(
        (a, b) => relevance(b, q) - relevance(a, q) || b.featured - a.featured || b.rating - a.rating,
      );
  }
}

export function buildWhatsAppUrl(phone: string, items: { name: string; price: number; qty: number }[]) {
  const fmt = (n: number) => "Rp" + n.toLocaleString("id-ID");
  const lines = items.map((i, idx) => `${idx + 1}. ${i.name} — ${fmt(i.price)} x ${i.qty} = ${fmt(i.price * i.qty)}`);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const msg = [
    "Halo CoerIna! Saya ingin memesan:",
    "",
    ...lines,
    "",
    `Subtotal: ${fmt(subtotal)}`,
    "Ongkir mohon dikonfirmasi oleh penjual. Terima kasih!",
  ].join("\n");
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

export interface Buyer { name: string; phone: string; address: string; note?: string; email?: string }

export function buildOrderMessage(items: { name: string; price: number; qty: number }[], buyer: Buyer) {
  const fmt = (n: number) => "Rp" + n.toLocaleString("id-ID");
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const qty = items.reduce((s, i) => s + i.qty, 0);
  return [
    "Halo CoerIna! Saya ingin checkout pesanan:",
    "",
    "*RINCIAN PEMBELIAN*",
    ...items.map((i, idx) => `${idx + 1}. ${i.name}\n   ${i.qty} x ${fmt(i.price)} = ${fmt(i.price * i.qty)}`),
    "",
    `Jumlah barang: ${qty}`,
    `*TOTAL CHECKOUT: ${fmt(total)}*`,
    "(belum termasuk ongkir)",
    "",
    "*DATA PEMBELI*",
    `Nama: ${buyer.name}`,
    `No. HP: ${buyer.phone}`,
    ...(buyer.email ? [`Email: ${buyer.email}`] : []),
    `Alamat: ${buyer.address}`,
    ...(buyer.note?.trim() ? [`Catatan: ${buyer.note.trim()}`] : []),
    "",
    "Mohon konfirmasi ongkir & pembayarannya. Terima kasih!",
  ].join("\n");
}

export const waLink = (phone: string, msg: string) => `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
