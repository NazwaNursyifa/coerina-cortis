import { Check, Heart, Share2, ShoppingBag, Star, Truck } from "lucide-react";
import { useState } from "react";
import { formatRp, type Product } from "@/lib/products";
import { useStore } from "@/lib/store";
import { shareProduct } from "./share";
import { toast } from "sonner";

export function ProductCard({ p, index, onOpen }: { p: Product; index: number; onOpen: () => void }) {
  const { favs, toggleFav, add } = useStore();
  const fav = favs.includes(p.id);
  const [popKey, setPopKey] = useState(0);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    if (added) return;
    add(p.id);
    setAdded(true);
    toast.success(`${p.name} masuk keranjang!`);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article
      className="group animate-rise flex flex-col overflow-hidden rounded-xl border-2 bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-brutal-lg"
      style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
    >
      <div className="relative aspect-[4/5] overflow-hidden border-b-2 bg-mint">
        <button onClick={onOpen} className="block h-full w-full" aria-label={`Lihat ${p.name}`}>
          <img
            src={p.image}
            alt={p.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        </button>
        <span className="absolute left-2 top-2 rounded-full border-2 bg-paper px-2 py-0.5 text-[10px] font-bold uppercase">
          {p.category}
        </span>
        {p.badge && (
          <span className="absolute bottom-2 left-2 -rotate-3 border-2 bg-lime px-2 py-0.5 font-display text-[10px] shadow-brutal">
            {p.badge}
          </span>
        )}
        <div className="absolute right-2 top-2 flex flex-col gap-1.5">
          <button
            onClick={() => {
              toggleFav(p.id);
              setPopKey((k) => k + 1);
              toast(fav ? "Dihapus dari favorit" : "Ditambahkan ke favorit ♥");
            }}
            aria-label={fav ? "Hapus dari favorit" : "Tambah ke favorit"}
            aria-pressed={fav}
            className={`grid h-8 w-8 place-items-center rounded-full border-2 transition-colors ${fav ? "bg-lime" : "bg-paper hover:bg-lime"}`}
          >
            <Heart key={popKey} className={`h-4 w-4 ${popKey ? "animate-pop" : ""}`} fill={fav ? "currentColor" : "none"} />
          </button>
          <button
            onClick={() => shareProduct(p)}
            aria-label="Bagikan produk"
            className="grid h-8 w-8 place-items-center rounded-full border-2 bg-paper transition-colors hover:bg-lime"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <button onClick={onOpen} className="text-left">
          <h3 className="line-clamp-2 text-sm font-bold leading-tight hover:underline">{p.name}</h3>
        </button>
        <p className="text-xs text-muted-foreground">{p.category}</p>
        <div className="flex items-center gap-1 text-xs">
          <Star className="h-3.5 w-3.5" fill="currentColor" />
          <span className="font-bold">{p.rating}</span>
          <span className="text-muted-foreground">({p.reviewCount})</span>
        </div>
        <p className="font-display text-base">{formatRp(p.price)}</p>
        {p.freeShipping ? (
          <p className="flex items-center gap-1 text-[11px] font-bold">
            <Truck className="h-3.5 w-3.5" /> Gratis Ongkir
          </p>
        ) : (
          <p className="h-[16.5px]" />
        )}
        <button
          onClick={handleAdd}
          disabled={added}
          aria-live="polite"
          className={`mt-auto flex items-center justify-center gap-1.5 rounded-lg border-2 py-2 text-xs font-bold transition-all duration-300 md:translate-y-1 md:opacity-80 md:group-hover:translate-y-0 md:group-hover:opacity-100 hover:shadow-brutal ${added ? "bg-mint" : "bg-lime"}`}
        >
          {added ? (
            <><Check key="check" className="h-4 w-4 animate-bounce-in" /> Added ✓</>
          ) : (
            <><ShoppingBag className="h-4 w-4" /> Add to Cart</>
          )}
        </button>
      </div>
    </article>
  );
}
