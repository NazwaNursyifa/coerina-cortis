import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { LayoutDashboard, LogOut } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/shop/AppShell";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { profileOptions, saveProfile, validPhone } from "@/lib/profile";

export const Route = createFileRoute("/_authenticated/akun")({
  head: () => ({ meta: [
    { title: "Akun Saya — CoerIna" }, { name: "description", content: "Kelola profil dan alamat pengiriman akun CoerIna." },
    { property: "og:title", content: "Akun Saya — CoerIna" }, { property: "og:description", content: "Profil pembeli CoerIna." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: Akun,
});

const field = "w-full rounded-lg border-2 bg-paper px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-lime";

function Akun() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const profile = useQuery({ ...profileOptions(user?.id ?? ""), enabled: !!user });
  const [f, setF] = useState({ name: "", phone: "", address: "" });
  useEffect(() => { if (profile.data) setF({ name: profile.data.name, phone: profile.data.phone, address: profile.data.address }); }, [profile.data]);

  const save = async () => {
    if (!user) return;
    if (f.phone && !validPhone(f.phone)) { toast.error("Nomor HP tidak valid."); return; }
    try { await saveProfile(user.id, f); toast.success("Profil disimpan."); void qc.invalidateQueries({ queryKey: ["profile", user.id] }); }
    catch { toast.error("Gagal menyimpan profil."); }
  };
  const logout = async () => {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  };
  return (
    <AppShell title="Akun">
      <div className="space-y-3 p-4">
        <div className="flex items-center gap-3 rounded-xl border-2 bg-mint p-4">
          {profile.data?.avatar ? <img src={profile.data.avatar} alt="" className="h-14 w-14 rounded-full border-2" referrerPolicy="no-referrer" /> : <div className="h-14 w-14 rounded-full border-2 bg-lime" />}
          <div className="min-w-0"><p className="truncate font-bold">{profile.data?.name || "Pembeli CoerIna"}</p><p className="truncate text-sm">{user?.email}</p></div>
        </div>
        <section className="space-y-2 rounded-xl border-2 bg-card p-4">
          <h2 className="font-display text-sm">PROFIL & ALAMAT</h2>
          <input className={field} placeholder="Nama" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-label="Nama" maxLength={100} />
          <input className={field} placeholder="No. HP / WhatsApp" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} aria-label="Nomor HP" maxLength={20} />
          <textarea className={field} rows={3} placeholder="Alamat pengiriman" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} aria-label="Alamat" maxLength={500} />
          <button onClick={save} className="w-full rounded-lg border-2 bg-lime py-2 text-sm font-bold">Simpan Profil</button>
        </section>
        {profile.data?.isAdmin && <Link to="/admin" className="flex items-center justify-center gap-2 rounded-xl border-2 bg-ink py-3 text-sm font-bold text-paper"><LayoutDashboard className="h-4 w-4" />Kelola Produk (Admin)</Link>}
        <button onClick={logout} className="flex w-full items-center justify-center gap-2 rounded-xl border-2 bg-paper py-3 text-sm font-bold"><LogOut className="h-4 w-4" />Keluar</button>
      </div>
    </AppShell>
  );
}
