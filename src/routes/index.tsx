import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { catalogOptions } from "@/lib/product-query";
import { AccountControl } from "@/components/shop/AccountControl";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Heart, Menu, MessageCircle, Minus, Plus, Search, Share2, ShoppingBag, SlidersHorizontal, Sparkles, Star, Trash2, Truck, X,
} from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { CATEGORIES, formatRp, unitOf, type Category, type Product } from "@/lib/products";
import { buildWhatsAppUrl, filterProducts, type SortKey } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { ProductCard } from "@/components/shop/ProductCard";
import { shareProduct, shareStore } from "@/components/shop/share";
import cortisHeroBg from "@/assets/cortis-hero-bg.jpg.asset.json";

const CHECKOUT_WA = "6281917351293";
const CONTACT_WA = "6281234567899";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  validateSearch: (s: Record<string, unknown>): { product?: string } =>
    typeof s["product"] === "string" ? { product: s["product"] } : {},
  head: () => ({
    meta: [
      { title: "CoerIna — CORTIS-inspired Merch Store" },
      { name: "description", content: "Your CORTIS Era Starts Here. Kaos, album, photocard, boneka rajut & aksesoris CORTIS-inspired di CoerIna." },
      { property: "og:title", content: "CoerIna — CORTIS-inspired Merch Store" },
      { property: "og:description", content: "Your CORTIS Era Starts Here. Find your next fav merch at CoerIna." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const parseRp = (v: string) => {
  const d = v.replace(/\D/g, "");
  return d ? Number(d) : null;
};
const fmtInput = (v: string) => {
  const n = parseRp(v);
  return n == null ? "" : n.toLocaleString("id-ID");
};

function Index() {
  const { data: PRODUCTS } = useSuspenseQuery(catalogOptions);
  const { product: productId } = Route.useSearch();
  const navigate = useNavigate({ from: "/" });
  const { cart, favs } = useStore();

  const [query, setQuery] = useState("cortis");
  const [category, setCategory] = useState<Category | "all">("all");
  const [sort, setSort] = useState<SortKey>("relevant");
  const [freeOnly, setFreeOnly] = useState(false);
  const [minIn, setMinIn] = useState("");
  const [maxIn, setMaxIn] = useState("");
  const [price, setPrice] = useState<{ min: number | null; max: number | null }>({ min: null, max: null });
  const [cartOpen, setCartOpen] = useState(false);
  const [favOpen, setFavOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const results = useMemo(
    () => filterProducts(PRODUCTS, { query, category, sort, freeOnly, min: price.min, max: price.max }),
    [PRODUCTS, query, category, sort, freeOnly, price],
  );
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const open = PRODUCTS.find((p) => p.id === productId);
  const openProduct = (p: Product) => navigate({ search: { product: p.id }, resetScroll: false });

  const goCategory = (c: Category | "all") => {
    setCategory(c);
    setMenuOpen(false);
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  };

  const applyPrice = () => {
    const min = parseRp(minIn), max = parseRp(maxIn);
    if (min != null && max != null && min > max) {
      toast.error("Harga minimum tidak boleh melebihi harga maksimum");
      return false;
    }
    setPrice({ min, max });
    return true;
  };
  const resetFilters = () => {
    setMinIn(""); setMaxIn(""); setPrice({ min: null, max: null }); setFreeOnly(false);
  };

  const filterPanel = (
    <div className="space-y-5">
      <div>
        <p className="mb-2 font-display text-sm">HARGA (Rp)</p>
        <div className="grid grid-cols-2 gap-2">
          <input inputMode="numeric" placeholder="Min" value={minIn} onChange={(e) => setMinIn(fmtInput(e.target.value))}
            className="w-full rounded-lg border-2 bg-paper px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-lime" aria-label="Harga minimum" />
          <input inputMode="numeric" placeholder="Max" value={maxIn} onChange={(e) => setMaxIn(fmtInput(e.target.value))}
            className="w-full rounded-lg border-2 bg-paper px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-lime" aria-label="Harga maksimum" />
        </div>
      </div>
      <label className="flex cursor-pointer items-center gap-3 text-sm font-bold">
        <input type="checkbox" checked={freeOnly} onChange={(e) => setFreeOnly(e.target.checked)} className="h-5 w-5 accent-lime" />
        <Truck className="h-4 w-4" /> Gratis Ongkir Saja
      </label>
      <div className="flex gap-2">
        <button onClick={() => applyPrice() && setFilterOpen(false)} className="flex-1 rounded-lg border-2 bg-lime py-2 text-sm font-bold hover:shadow-brutal">Terapkan Filter</button>
        <button onClick={resetFilters} className="rounded-lg border-2 bg-paper px-4 py-2 text-sm font-bold hover:bg-muted">Reset</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* Announcement */}
      <div className="overflow-hidden border-b-2 bg-lime py-1.5">
        <div className="flex w-max animate-marquee whitespace-nowrap font-display text-xs tracking-wide">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="px-4">CORTIS-INSPIRED ✳ STREETWEAR ✳ COLLECT YOUR FAVS ✳ COERINA ✳</span>
          ))}
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b-2 bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
          <button className="shrink-0 lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Menu"><Menu /></button>
          <a href="/" className="flex shrink-0 items-center gap-1 font-display text-xl sm:text-2xl">
            CoerIna<Sparkles className="h-5 w-5 fill-lime" />
          </a>
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari merch CORTIS…"
              aria-label="Cari produk"
              className="w-full rounded-full border-2 bg-paper py-2 pl-9 pr-9 text-sm outline-none focus:ring-4 focus:ring-lime"
            />
            {query && (
              <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2" aria-label="Hapus pencarian"><X className="h-4 w-4" /></button>
            )}
          </div>
          <button onClick={() => setFavOpen(true)} className="relative shrink-0 rounded-full border-2 bg-paper p-2 hover:bg-lime" aria-label="Favorit">
            <Heart className="h-5 w-5" />
            {favs.length > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full border-2 bg-lime px-1 text-[10px] font-bold">{favs.length}</span>}
          </button>
          <button onClick={() => setCartOpen(true)} className="relative shrink-0 rounded-full border-2 bg-lime p-2 hover:shadow-brutal" aria-label="Keranjang">
            <ShoppingBag key={cartCount} className={`h-5 w-5 ${cartCount ? "animate-pop" : ""}`} />
            {cartCount > 0 && <span key={`n-${cartCount}`} className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 animate-bounce-in place-items-center rounded-full border-2 bg-ink px-1 text-[10px] font-bold text-paper">{cartCount}</span>}
          </button>
          <AccountControl />
        </div>
        <nav className="mx-auto hidden max-w-7xl gap-5 px-4 pb-2 text-sm font-bold lg:flex">
          {CATEGORIES.map((c) => (
            <button key={c.name} onClick={() => goCategory(c.name)} className="decoration-lime decoration-4 underline-offset-4 hover:underline">{c.name}</button>
          ))}
          <button onClick={shareStore} className="ml-auto flex items-center gap-1 hover:underline"><Share2 className="h-4 w-4" />Share Store</button>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b-2 bg-ink text-paper">
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          <img src={cortisHeroBg.url} alt="" className="h-full w-full animate-zoom-in object-cover opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/70 to-ink/30" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-16 md:py-24">
          <div className="max-w-2xl">
            <p className="mb-3 inline-block -rotate-1 animate-rise border-2 border-paper bg-ink px-3 py-1 font-display text-xs">★ THE CORTIS MERCH EDIT</p>
            <h1 className="font-display text-4xl leading-[0.95] sm:text-6xl lg:text-7xl">
              <span className="block animate-rise">YOUR FAVS.</span>
              <span className="block animate-rise" style={{ animationDelay: "120ms" }}><span className="bg-lime px-1 text-ink">YOUR STYLE.</span></span>
              <span className="block animate-rise" style={{ animationDelay: "240ms" }}>YOUR ERA.</span>
            </h1>
            <p className="mt-5 max-w-md animate-rise text-base text-paper/85" style={{ animationDelay: "360ms" }}>From everyday fits to collectible treasures. Find your CORTIS-inspired essentials at CoerIna.</p>
            <div className="mt-6 flex animate-rise flex-wrap gap-3" style={{ animationDelay: "460ms" }}>
              <button onClick={() => goCategory("all")} className="rounded-full border-2 border-lime bg-lime px-6 py-3 font-display text-sm text-ink transition-all hover:-translate-y-0.5 hover:shadow-brutal">SHOP THE COLLECTION</button>
              <button onClick={() => document.getElementById("categories")?.scrollIntoView({ behavior: "smooth" })} className="rounded-full border-2 border-paper bg-transparent px-6 py-3 font-display text-sm text-paper transition-all hover:-translate-y-0.5 hover:bg-paper hover:text-ink">EXPLORE MERCH</button>
            </div>
            <p className="mt-6 animate-rise font-hand text-lg text-lime" style={{ animationDelay: "540ms" }}>made for the fandom ✶ CORTIS-inspired</p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-8">
        <Reveal className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
          <Chip active={category === "all"} onClick={() => setCategory("all")} icon="✶" label="Semua Produk" count={PRODUCTS.length} />
          {CATEGORIES.map((c) => (
            <Chip key={c.name} active={category === c.name} onClick={() => setCategory(c.name)} icon={c.icon} label={c.name}
              count={PRODUCTS.filter((p) => p.category === c.name).length} />
          ))}
        </Reveal>
      </section>

      {/* Catalog */}
      <section id="catalog" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-8">
        <Reveal className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-2xl sm:text-3xl">
              {category === "all" ? "CORTIS MERCH FINDS" : category.toUpperCase()}
            </h2>
            <p className="text-sm text-muted-foreground">
              {results.length} produk ditemukan{query.trim() && <> untuk “<b className="text-foreground">{query.trim()}</b>”</>}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setFilterOpen(true)} className="flex items-center gap-1.5 rounded-full border-2 bg-paper px-4 py-2 text-sm font-bold hover:bg-lime lg:hidden">
              <SlidersHorizontal className="h-4 w-4" /> Filter
            </button>
            <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Urutkan"
              className="rounded-full border-2 bg-paper px-4 py-2 text-sm font-bold outline-none focus:ring-4 focus:ring-lime">
              <option value="relevant">Paling relevan</option>
              <option value="price-asc">Harga terendah</option>
              <option value="price-desc">Harga tertinggi</option>
              <option value="newest">Terbaru</option>
            </select>
          </div>
        </Reveal>

        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <aside className="hidden h-fit rounded-xl border-2 bg-card p-4 shadow-brutal lg:sticky lg:top-32 lg:block">
            <p className="mb-4 flex items-center gap-2 font-display"><SlidersHorizontal className="h-4 w-4" /> FILTER</p>
            {filterPanel}
          </aside>

          {results.length ? (
            <div key={`${category}-${sort}-${freeOnly}-${price.min}-${price.max}`} className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
              {results.map((p, i) => <ProductCard key={p.id} p={p} index={i} onOpen={() => openProduct(p)} />)}
            </div>
          ) : (
            <div className="grid place-items-center rounded-xl border-2 border-dashed bg-card px-6 py-16 text-center">
              <div className="mb-4 grid h-20 w-20 rotate-6 place-items-center rounded-2xl border-2 bg-lime shadow-brutal"><Search className="h-9 w-9" /></div>
              <p className="font-display text-xl">Oops! No merch found.</p>
              <p className="text-sm text-muted-foreground">Try another keyword.</p>
              <button onClick={() => { setQuery(""); setCategory("all"); resetFilters(); }} className="mt-4 rounded-full border-2 bg-paper px-5 py-2 text-sm font-bold hover:bg-lime">Reset pencarian</button>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-10 border-t-2 bg-ink text-paper">
        <Reveal className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="flex items-center gap-1 font-display text-2xl text-lime">CoerIna<Sparkles className="h-5 w-5" /></p>
            <p className="mt-1 font-hand">Your CORTIS Era Starts Here.</p>
            <p className="mt-3 text-sm opacity-80">Your little corner for CORTIS-inspired merchandise, collectible finds, and everyday fandom essentials.</p>
          </div>
          <div>
            <p className="mb-3 font-display text-sm text-lime">KATEGORI</p>
            <ul className="space-y-1.5 text-sm">
              {CATEGORIES.map((c) => <li key={c.name}><button onClick={() => goCategory(c.name)} className="hover:text-lime">{c.name}</button></li>)}
            </ul>
          </div>
          <div>
            <p className="mb-3 font-display text-sm text-lime">ALAMAT PENJUAL</p>
            <p className="text-sm opacity-90">Jl. Karang Anyar Gambut Rumah Putih Depan Bengkel Mufakat</p>
          </div>
          <div>
            <p className="mb-3 font-display text-sm text-lime">KONTAK</p>
            <p className="text-sm">Kak Awa — 081234567899</p>
            <a href={`https://wa.me/${CONTACT_WA}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-full border-2 border-lime bg-lime px-4 py-2 text-sm font-bold text-ink hover:bg-transparent hover:text-lime">
              <MessageCircle className="h-4 w-4" /> Chat WhatsApp
            </a>
            <button onClick={shareStore} className="mt-3 flex items-center gap-1.5 text-sm hover:text-lime"><Share2 className="h-4 w-4" /> Share Store</button>
          </div>
        </Reveal>
        <div className="border-t border-paper/20 px-4 py-4 text-center text-xs opacity-70">
          © 2026 CoerIna. Made with love for the fandom. · CORTIS-inspired merchandise · rating bersifat contoh
        </div>
      </footer>

      {/* Mobile menu */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="border-r-2 bg-background">
          <SheetHeader><SheetTitle className="font-display text-2xl">CoerIna ✶</SheetTitle></SheetHeader>
          <div className="mt-4 flex flex-col gap-2 px-4">
            <button onClick={() => goCategory("all")} className="rounded-lg border-2 bg-lime px-4 py-3 text-left font-bold">Semua Produk</button>
            {CATEGORIES.map((c) => <button key={c.name} onClick={() => goCategory(c.name)} className="rounded-lg border-2 bg-paper px-4 py-3 text-left font-bold">{c.icon} {c.name}</button>)}
            <button onClick={shareStore} className="mt-2 flex items-center gap-2 px-1 font-bold"><Share2 className="h-4 w-4" />Share Store</button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Mobile filter */}
      <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
        <SheetContent side="bottom" className="rounded-t-2xl border-t-2 bg-background px-4 pb-8">
          <SheetHeader className="px-0"><SheetTitle className="font-display">FILTER</SheetTitle></SheetHeader>
          {filterPanel}
        </SheetContent>
      </Sheet>

      <CartSheet open={cartOpen} onOpenChange={setCartOpen} />
      <FavSheet open={favOpen} onOpenChange={setFavOpen} onOpenProduct={(p) => { setFavOpen(false); openProduct(p); }} />
      <ProductDialog product={open} onClose={() => navigate({ search: {}, resetScroll: false })} />
    </div>
  );
}

function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${inView ? "is-in" : ""} ${className ?? ""}`}>{children}</div>;
}

function Sticker({ children, className }: { children: string; className: string }) {
  return <span className={`absolute z-40 rounded-full border-2 px-3 py-1 font-display text-[10px] shadow-brutal sm:text-xs ${className}`}>{children}</span>;
}
function Chip({ active, onClick, icon, label, count }: { active: boolean; onClick: () => void; icon: string; label: string; count: number }) {
  return (
    <button onClick={onClick} aria-pressed={active}
      className={`flex shrink-0 items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-bold transition-all hover:-translate-y-0.5 ${active ? "bg-lime shadow-brutal" : "bg-paper hover:bg-mint"}`}>
      <span>{icon}</span>{label}<span className="rounded-full bg-ink px-2 text-[11px] text-paper">{count}</span>
    </button>
  );
}

function CartSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { data: PRODUCTS } = useSuspenseQuery(catalogOptions);
  const { cart, setQty, remove } = useStore();
  const items = Object.entries(cart).map(([id, qty]) => ({ p: PRODUCTS.find((x) => x.id === id), qty })).filter((i): i is { p: Product; qty: number } => !!i.p);
  const subtotal = items.reduce((s, i) => s + i.p.price * i.qty, 0);
  const wa = buildWhatsAppUrl(CHECKOUT_WA, items.map((i) => ({ name: i.p.name, price: i.p.price, qty: i.qty })));
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col border-l-2 bg-background sm:max-w-md">
        <SheetHeader><SheetTitle className="font-display text-xl">YOUR CART</SheetTitle></SheetHeader>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <div className="grid h-20 w-20 -rotate-6 place-items-center rounded-2xl border-2 bg-mint shadow-brutal"><ShoppingBag className="h-9 w-9" /></div>
            <p className="font-display">Your cart is looking a little empty.</p>
            <button onClick={() => onOpenChange(false)} className="rounded-full border-2 bg-lime px-5 py-2 text-sm font-bold">Continue Shopping</button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto px-4">
              {items.map(({ p, qty }) => (
                <div key={p.id} className="flex gap-3 rounded-xl border-2 bg-card p-2">
                  <img src={p.image} alt={p.name} className="h-20 w-16 shrink-0 rounded-md border-2 object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{p.name}</p>
                    <p className="text-sm">{formatRp(p.price)}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <button onClick={() => setQty(p.id, qty - 1)} className="rounded border-2 p-0.5" aria-label="Kurangi"><Minus className="h-3.5 w-3.5" /></button>
                      <span className="w-6 text-center text-sm font-bold">{qty}</span>
                      <button onClick={() => setQty(p.id, qty + 1)} className="rounded border-2 bg-lime p-0.5" aria-label="Tambah"><Plus className="h-3.5 w-3.5" /></button>
                      <button onClick={() => remove(p.id)} className="ml-auto p-1 hover:text-destructive" aria-label="Hapus"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-2 border-t-2 p-4">
              <div className="flex justify-between font-display"><span>SUBTOTAL</span><span>{formatRp(subtotal)}</span></div>
              <p className="text-xs text-muted-foreground">Ongkir dikonfirmasi penjual via WhatsApp.</p>
              <a href={wa} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-full border-2 bg-lime py-3 font-display text-sm hover:shadow-brutal">
                <MessageCircle className="h-4 w-4" /> Checkout via WhatsApp
              </a>
              <button onClick={() => onOpenChange(false)} className="w-full rounded-full border-2 bg-paper py-2 text-sm font-bold">Continue Shopping</button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function FavSheet({ open, onOpenChange, onOpenProduct }: { open: boolean; onOpenChange: (v: boolean) => void; onOpenProduct: (p: Product) => void }) {
  const { data: PRODUCTS } = useSuspenseQuery(catalogOptions);
  const { favs, toggleFav, add } = useStore();
  const items = PRODUCTS.filter((p) => favs.includes(p.id));
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col border-l-2 bg-background sm:max-w-md">
        <SheetHeader><SheetTitle className="font-display text-xl">MY FAVORITES ({items.length})</SheetTitle></SheetHeader>
        {items.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-muted-foreground">Belum ada favorit. Tap ♥ di produk yang kamu suka!</p>
        ) : (
          <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-4">
            {items.map((p) => (
              <div key={p.id} className="flex gap-3 rounded-xl border-2 bg-card p-2">
                <button onClick={() => onOpenProduct(p)} className="shrink-0"><img src={p.image} alt={p.name} className="h-20 w-16 rounded-md border-2 object-cover" /></button>
                <div className="min-w-0 flex-1">
                  <button onClick={() => onOpenProduct(p)} className="block truncate text-left text-sm font-bold hover:underline">{p.name}</button>
                  <p className="text-sm">{formatRp(p.price)}</p>
                  <div className="mt-1 flex gap-2">
                    <button onClick={() => { add(p.id); toast.success("Masuk keranjang!"); }} className="rounded-full border-2 bg-lime px-3 py-1 text-xs font-bold">Add to Cart</button>
                    <button onClick={() => toggleFav(p.id)} className="text-xs underline">Hapus</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

function ProductDialog({ product: p, onClose }: { product?: Product | undefined; onClose: () => void }) {
  const { favs, toggleFav, add } = useStore();
  if (!p) return null;
  const fav = favs.includes(p.id);
  const wa = buildWhatsAppUrl(CHECKOUT_WA, [{ name: p.name, price: p.price, qty: 1 }]);
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto border-2 bg-background p-0 shadow-brutal-lg">
        <div className="grid md:grid-cols-2">
          <div className="aspect-[4/5] overflow-hidden border-b-2 bg-mint md:border-b-0 md:border-r-2">
            <img key={p.id} src={p.image} alt={p.name} className="h-full w-full animate-fade object-cover" />
          </div>
          <div className="flex flex-col gap-3 p-5">
            <span className="w-fit rounded-full border-2 bg-paper px-2 py-0.5 text-[11px] font-bold uppercase">{p.category}</span>
            <DialogTitle className="font-display text-2xl leading-tight">{p.name}</DialogTitle>
            <div className="flex items-center gap-1 text-sm"><Star className="h-4 w-4" fill="currentColor" /><b>{p.rating}</b><span className="text-muted-foreground">({p.reviewCount} ulasan · contoh)</span></div>
            <p className="font-display text-2xl">{formatRp(p.price)} <span className="font-sans text-sm font-normal text-muted-foreground">{unitOf(p.category)}</span></p>
            <p className="text-sm">{p.description}</p>
            {p.fullDescription && <p className="whitespace-pre-line text-sm">{p.fullDescription}</p>}
            {p.benefits && <div><h3 className="text-sm font-bold">Manfaat</h3><p className="whitespace-pre-line text-sm">{p.benefits}</p></div>}
            {p.stock != null && <p className="text-sm text-muted-foreground">Stok: {p.stock}</p>}
            <p className="flex items-center gap-1.5 text-sm font-bold"><Truck className="h-4 w-4" />{p.freeShipping ? "Gratis Ongkir" : "Ongkir dikonfirmasi penjual"}</p>
            <div className="mt-auto grid gap-2 pt-2">
              <button onClick={() => { add(p.id); toast.success(`${p.name} masuk keranjang!`); }} className="flex items-center justify-center gap-2 rounded-full border-2 bg-lime py-3 font-display text-sm hover:shadow-brutal"><ShoppingBag className="h-4 w-4" />Add to Cart</button>
              <a href={wa} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-full border-2 bg-ink py-3 font-display text-sm text-paper"><MessageCircle className="h-4 w-4" />Beli via WhatsApp</a>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => toggleFav(p.id)} className={`flex items-center justify-center gap-1.5 rounded-full border-2 py-2 text-sm font-bold ${fav ? "bg-lime" : "bg-paper"}`}><Heart className="h-4 w-4" fill={fav ? "currentColor" : "none"} />{fav ? "Favorit" : "Favoritkan"}</button>
                <button onClick={() => shareProduct(p)} className="flex items-center justify-center gap-1.5 rounded-full border-2 bg-paper py-2 text-sm font-bold"><Share2 className="h-4 w-4" />Share</button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
