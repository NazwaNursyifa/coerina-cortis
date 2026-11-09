import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Share2, Sparkles, Star } from "lucide-react";
import { catalogOptions } from "@/lib/product-query";
import { CATEGORIES } from "@/lib/products";
import { BottomNav } from "@/components/shop/BottomNav";
import { shareStore } from "@/components/shop/share";
import cortisHeroBg from "@/assets/cortis-hero-bg.jpg.asset.json";

export const Route = createFileRoute("/toko")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  head: () => ({
    meta: [
      { title: "Beranda Toko CoerIna — CORTIS-inspired Merch" },
      { name: "description", content: "Profil toko CoerIna: merch CORTIS-inspired, kategori produk, dan alamat penjual." },
      { property: "og:title", content: "Beranda Toko CoerIna" },
      { property: "og:description", content: "Your CORTIS Era Starts Here. Kenali toko CoerIna." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Toko,
});

function Toko() {
  const { data: PRODUCTS } = useSuspenseQuery(catalogOptions);
  return (
    <div className="min-h-screen pb-20">
      <section className="relative overflow-hidden bg-ink text-paper">
        <img src={cortisHeroBg.url} alt="" className="absolute inset-0 h-full w-full animate-zoom-in object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/20" />
        <div className="relative mx-auto flex max-w-5xl items-end gap-4 px-4 pb-6 pt-28">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-2 border-paper bg-lime font-display text-2xl text-ink">C</div>
          <div className="min-w-0 flex-1">
            <h1 className="flex items-center gap-1 font-display text-2xl">CoerIna<Sparkles className="h-5 w-5 text-lime" /></h1>
            <p className="text-sm opacity-85">Your CORTIS Era Starts Here.</p>
          </div>
          <button onClick={shareStore} className="flex items-center gap-1 rounded-md border-2 border-paper px-3 py-1.5 text-xs font-bold" aria-label="Bagikan toko"><Share2 className="h-4 w-4" />Share</button>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-3 p-3">
        <div className="grid grid-cols-3 divide-x rounded-md border-2 bg-card py-3 text-center text-sm">
          <div><p className="font-display text-lg">{PRODUCTS.length}</p><p className="text-xs text-muted-foreground">Produk</p></div>
          <div><p className="flex items-center justify-center gap-1 font-display text-lg"><Star className="h-4 w-4" fill="currentColor" />4.9</p><p className="text-xs text-muted-foreground">Rating (contoh)</p></div>
          <div><p className="font-display text-lg">{CATEGORIES.length}</p><p className="text-xs text-muted-foreground">Kategori</p></div>
        </div>
        <section className="rounded-md border-2 bg-card p-4">
          <h2 className="mb-1 font-display">TENTANG TOKO</h2>
          <p className="text-sm">Your little corner for CORTIS-inspired merchandise, collectible finds, and everyday fandom essentials. Produk terinspirasi CORTIS, bukan merchandise resmi.</p>
        </section>
        <section className="rounded-md border-2 bg-card p-4">
          <h2 className="mb-2 font-display">KATEGORI</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {CATEGORIES.map((c) => (
              <Link key={c.name} to="/" className="rounded-md border-2 bg-mint px-3 py-2 text-sm font-bold">{c.icon} {c.name}</Link>
            ))}
          </div>
        </section>
        <section className="rounded-md border-2 bg-card p-4">
          <h2 className="mb-1 font-display">ALAMAT PENJUAL</h2>
          <p className="text-sm">Jl. Karang Anyar Gambut Rumah Putih Depan Bengkel Mufakat</p>
        </section>
      </div>
      <BottomNav />
    </div>
  );
}
