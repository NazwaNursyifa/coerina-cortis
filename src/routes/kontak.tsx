import { createFileRoute } from "@tanstack/react-router";
import { MapPin, MessageCircle, ShoppingBag } from "lucide-react";
import { BottomNav } from "@/components/shop/BottomNav";

const CONTACT_WA = "6281234567899";

export const Route = createFileRoute("/kontak")({
  head: () => ({
    meta: [
      { title: "Kontak CoerIna — Chat Kak Awa via WhatsApp" },
      { name: "description", content: "Hubungi CoerIna lewat WhatsApp Kak Awa untuk tanya produk, pesanan, dan ongkir." },
      { property: "og:title", content: "Kontak CoerIna" },
      { property: "og:description", content: "Chat Kak Awa via WhatsApp untuk pesanan merch CORTIS-inspired." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Kontak,
});

function Kontak() {
  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-40 border-b-2 bg-lime px-4 py-3">
        <h1 className="mx-auto max-w-5xl font-display text-xl">Kontak</h1>
      </header>
      <div className="mx-auto max-w-5xl space-y-3 p-3">
        <section className="flex items-center gap-3 rounded-md border-2 bg-card p-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 bg-mint font-display">A</div>
          <div className="min-w-0 flex-1">
            <p className="font-bold">Kak Awa</p>
            <p className="text-sm text-muted-foreground">0812-3456-7899</p>
          </div>
          <a href={`https://wa.me/${CONTACT_WA}`} target="_blank" rel="noreferrer"
            className="flex items-center gap-1.5 rounded-md border-2 bg-lime px-3 py-2 text-sm font-bold">
            <MessageCircle className="h-4 w-4" />Chat
          </a>
        </section>
        <section className="rounded-md border-2 bg-card p-4">
          <h2 className="mb-2 flex items-center gap-2 font-display"><ShoppingBag className="h-4 w-4" />CARA PESAN</h2>
          <ol className="list-decimal space-y-1 pl-5 text-sm">
            <li>Pilih produk lalu masukkan ke keranjang.</li>
            <li>Tekan "Checkout via WhatsApp".</li>
            <li>Penjual mengonfirmasi ongkir dan pembayaran lewat chat.</li>
          </ol>
        </section>
        <section className="rounded-md border-2 bg-card p-4">
          <h2 className="mb-1 flex items-center gap-2 font-display"><MapPin className="h-4 w-4" />ALAMAT</h2>
          <p className="text-sm">Jl. Karang Anyar Gambut Rumah Putih Depan Bengkel Mufakat</p>
        </section>
      </div>
      <BottomNav />
    </div>
  );
}
