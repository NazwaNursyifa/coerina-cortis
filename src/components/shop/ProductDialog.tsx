import { useNavigate } from "@tanstack/react-router";
import { Heart, Share2, ShoppingCart, Star, Truck, Zap } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { formatRp, unitOf, type Product } from "@/lib/products";
import { useStore } from "@/lib/store";
import { shareProduct } from "./share";

export function ProductDialog({ product: p, onClose }: { product?: Product | undefined; onClose: () => void }) {
  const { favs, toggleFav, add } = useStore();
  const navigate = useNavigate();
  if (!p) return null;
  const fav = favs.includes(p.id);
  const soldOut = p.stock === 0;
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-lg overflow-y-auto border-2 bg-background p-0">
        <div className="aspect-square overflow-hidden border-b-2 bg-mint">
          <img key={p.id} src={p.image} alt={p.name} className="h-full w-full animate-fade object-cover" />
        </div>
        <div className="space-y-3 p-4">
          <p className="font-display text-2xl">{formatRp(p.price)} <span className="font-sans text-sm font-normal text-muted-foreground">{unitOf(p.category)}</span></p>
          <DialogTitle className="text-lg font-bold leading-tight">{p.name}</DialogTitle>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="flex items-center gap-1"><Star className="h-4 w-4" fill="currentColor" /><b>{p.rating}</b> <span className="text-muted-foreground">({p.reviewCount} ulasan · contoh)</span></span>
            <span className="rounded-full border-2 px-2 text-[11px] font-bold uppercase">{p.category}</span>
            {p.stock != null && <span className="text-muted-foreground">Stok: {p.stock}</span>}
          </div>
          <p className="flex items-center gap-1.5 text-sm font-bold"><Truck className="h-4 w-4" />{p.freeShipping ? "Gratis Ongkir" : "Ongkir dikonfirmasi penjual"}</p>
          <div className="rounded-xl border-2 bg-card p-3">
            <h3 className="mb-1 font-display text-sm">DESKRIPSI PRODUK</h3>
            <p className="text-sm">{p.description}</p>
            {p.fullDescription && <p className="mt-2 whitespace-pre-line text-sm">{p.fullDescription}</p>}
            {p.benefits && <><h3 className="mb-1 mt-3 font-display text-sm">DETAIL</h3><p className="whitespace-pre-line text-sm">{p.benefits}</p></>}
          </div>
          <div className="flex gap-2">
            <button onClick={() => toggleFav(p.id)} aria-label="Favorit" className={`rounded-lg border-2 p-2 ${fav ? "bg-lime" : "bg-paper"}`}><Heart className="h-5 w-5" fill={fav ? "currentColor" : "none"} /></button>
            <button onClick={() => shareProduct(p)} aria-label="Bagikan" className="rounded-lg border-2 bg-paper p-2"><Share2 className="h-5 w-5" /></button>
          </div>
        </div>
        <div className="sticky bottom-0 grid grid-cols-2 border-t-2 bg-background">
          <button disabled={soldOut} onClick={() => { add(p.id); toast.success("Masuk keranjang!"); }} className="flex items-center justify-center gap-2 bg-mint py-3 text-sm font-bold disabled:opacity-50"><ShoppingCart className="h-4 w-4" />Masukkan Keranjang</button>
          <button disabled={soldOut} onClick={() => { add(p.id); onClose(); void navigate({ to: "/keranjang" }); }} className="flex items-center justify-center gap-2 bg-ink py-3 text-sm font-bold text-paper disabled:opacity-50"><Zap className="h-4 w-4" />{soldOut ? "Stok Habis" : "Beli Sekarang"}</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
