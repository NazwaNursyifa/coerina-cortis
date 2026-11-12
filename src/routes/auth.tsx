import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, LogIn, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { AFTER_LOGIN_KEY } from "@/lib/shop-config";
export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [
    { title: "Login Google — CoerIna" }, { name: "description", content: "Masuk dengan Google untuk mengakses akun CoerIna." },
    { property: "og:title", content: "Login Google — CoerIna" }, { property: "og:description", content: "Akses akun dan pengelolaan toko CoerIna." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }), component: AuthPage,
});
function AuthPage() {
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!ready || !user) return;
    const next = sessionStorage.getItem(AFTER_LOGIN_KEY);
    sessionStorage.removeItem(AFTER_LOGIN_KEY);
    void navigate({ to: next === "/checkout" ? "/checkout" : "/akun", replace: true });
  }, [ready, user, navigate]);
  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    if (params.has("error")) setError("Login Google tidak berhasil. Silakan coba lagi.");
  }, []);
  const login = async () => {
    setBusy(true); setError("");
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth` } });
    if (error) { setError("Login Google tidak berhasil. Silakan coba lagi."); setBusy(false); }
  };
  return <main className="min-h-screen bg-background">
    <header className="border-b bg-ink px-6 py-5 text-paper"><Link to="/" className="flex w-fit items-center gap-2 font-display text-xl text-lime">CoerIna <Sparkles /></Link></header>
    <div className="mx-auto max-w-md px-6 py-24">
      <p className="mb-3 font-mono text-xs uppercase text-muted-foreground">CoerIna / Akun</p>
      <h1 className="font-display text-3xl">Selamat datang.</h1>
      <p className="mt-2 text-sm text-muted-foreground">Masuk dengan akun Gmail untuk checkout dan menyimpan alamat pengirimanmu.</p>
      <Button onClick={login} disabled={busy || !ready} variant="secondary" size="lg" className="mt-8 w-full"><LogIn />{busy ? "Menghubungkan…" : "Masuk dengan Gmail"}</Button>
      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
      <Button variant="link" asChild className="mt-6 px-0"><Link to="/"><ArrowLeft /> Kembali ke toko</Link></Button>
    </div>
  </main>;
}