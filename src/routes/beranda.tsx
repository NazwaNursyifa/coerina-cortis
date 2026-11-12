import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ShieldCheck, Sparkles, Truck, MessageCircle } from "lucide-react";
import { AppShell } from "@/components/shop/AppShell";
import { catalogOptions } from "@/lib/product-query";
import { CATEGORIES } from "@/lib/products";
import cortisHeroBg from "@/assets/cortis-hero-bg.jpg.asset.json";

export const Route = createFileRoute("/beranda")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  head: () => ({
    meta: [
      { title: "Beranda Toko — CoerIna" },
      { name: "description", content: "Kenalan dengan CoerIna, toko merch CORTIS-inspired. Your CORTIS Era Starts Here." },
      { property: "og:title", content: "Beranda Toko — CoerIna" },
      { property: "og:description", content: "Your CORTIS Era Starts Here — toko merch CORTIS-inspired." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Beranda,
});

function Beranda() {
  const { data: products } = useSuspenseQuery(catalogOptions);
  return (
    <AppShell title="Beranda">
      <section className="relative overflow-hidden border-b-2 bg-ink text-paper">
        <img src={cortisHeroBg.url} alt="" className="absolute inset-0 h-full w-full animate-zoom-in object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
        <div className="relative px-5 pb-8 pt-24">
          <p className="mb-2 inline-block border-2 border-paper px-2 py-0.5 font-display text-[10px]">★ CORTIS-INSPIRED STORE</p>
          <h1 className="font-display text-4xl leading-none">YOUR FAVS.<br /><span className="bg-lime px-1 text-ink">YOUR STYLE.</span><br />YOUR ERA.</h1>
          <p className="mt-3 max-w-sm text-sm text-paper/85">Your little corner for CORTIS-inspired merchandise, collectible finds, and everyday fandom essentials.</p>
          <Link to="/" className="mt-5 inline-block rounded-full border-2 border-lime bg-lime px-5 py-2 font-display text-sm text-ink">BELANJA SEKARANG</Link>
        </div>
      </section>
      <section className="p-4">
        <h2 className="mb-3 font-display">KATEGORI</h2>
        <div className="grid grid-cols-5 gap-2">
          {CATEGORIES.map((c) => (
            <div key={c.name} className="flex flex-col items-center gap-1 rounded-lg border-2 bg-card p-2 text-center">
              <span className="text-2xl">{c.icon}</span>
              <span className="text-[10px] font-bold leading-tight">{c.name}</span>
              <span className="text-[10px] text-muted-foreground">{products.filter((p) => p.category === c.name).length} item</span>
            </div>
          ))}
        </div>
      </section>
      <section className="grid gap-2 px-4 sm:grid-cols-3">
        {[
          { i: Sparkles, t: `${products.length} produk pilihan`, d: "Kaos, album, photocard & lainnya" },
          { i: Truck, t: "Gratis ongkir", d: "Untuk produk bertanda khusus" },
          { i: MessageCircle, t: "Checkout via WhatsApp", d: "Pesanan langsung ke penjual" },
        ].map(({ i: Icon, t, d }) => (
          <div key={t} className="flex items-center gap-3 rounded-lg border-2 bg-mint p-3">
            <Icon className="h-6 w-6 shrink-0" /><div><p className="text-sm font-bold">{t}</p><p className="text-xs">{d}</p></div>
          </div>
        ))}
      </section>
      <p className="flex items-center justify-center gap-1 p-6 text-center text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4" />CORTIS-inspired merchandise · bukan merchandise resmi</p>
    </AppShell>
  );
}
