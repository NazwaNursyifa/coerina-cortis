import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Package, Plus, Pencil, Trash2, RefreshCw, ShieldCheck, Search, Save, X, ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter } from "@/components/ui/alert-dialog";
import { AccountControl } from "@/components/shop/AccountControl";
import { getAdminData, saveProduct, deleteProduct } from "@/lib/products.functions";
import { productInput, validateImage, type ProductInput } from "@/lib/product-schema";
import { CATEGORIES, formatRp, type Product } from "@/lib/products";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [
    { title: "Admin Produk — CoerIna" }, { name: "description", content: "Pengelolaan produk dan katalog CoerIna untuk admin toko." },
    { property: "og:title", content: "Admin Produk — CoerIna" }, { property: "og:description", content: "Dashboard produk CoerIna." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }), component: AdminPage,
});
const blank: ProductInput = { name: "", category: "Kaos", price: 0, stock: null, description: "", full_description: "", benefits: "", image: "", image_path: null, free_shipping: false, published: true };
function AdminPage() {
  const fetchAdmin = useServerFn(getAdminData);
  const save = useServerFn(saveProduct);
  const remove = useServerFn(deleteProduct);
  const queryClient = useQueryClient();
  const { data, isPending, error, refetch } = useQuery({ queryKey: ["admin-products"], queryFn: () => fetchAdmin() });
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<ProductInput | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [orphanPath, setOrphanPath] = useState<string | null>(null);
  const startEdit = (p?: Product) => {
    setEditing(p ? { id: p.id, name: p.name, category: p.category, price: p.price, stock: p.stock ?? null, description: p.description,
      full_description: p.fullDescription ?? "", benefits: p.benefits ?? "", image: p.image, image_path: p.imagePath ?? null,
      free_shipping: p.freeShipping, published: p.published ?? true } : { ...blank });
    setFile(null); setFormError("");
  };
  const refresh = async () => { await Promise.all([queryClient.invalidateQueries({ queryKey: ["admin-products"] }), queryClient.invalidateQueries({ queryKey: ["catalog"] })]); };
  const cleanup = async (path: string) => {
    const { error } = await supabase.storage.from("product-images").remove([path]);
    if (error) { setOrphanPath(path); toast.warning("Produk tersimpan, tetapi gambar lama belum terhapus."); }
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault(); if (!editing) return;
    setBusy(true); setFormError("");
    let uploaded: string | null = null;
    let saved = false;
    try {
      let values = { ...editing };
      if (file) {
        validateImage(file);
        const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
        uploaded = `${crypto.randomUUID()}.${extensions[file.type]}`;
        const { error } = await supabase.storage.from("product-images").upload(uploaded, file, { contentType: file.type, upsert: false });
        if (error) throw new Error("Gambar gagal diunggah.");
        values = { ...values, image: uploaded, image_path: uploaded };
      }
      const parsed = productInput.safeParse(values);
      if (!parsed.success) throw new Error("Lengkapi nama, kategori, harga, stok, dan gambar yang valid.");
      await save({ data: parsed.data }); saved = true;
      if (uploaded && editing.image_path) await cleanup(editing.image_path);
      setEditing(null); setFile(null); toast.success("Produk berhasil disimpan.");
      await refresh();
    } catch (error) {
      if (uploaded && !saved) await cleanup(uploaded);
      setFormError(error instanceof Error ? error.message : "Produk gagal disimpan.");
    } finally { setBusy(false); }
  };
  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      const result = await remove({ data: { id: deleting.id } });
      if (!result.imageRemoved && deleting.imagePath) setOrphanPath(deleting.imagePath);
      toast.success("Produk berhasil dihapus."); setDeleting(null); await refresh();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Gagal menghapus produk."); }
    finally { setBusy(false); }
  };
  const products = data?.products ?? [];
  const results = products.filter((p) => `${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase()));
  return <main className="min-h-screen bg-background">
    <header className="border-b bg-ink text-paper">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5">
        <Link to="/" className="font-display text-2xl text-lime">CoerIna<span className="ml-3 font-mono text-xs text-mint">/ ADMIN</span></Link>
        <AccountControl />
      </div>
    </header>
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Button asChild variant="link" className="mb-5 px-0"><Link to="/"><ArrowLeft /> Kembali ke toko</Link></Button>
      {isPending ? <p role="status">Memeriksa akses…</p> : error ? <div role="alert"><p>Dashboard tidak dapat dimuat.</p><Button variant="outline" onClick={() => refetch()} className="mt-4"><RefreshCw /> Coba lagi</Button></div>
      : !data?.allowed ? <div className="border-t py-12"><h1 className="font-display text-3xl">Akses ditolak.</h1><p className="mt-4 text-muted-foreground">Akun ini tidak memiliki izin admin CoerIna.</p></div>
      : <>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-6">
          <div><p className="mb-2 flex items-center gap-2 font-mono text-xs uppercase text-muted-foreground"><ShieldCheck className="h-4 w-4" />{data.profile?.display_name || "Admin toko"}</p><h1 className="font-display text-3xl">Produk toko</h1></div>
          <Button variant="secondary" onClick={() => startEdit()}><Plus /> Tambah produk</Button>
        </div>
        <div className="grid grid-cols-3 divide-x border-b py-6">
          {[["Total produk", products.length], ["Tampil di toko", products.filter((p) => p.published).length], ["Kategori", CATEGORIES.length]].map(([label, count]) => <div key={label} className="px-3 first:pl-0"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-2 font-display text-3xl">{count}</p></div>)}
        </div>
        <div className="my-6 flex items-center gap-3"><Search className="h-5 w-5" /><Input aria-label="Cari produk admin" placeholder="Cari nama atau kategori…" value={query} onChange={(e) => setQuery(e.target.value)} className="max-w-md" /><Button variant="ghost" size="icon" title="Muat ulang" aria-label="Muat ulang" onClick={() => refetch()}><RefreshCw /></Button></div>
        {orphanPath && <div role="alert" className="mb-5 flex flex-wrap items-center gap-3 border border-destructive p-3 text-sm"><span>Gambar yang tidak digunakan belum terhapus.</span><Button variant="outline" disabled={busy} onClick={async () => { const { error } = await supabase.storage.from("product-images").remove([orphanPath]); if (!error) setOrphanPath(null); else toast.error("Gambar belum dapat dihapus."); }}>Coba hapus gambar</Button></div>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm"><thead className="border-y bg-muted"><tr>{["Produk", "Kategori", "Harga", "Stok", "Status", ""].map((h) => <th key={h} className="px-3 py-3 font-medium">{h}</th>)}</tr></thead><tbody>
            {results.map((p) => <tr key={p.id} className="border-b"><td className="px-3 py-3"><div className="flex items-center gap-3"><img src={p.image} alt={p.name} className="h-14 w-11 rounded border object-cover" /><span className="max-w-xs font-medium">{p.name}</span></div></td><td className="px-3 py-3">{p.category}</td><td className="whitespace-nowrap px-3 py-3">{formatRp(p.price)}</td><td className="px-3 py-3">{p.stock ?? "—"}</td><td className="px-3 py-3"><span className={p.published ? "text-foreground" : "text-muted-foreground"}>{p.published ? "Tampil" : "Disembunyikan"}</span></td><td className="px-3 py-3"><div className="flex gap-1"><Button variant="ghost" size="icon" title={`Edit ${p.name}`} aria-label={`Edit ${p.name}`} onClick={() => startEdit(p)}><Pencil /></Button><Button variant="ghost" size="icon" className="text-destructive" title={`Hapus ${p.name}`} aria-label={`Hapus ${p.name}`} onClick={() => setDeleting(p)}><Trash2 /></Button></div></td></tr>)}
          </tbody></table>
        </div>
        {!results.length && <p className="py-12 text-center text-muted-foreground"><Package className="mx-auto mb-3" />Tidak ada produk.</p>}
      </>}
    </div>
    <Dialog open={!!editing} onOpenChange={(open) => { if (!open && !busy) setEditing(null); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"><DialogHeader><DialogTitle>{editing?.id ? "Edit produk" : "Tambah produk"}</DialogTitle></DialogHeader>
        {editing && <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm">Nama produk<Input required maxLength={200} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="mt-1" /></label>
          <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm">Kategori<select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value as ProductInput['category'] })} className="mt-1 h-9 w-full rounded-md border bg-background px-3">{CATEGORIES.map((c) => <option key={c.name}>{c.name}</option>)}</select></label><label className="text-sm">Harga (Rp)<Input type="number" required min={0} step={1} value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} className="mt-1" /></label></div>
          <label className="block text-sm">Stok<Input type="number" min={0} step={1} placeholder="Belum ditentukan" value={editing.stock ?? ""} onChange={(e) => setEditing({ ...editing, stock: e.target.value === "" ? null : Number(e.target.value) })} className="mt-1" /></label>
          <label className="block text-sm">Deskripsi singkat<Textarea maxLength={1000} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="mt-1" /></label>
          <label className="block text-sm">Deskripsi lengkap<Textarea maxLength={10000} value={editing.full_description} onChange={(e) => setEditing({ ...editing, full_description: e.target.value })} className="mt-1 min-h-24" /></label>
          <label className="block text-sm">Manfaat<Textarea maxLength={5000} value={editing.benefits} onChange={(e) => setEditing({ ...editing, benefits: e.target.value })} className="mt-1" /></label>
          <div className="flex items-start gap-3">{editing.image && <img src={editing.image} alt="Gambar produk saat ini" className="h-20 w-16 rounded border object-cover" />}<label className="min-w-0 flex-1 text-sm"><span className="flex items-center gap-2"><ImagePlus className="h-4 w-4" />Gambar produk · JPEG / PNG / WebP · maks. 5 MB</span><Input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} className="mt-2" onChange={(e) => { const selected = e.target.files?.[0]; if (!selected) { setFile(null); return; } try { validateImage(selected); setFile(selected); setFormError(""); } catch (error) { setFile(null); e.target.value = ""; setFormError(error instanceof Error ? error.message : "Gambar tidak valid."); } }} /></label></div>
          <div className="flex flex-wrap gap-5 text-sm"><label className="flex items-center gap-2"><input type="checkbox" checked={editing.free_shipping} onChange={(e) => setEditing({ ...editing, free_shipping: e.target.checked })} />Gratis ongkir</label><label className="flex items-center gap-2"><input type="checkbox" checked={editing.published} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} />Tampilkan di katalog</label></div>
          {formError && <p role="alert" className="text-sm text-destructive">{formError}</p>}
          <div className="flex justify-end gap-2 border-t pt-4"><Button type="button" variant="outline" disabled={busy} onClick={() => setEditing(null)}><X /> Batal</Button><Button type="submit" variant="secondary" disabled={busy}><Save />{busy ? "Menyimpan…" : "Simpan produk"}</Button></div>
        </form>}
      </DialogContent>
    </Dialog>
    <AlertDialog open={!!deleting} onOpenChange={(open) => { if (!open && !busy) setDeleting(null); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Hapus produk?</AlertDialogTitle><AlertDialogDescription>{deleting?.name} akan dihapus dari toko, beserta gambar unggahannya. Tindakan ini tidak dapat dibatalkan.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><Button variant="outline" disabled={busy} onClick={() => setDeleting(null)}>Batal</Button><Button variant="destructive" disabled={busy} onClick={confirmDelete}><Trash2 />{busy ? "Menghapus…" : "Hapus produk"}</Button></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </main>;
}