import kaos1 from "@/assets/ftkaos1.png.asset.json";
import kaos2 from "@/assets/ftkaos2.png.asset.json";
import album from "@/assets/ftalbum.png.asset.json";
import photocard from "@/assets/ftphotocard.png.asset.json";
import rajut from "@/assets/ftrajut.png.asset.json";
import strap from "@/assets/ftstrap.png.asset.json";
import hairpin from "@/assets/hairpin.jpg.asset.json";
import lipbalm from "@/assets/lipbalm.jpg.asset.json";
import collection from "@/assets/collection.jpg.asset.json";
import greengreencd from "@/assets/greengreencd.jpg.asset.json";
import ballplush from "@/assets/ballplush.jpg.asset.json";
import graphictee from "@/assets/graphictee.jpg.asset.json";
import tumbler from "@/assets/tumbler.jpg.asset.json";
import pouch from "@/assets/pouch.jpg.asset.json";

export type Category = "Kaos" | "Album" | "Photocard & Stiker" | "Boneka Rajut" | "Gantungan & Aksesoris";

export const CATEGORIES: { name: Category; icon: string; unit: string }[] = [
  { name: "Kaos", icon: "👕", unit: "per pcs" },
  { name: "Album", icon: "💿", unit: "per pcs" },
  { name: "Photocard & Stiker", icon: "🃏", unit: "per set" },
  { name: "Boneka Rajut", icon: "🧶", unit: "per pcs" },
  { name: "Gantungan & Aksesoris", icon: "🔑", unit: "per pcs" },
];

export type Badge = "BEST SELLER" | "NEW DROP" | "FAN FAVE";

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  image: string;
  rating: number;
  reviewCount: number;
  freeShipping: boolean;
  createdAt: string;
  description: string;
  badge?: Badge | undefined;
  featured: number;
  fullDescription?: string;
  benefits?: string;
  stock?: number | null;
  imagePath?: string | null;
  published?: boolean;
}

type Row = [name: string, price: number, rating: number, reviews: number, free: boolean, date: string, badge?: Badge];

const make = (category: Category, slug: string, rows: Row[], img: (i: number) => string, desc: string): Product[] =>
  rows.map(([name, price, rating, reviewCount, freeShipping, createdAt, badge], i) => ({
    id: `${slug}-${i + 1}`,
    name,
    category,
    price,
    image: img(i),
    rating,
    reviewCount,
    freeShipping,
    createdAt,
    badge,
    featured: badge ? 2 : 0,
    description: `${name} — ${desc}`,
  }));

export const PRODUCTS: Product[] = [
  ...make("Kaos", "kaos", [
    ["CORTIS Street Logo Tee", 149000, 4.9, 212, true, "2026-09-02", "BEST SELLER"],
    ["Lime Grunge Graphic Tee", 175000, 4.8, 98, false, "2026-10-01", "NEW DROP"],
    ["CORTIS Oversized Black Tee", 199000, 4.7, 143, true, "2026-07-14"],
    ["Midnight Era Graphic Shirt", 225000, 4.6, 61, false, "2026-08-20"],
    ["CORTIS Vintage Washed Tee", 250000, 4.8, 77, true, "2026-06-11", "FAN FAVE"],
    ["Core Fandom Statement Tee", 120000, 4.5, 39, false, "2026-05-03"],
  ], (i) => (i % 2 === 0 ? kaos1.url : kaos2.url), "kaos katun combed nyaman dengan desain CORTIS-inspired untuk daily fit kamu."),
  ...make("Album", "album", [
    ["CORTIS Album Collection Vol. 01", 289000, 4.9, 320, true, "2026-04-18", "BEST SELLER"],
    ["CORTIS Special Edition Album", 359000, 4.8, 154, false, "2026-09-25", "NEW DROP"],
    ["CORTIS Photobook Album Set", 425000, 4.9, 188, true, "2026-08-08", "FAN FAVE"],
    ["CORTIS Collector Album Edition", 450000, 4.7, 66, false, "2026-03-29"],
    ["CORTIS Concept Album Package", 315000, 4.6, 82, false, "2026-06-30"],
    ["CORTIS Limited Style Album", 250000, 4.7, 47, true, "2026-07-21"],
  ], () => album.url, "album dengan photobook dan inclusions untuk koleksi kamu."),
  ...make("Photocard & Stiker", "pc", [
    ["CORTIS Photocard Random Set", 35000, 4.8, 410, true, "2026-09-10", "BEST SELLER"],
    ["CORTIS Selfie Card Collection", 45000, 4.7, 133, false, "2026-08-15"],
    ["CORTIS Mini Sticker Pack", 15000, 4.6, 205, false, "2026-05-22"],
    ["CORTIS Grunge Sticker Sheet", 20000, 4.5, 88, false, "2026-10-05", "NEW DROP"],
    ["CORTIS Photocard Holder Set", 75000, 4.8, 64, true, "2026-07-02"],
    ["CORTIS Deco Sticker Bundle", 30000, 4.6, 97, false, "2026-06-19"],
    ["CORTIS Collector Card Pack", 60000, 4.9, 156, true, "2026-04-27", "FAN FAVE"],
    ["CORTIS Fanmade Sticker Kit", 25000, 4.4, 52, false, "2026-03-12"],
  ], () => photocard.url, "set kartu dan stiker untuk deco toploader, journal, dan casing HP."),
  ...make("Boneka Rajut", "rajut", [
    ["CORTIS Mini Crochet Doll", 85000, 4.9, 121, true, "2026-08-28", "FAN FAVE"],
    ["CORTIS Handmade Buddy", 120000, 4.8, 74, false, "2026-06-06"],
    ["CORTIS Tiny Crochet Mascot", 45000, 4.7, 93, false, "2026-10-08", "NEW DROP"],
    ["CORTIS Pocket-Sized Crochet Doll", 65000, 4.6, 58, true, "2026-05-15"],
    ["CORTIS Custom Color Crochet Buddy", 110000, 4.8, 36, false, "2026-07-30"],
  ], () => rajut.url, "boneka rajut handmade yang dibuat satu per satu dengan benang lembut."),
  ...make("Gantungan & Aksesoris", "acc", [
    ["CORTIS Phone Strap", 45000, 4.7, 167, false, "2026-09-18", "BEST SELLER"],
    ["CORTIS Grunge Keychain", 35000, 4.5, 84, false, "2026-04-09"],
    ["CORTIS Acrylic Charm", 40000, 4.6, 112, true, "2026-07-11"],
    ["CORTIS Beaded Phone Charm", 55000, 4.8, 95, false, "2026-10-12", "NEW DROP"],
    ["CORTIS Mini Bag Charm", 90000, 4.7, 43, true, "2026-06-24"],
    ["CORTIS Collector Keyring", 65000, 4.6, 29, false, "2026-05-01"],
  ], () => strap.url, "aksesoris kecil untuk HP, tas, dan kunci kamu."),
  ...make("Kaos", "kaos-new", [
    ["CORTIS Face Print Washed Tee", 189000, 4.8, 24, true, "2026-10-20", "NEW DROP"],
  ], () => graphictee.url, "kaos washed dengan print wajah artistik ala streetwear."),
  ...make("Album", "album-new", [
    ["CORTIS GREENGREEN Blue Lips Lip Balm Ver.", 329000, 4.9, 31, true, "2026-10-20", "NEW DROP"],
    ["CORTIS GREENGREEN CD Album", 279000, 4.8, 27, false, "2026-10-19"],
    ["CORTIS Collector Merch Bundle", 399000, 4.9, 18, true, "2026-10-18", "FAN FAVE"],
  ], (i) => [lipbalm.url, greengreencd.url, collection.url][i]!, "edisi spesial untuk melengkapi koleksi GREENGREEN kamu."),
  ...make("Photocard & Stiker", "pc-new", [
    ["CORTIS Photocard Transparent Pouch Keyring", 55000, 4.8, 22, false, "2026-10-20", "NEW DROP"],
  ], () => pouch.url, "pouch transparan dengan gantungan untuk menyimpan photocard favoritmu."),
  ...make("Boneka Rajut", "rajut-new", [
    ["CORTIS Ball Plush Keyring", 95000, 4.9, 29, true, "2026-10-20", "NEW DROP"],
  ], () => ballplush.url, "boneka bulu lembut dengan ring gantungan, lucu untuk tas."),
  ...make("Gantungan & Aksesoris", "acc-new", [
    ["CORTIS Member Name Hairpin Set", 45000, 4.8, 33, false, "2026-10-20", "NEW DROP"],
    ["CORTIS Member Tumbler + Free Photocard", 85000, 4.7, 26, true, "2026-10-19"],
  ], (i) => [hairpin.url, tumbler.url][i]!, "aksesoris harian bertema member CORTIS."),
];

export const unitOf = (c: Category) => CATEGORIES.find((x) => x.name === c)!.unit;

export const formatRp = (n: number) => "Rp" + n.toLocaleString("id-ID");
