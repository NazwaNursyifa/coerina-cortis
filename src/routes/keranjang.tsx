import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { AppShell } from "@/components/shop/AppShell";
import { catalogOptions } from "@/lib/product-query";
import { formatRp } from "@/lib/products";
import { useCartItems } from "@/lib/use-cart-items";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { AFTER_LOGIN_KEY } from "@/lib/shop-config";

export const Route = createFileRoute("/keranjang")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  head: () => ({
    meta: [
      { title: "Keranjang — CoerIna" },
      { name: "description", content: "Cek keranjang belanja CoerIna dan lanjutkan checkout via WhatsApp." },
      { property: "og:title", content: "Keranjang — CoerIna" },
      { property: "og:description", content: "Keranjang belanja CoerIna." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Keranjang,
});

function Keranjang() {
  const { items, total } = useCartItems();
  const { setQty, remove } = useStore();
  const { user } = useAuth();
  const navigate = useNavigate();
  const checkout = () => {
    if (user) return void navigate({ to: "/checkout" });
    sessionStorage.setItem(AFTER_LOGIN_KEY, "/checkout");
    void navigate({ to: "/auth" });
  };
  return (
    <AppShell title="Keranjang">
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-6 py-20 text-center">
          <div className="grid h-20 w-20 place-items-center rounded-2xl border-2 bg-mint"><ShoppingCart className="h-9 w-9" /></div>
          <p className="font-display">Keranjangmu masih kosong.</p>
          <Link to="/" className="rounded-full border-2 bg-lime px-5 py-2 text-sm font-bold">Mulai Belanja</Link>
        </div>
      ) : (
        <>
          <div className="space-y-2 p-3">
            {items.map(({ p, qty }) => (
              <div key={p.id} className="flex gap-3 rounded-lg border-2 bg-card p-2">
                <img src={p.image} alt={p.name} className="h-20 w-20 shrink-0 rounded-md border-2 object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-bold">{p.name}</p>
                  <p className="text-sm">{formatRp(p.price)}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <button onClick={() => setQty(p.id, qty - 1)} className="rounded border-2 p-0.5" aria-label="Kurangi"><Minus className="h-3.5 w-3.5" /></button>
                    <span className="w-6 text-center text-sm font-bold">{qty}</span>
                    <button onClick={() => setQty(p.id, qty + 1)} disabled={p.stock != null && qty >= p.stock} className="rounded border-2 bg-lime p-0.5 disabled:opacity-40" aria-label="Tambah"><Plus className="h-3.5 w-3.5" /></button>
                    <button onClick={() => remove(p.id)} className="ml-auto p-1 hover:text-destructive" aria-label="Hapus"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="fixed inset-x-0 bottom-[58px] z-30 mx-auto flex max-w-3xl items-center gap-3 border-t-2 bg-background px-4 py-2">
            <div className="flex-1 text-right"><p className="text-xs text-muted-foreground">Total</p><p className="font-display text-lg">{formatRp(total)}</p></div>
            <button onClick={checkout} className="rounded-lg border-2 bg-ink px-6 py-3 text-sm font-bold text-paper">Checkout ({items.reduce((s, i) => s + i.qty, 0)})</button>
          </div>
        </>
      )}
    </AppShell>
  );
}
