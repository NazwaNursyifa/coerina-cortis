import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { catalogOptions } from "@/lib/product-query";
import { useMemo, useState } from "react";
import {
  Heart, MessageCircle, Minus, Plus, Search, Share2, ShoppingBag, Star, Trash2, Truck, X,
} from "lucide-react";
import { toast } from "sonner";
import { BottomNav } from "@/components/shop/BottomNav";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { formatRp, unitOf, type Category, type Product } from "@/lib/products";
import { buildWhatsAppUrl, filterProducts } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { shareProduct } from "@/components/shop/share";

const CHECKOUT_WA = "6281917351293";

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


function Index() {
  const { data: PRODUCTS } = useSuspenseQuery(catalogOptions);
  const { product: productId } = Route.useSearch();
  const navigate = useNavigate({ from: "/" });
  const { cart, favs } = useStore();

  const [query, setQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [favOpen, setFavOpen] = useState(false);

  const results = useMemo(
    () => filterProducts(PRODUCTS, { query, category: "all", sort: "relevant", freeOnly: false, min: null, max: null }),
    [PRODUCTS, query],
  );
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const open = PRODUCTS.find((p) => p.id === productId);
  const openProduct = (p: Product) => navigate({ search: { product: p.id }, resetScroll: false });

  return (
    <div className="min-h-screen overflow-x-hidden pb-20">
      <header className="sticky top-0 z-40 border-b-2 bg-lime">
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-3 py-2.5">
          <span className="shrink-0 font-display text-xl">CoerIna</span>
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari di CoerIna"
              aria-label="Cari produk" className="w-full rounded-md border-2 bg-paper py-1.5 pl-9 pr-8 text-sm outline-none" />
            {query && <button onClick={() => setQuery("")} className="absolute right-2 top-1/2 -translate-y-1/2" aria-label="Hapus pencarian"><X className="h-4 w-4" /></button>}
          </div>
          <button onClick={() => setFavOpen(true)} className="relative shrink-0 p-1.5" aria-label="Favorit">
            <Heart className="h-6 w-6" />
            {favs.length > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[10px] font-bold text-paper">{favs.length}</span>}
          </button>
          <button onClick={() => setCartOpen(true)} className="relative shrink-0 p-1.5" aria-label="Keranjang">
            <ShoppingBag key={cartCount} className={`h-6 w-6 ${cartCount ? "animate-pop" : ""}`} />
            {cartCount > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[10px] font-bold text-paper">{cartCount}</span>}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-2 py-3">
        {results.length ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {results.map((p) => (
              <button key={p.id} onClick={() => openProduct(p)} className="flex flex-col overflow-hidden rounded-md border bg-card text-left transition-shadow hover:shadow-brutal">
                <div className="aspect-square w-full overflow-hidden bg-mint">
                  <img src={p.image} alt={p.name} loading="lazy" className="h-full w-full object-cover" />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-1 p-2">
                  <h3 className="line-clamp-2 text-xs leading-snug">{p.name}</h3>
                  <p className="font-bold text-destructive">{formatRp(p.price)}</p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <p className="py-16 text-center text-sm text-muted-foreground">Produk tidak ditemukan.</p>
        )}
      </main>

      <BottomNav />
      <CartSheet open={cartOpen} onOpenChange={setCartOpen} />
      <FavSheet open={favOpen} onOpenChange={setFavOpen} onOpenProduct={(p) => { setFavOpen(false); openProduct(p); }} />
      <ProductDialog product={open} onClose={() => navigate({ search: {}, resetScroll: false })} />
    </div>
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
