import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const profileOptions = (userId: string) => queryOptions({
  queryKey: ["profile", userId],
  queryFn: async () => {
    const [{ data, error }, roles] = await Promise.all([
      supabase.from("profiles").select("display_name, avatar_url, phone, address").eq("id", userId).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", userId),
    ]);
    if (error) throw error;
    return {
      name: data?.display_name ?? "", avatar: data?.avatar_url ?? "", phone: data?.phone ?? "", address: data?.address ?? "",
      isAdmin: (roles.data ?? []).some((r) => r.role === "admin"),
    };
  },
});

export async function saveProfile(userId: string, v: { name: string; phone: string; address: string }) {
  const { error } = await supabase.from("profiles")
    .update({ display_name: v.name.trim(), phone: v.phone.trim(), address: v.address.trim() }).eq("id", userId);
  if (error) throw error;
}

export const validPhone = (p: string) => /^(\+62|62|0)8\d{7,12}$/.test(p.replace(/[\s-]/g, ""));
