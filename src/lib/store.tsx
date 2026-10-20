import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Cart = Record<string, number>;
interface Store {
  cart: Cart;
  favs: string[];
  add: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  toggleFav: (id: string) => void;
}
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart>({});
  const [favs, setFavs] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem("coerina-cart") || "{}"));
      setFavs(JSON.parse(localStorage.getItem("coerina-favs") || "[]"));
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem("coerina-cart", JSON.stringify(cart));
  }, [cart, loaded]);
  useEffect(() => {
    if (loaded) localStorage.setItem("coerina-favs", JSON.stringify(favs));
  }, [favs, loaded]);

  const value: Store = {
    cart,
    favs,
    add: (id) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 })),
    setQty: (id, qty) =>
      setCart((c) => {
        const n = { ...c };
        if (qty <= 0) delete n[id];
        else n[id] = qty;
        return n;
      }),
    remove: (id) =>
      setCart((c) => {
        const n = { ...c };
        delete n[id];
        return n;
      }),
    toggleFav: (id) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error("StoreProvider missing");
  return s;
};
