import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { catalogOptions } from "@/lib/product-query";
import { formatRp } from "@/lib/products";
import { AppShell } from "@/components/shop/AppShell";
import { ProductDialog } from "@/components/shop/ProductDialog";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  validateSearch: (s: Record<string, unknown>): { product?: string } =>
    typeof s["product"] === "string" ? { product: s["product"] } : {},
  head: () => ({
    meta: [
      { title: "Produk — CoerIna CORTIS-inspired Merch" },
      { name: "description", content: "Belanja kaos, album, photocard, boneka rajut & aksesoris CORTIS-inspired di CoerIna." },
      { property: "og:title", content: "Produk — CoerIna CORTIS-inspired Merch" },
      { property: "og:description", content: "Semua merch CORTIS-inspired CoerIna dalam satu tempat." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Products,
});

function Products() {
  const { data: products } = useSuspenseQuery(catalogOptions);
  const { product: productId } = Route.useSearch();
  const navigate = useNavigate({ from: "/" });
  const open = products.find((p) => p.id === productId);
  return (
    <AppShell>
      <div className="grid grid-cols-2 gap-2 p-2 sm:grid-cols-3">
        {products.map((p, i) => (
          <button key={p.id} onClick={() => navigate({ search: { product: p.id }, resetScroll: false })}
            className="animate-rise overflow-hidden rounded-lg border-2 bg-card text-left transition-transform hover:-translate-y-0.5"
            style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}>
            <div className="aspect-square overflow-hidden bg-mint">
              <img src={p.image} alt={p.name} loading="lazy" className="h-full w-full object-cover" />
            </div>
            <div className="p-2">
              <p className="line-clamp-2 min-h-[2.5em] text-sm leading-tight">{p.name}</p>
              <p className="mt-1 font-display text-base">{formatRp(p.price)}</p>
            </div>
          </button>
        ))}
      </div>
      <ProductDialog product={open} onClose={() => navigate({ search: {}, resetScroll: false })} />
    </AppShell>
  );
}
