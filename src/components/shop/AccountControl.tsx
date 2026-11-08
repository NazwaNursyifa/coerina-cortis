import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogIn, LogOut, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
export function AccountControl() {
  const { user, ready } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const logout = async () => {
    await queryClient.cancelQueries(); queryClient.clear();
    const { error } = await supabase.auth.signOut();
    if (error) { toast.error("Logout gagal. Coba lagi."); return; }
    await navigate({ to: "/auth", replace: true });
  };
  if (!ready) return <span className="h-9 w-9" />;
  return <div className="flex shrink-0 gap-1">
    <Button variant="outline" size="icon" asChild title={user ? "Akun" : "Login dengan Google"}><Link to={user ? "/admin" : "/auth"} aria-label={user ? "Akun" : "Login dengan Google"}>{user ? <UserRound /> : <LogIn />}</Link></Button>
    {user && <Button variant="ghost" size="icon" title="Logout" aria-label="Logout" onClick={logout}><LogOut /></Button>}
  </div>;
}