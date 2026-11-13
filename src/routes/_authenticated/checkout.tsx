import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { MapPin, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/shop/AppShell";
import { useAuth } from "@/lib/auth";
import { formatRp } from "@/lib/products";
import { profileOptions, saveProfile, validPhone } from "@/lib/profile";
import { buildOrderMessage, waLink } from "@/lib/catalog";
import { CHECKOUT_WA } from "@/lib/shop-config";
import { useCartItems } from "@/lib/use-cart-items";
import { catalogOptions } from "@/lib/product-query";

export const Route = createFileRoute("/_authenticated/checkout")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  head: () => ({ meta: [
    { title: "Checkout — CoerIna" }, { name: "description", content: "Konfirmasi pesanan CoerIna dan kirim rincian ke WhatsApp penjual." },
    { property: "og:title", content: "Checkout — CoerIna" }, { property: "og:description", content: "Checkout pesanan CoerIna." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: Checkout,
});

const field = "w-full rounded-lg border-2 bg-paper px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-lime";

function Checkout() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { items, total } = useCartItems();
  const profile = useQuery({ ...profileOptions(user?.id ?? ""), enabled: !!user });
  const [f, setF] = useState({ name: "", phone: "", address: "", note: "" });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (profile.data) setF((s) => ({ ...s, name: profile.data.name || (user?.user_metadata?.["full_name"] as string) || "", phone: profile.data.phone, address: profile.data.address }));
  }, [profile.data, user]);

  const send = async () => {
    if (!user) return;
    if (!f.name.trim() || !f.address.trim()) { toast.error("Lengkapi nama dan alamat pengiriman."); return; }
    if (!validPhone(f.phone)) { toast.error("Nomor HP tidak valid (contoh: 081234567890)."); return; }
    if (f.address.length > 500 || f.name.length > 100 || f.note.length > 300) { toast.error("Teks terlalu panjang."); return; }
    const win = window.open("", "_blank");
    setBusy(true);
    try {
      await saveProfile(user.id, f);
      void qc.invalidateQueries({ queryKey: ["profile", user.id] });
    } catch { toast.error("Profil gagal disimpan, pesanan tetap dikirim."); }
    setBusy(false);
    const url = waLink(CHECKOUT_WA, buildOrderMessage(items.map((i) => ({ name: i.p.name, price: i.p.price, qty: i.qty })), { ...f, email: user.email ?? "" }));
    if (win) win.location.href = url; else window.location.href = url;
  };

  if (items.length === 0) return <AppShell title="Checkout"><div className="p-10 text-center"><p className="font-display">Keranjang kosong.</p><Link to="/" className="mt-3 inline-block rounded-full border-2 bg-lime px-5 py-2 text-sm font-bold">Belanja</Link></div></AppShell>;

  return (
    <AppShell title="Checkout">
      <div className="space-y-3 p-3">
        <section className="space-y-2 rounded-lg border-2 bg-card p-3">
          <h2 className="flex items-center gap-1.5 font-display text-sm"><MapPin className="h-4 w-4" />ALAMAT PENGIRIMAN</h2>
          <input className={field} placeholder="Nama penerima" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-label="Nama penerima" maxLength={100} />
          <input className={field} placeholder="No. HP / WhatsApp" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} aria-label="Nomor HP" maxLength={20} />
          <textarea className={field} rows={3} placeholder="Alamat lengkap" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} aria-label="Alamat" maxLength={500} />
          <p className="text-xs text-muted-foreground">Data ini disimpan di profilmu untuk checkout berikutnya.</p>
        </section>
        <section className="rounded-lg border-2 bg-card p-3">
          <h2 className="mb-2 font-display text-sm">RINCIAN PEMBELIAN</h2>
          {items.map(({ p, qty }) => (
            <div key={p.id} className="flex gap-2 border-b py-2 last:border-0">
              <img src={p.image} alt="" className="h-12 w-12 rounded border-2 object-cover" />
              <div className="min-w-0 flex-1"><p className="truncate text-sm">{p.name}</p><p className="text-xs text-muted-foreground">{qty} x {formatRp(p.price)}</p></div>
              <p className="text-sm font-bold">{formatRp(p.price * qty)}</p>
            </div>
          ))}
          <textarea className={`${field} mt-2`} rows={2} placeholder="Catatan untuk penjual (opsional)" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} aria-label="Catatan" maxLength={300} />
          <div className="mt-2 flex justify-between text-sm"><span>Ongkir</span><span className="text-muted-foreground">dikonfirmasi penjual</span></div>
          <div className="mt-1 flex justify-between font-display"><span>TOTAL</span><span>{formatRp(total)}</span></div>
        </section>
      </div>
      <div className="fixed inset-x-0 bottom-[58px] z-30 mx-auto flex max-w-3xl items-center gap-3 border-t-2 bg-background px-4 py-2">
        <div className="flex-1 text-right"><p className="text-xs text-muted-foreground">Total Checkout</p><p className="font-display text-lg">{formatRp(total)}</p></div>
        <button onClick={send} disabled={busy} className="flex items-center gap-2 rounded-lg border-2 bg-lime px-5 py-3 text-sm font-bold"><MessageCircle className="h-4 w-4" />Kirim ke WhatsApp</button>
      </div>
    </AppShell>
  );
}
