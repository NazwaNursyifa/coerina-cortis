import { useSuspenseQuery } from "@tanstack/react-query";
import { catalogOptions } from "@/lib/product-query";
import type { Product } from "@/lib/products";
import { useStore } from "@/lib/store";

export function useCartItems() {
  const { data: products } = useSuspenseQuery(catalogOptions);
  const { cart } = useStore();
  const items = Object.entries(cart)
    .map(([id, qty]) => ({ p: products.find((x) => x.id === id), qty }))
    .filter((i): i is { p: Product; qty: number } => !!i.p);
  const total = items.reduce((s, i) => s + i.p.price * i.qty, 0);
  return { items, total };
}

