import { createFileRoute } from "@tanstack/react-router";
import { MapPin, MessageCircle, Phone, Share2 } from "lucide-react";
import { AppShell } from "@/components/shop/AppShell";
import { shareStore } from "@/components/shop/share";
import { CONTACT_WA } from "@/lib/shop-config";

export const Route = createFileRoute("/kontak")({
  head: () => ({
    meta: [
      { title: "Kontak — CoerIna" },
      { name: "description", content: "Hubungi CoerIna lewat WhatsApp Kak Awa atau kunjungi alamat penjual." },
      { property: "og:title", content: "Kontak — CoerIna" },
      { property: "og:description", content: "Hubungi CoerIna lewat WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Kontak,
});

function Kontak() {
  return (
    <AppShell title="Kontak">
      <div className="space-y-3 p-4">
        <h1 className="font-display text-2xl">HUBUNGI KAMI</h1>
        <div className="flex items-start gap-3 rounded-xl border-2 bg-card p-4">
          <Phone className="mt-0.5 h-5 w-5" />
          <div><p className="font-bold">Kak Awa</p><p className="text-sm">081917351293</p></div>
        </div>
        <div className="flex items-start gap-3 rounded-xl border-2 bg-card p-4">
          <MapPin className="mt-0.5 h-5 w-5" />
          <div><p className="font-bold">Alamat Penjual</p><p className="text-sm">Jl. Karang Anyar Gambut Rumah Putih Depan Bengkel Mufakat</p></div>
        </div>
        <a href={`https://wa.me/${CONTACT_WA}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-full border-2 bg-lime py-3 font-display text-sm">
          <MessageCircle className="h-4 w-4" /> CHAT WHATSAPP
        </a>
        <button onClick={shareStore} className="flex w-full items-center justify-center gap-2 rounded-full border-2 bg-paper py-3 text-sm font-bold"><Share2 className="h-4 w-4" />Bagikan Toko</button>
      </div>
    </AppShell>
  );
}
