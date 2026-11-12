import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Home, LayoutGrid, MessageCircle, ShoppingCart, Sparkles, UserRound } from "lucide-react";
import { useStore } from "@/lib/store";

export function AppShell({ title, children, right }: { title?: string; children: ReactNode; right?: ReactNode }) {
  const { cart } = useStore();
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const tabs = [
    { to: "/", label: "Produk", icon: LayoutGrid },
    { to: "/beranda", label: "Beranda", icon: Home },
    { to: "/keranjang", label: "Keranjang", icon: ShoppingCart, badge: count },
    { to: "/kontak", label: "Kontak", icon: MessageCircle },
    { to: "/akun", label: "Akun", icon: UserRound },
  ] as const;
  return (
    <div className="min-h-screen bg-muted/40">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col bg-background shadow-brutal">
        <header className="sticky top-0 z-40 flex items-center gap-2 border-b-2 bg-lime px-4 py-3">
          <Link to="/" className="flex items-center gap-1 font-display text-xl">CoerIna<Sparkles className="h-5 w-5" /></Link>
          {title && <span className="ml-2 truncate font-display text-sm opacity-70">/ {title}</span>}
          <div className="ml-auto flex items-center gap-2">
            {right}
            <Link to="/keranjang" aria-label="Keranjang" className="relative rounded-full border-2 bg-paper p-2">
              <ShoppingCart className="h-5 w-5" />
              {count > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full border-2 bg-ink px-1 text-[10px] font-bold text-paper">{count}</span>}
            </Link>
          </div>
        </header>
        <main className="flex-1 pb-24">{children}</main>
        <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto grid max-w-3xl grid-cols-5 border-t-2 bg-background">
          {tabs.map((t) => (
            <Link key={t.to} to={t.to} activeOptions={{ exact: true }}
              className="relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold text-muted-foreground data-[status=active]:text-foreground [&[data-status=active]_svg]:fill-lime">
              <t.icon className="h-5 w-5" />
              {t.label}
              {"badge" in t && t.badge > 0 && <span className="absolute right-[22%] top-1 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[9px] text-paper">{t.badge}</span>}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
