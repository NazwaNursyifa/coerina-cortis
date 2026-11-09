import { Link } from "@tanstack/react-router";
import { Home, MessageCircle, Store, UserRound } from "lucide-react";
import { useAuth } from "@/lib/auth";

const item = "flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-bold";

export function BottomNav() {
  const { user } = useAuth();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t-2 bg-background" aria-label="Navigasi utama">
      <div className="mx-auto flex max-w-5xl">
        <Link to="/" search={{}} className={item} activeOptions={{ exact: true }} activeProps={{ className: "text-ink bg-lime" }} inactiveProps={{ className: "text-muted-foreground" }}>
          <Home className="h-5 w-5" />Produk
        </Link>
        <Link to="/toko" className={item} activeProps={{ className: "text-ink bg-lime" }} inactiveProps={{ className: "text-muted-foreground" }}>
          <Store className="h-5 w-5" />Toko
        </Link>
        <Link to="/kontak" className={item} activeProps={{ className: "text-ink bg-lime" }} inactiveProps={{ className: "text-muted-foreground" }}>
          <MessageCircle className="h-5 w-5" />Kontak
        </Link>
        <Link to={user ? "/admin" : "/auth"} className={`${item} text-muted-foreground`}>
          <UserRound className="h-5 w-5" />Akun
        </Link>
      </div>
    </nav>
  );
}
