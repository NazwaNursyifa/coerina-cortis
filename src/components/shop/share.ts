import { toast } from "sonner";
import type { Product } from "@/lib/products";

export async function shareLink(url: string, title: string) {
  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share({ title, url });
      return;
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    toast.success("Link berhasil disalin!");
  } catch {
    toast.error("Gagal menyalin link");
  }
}

export const shareProduct = (p: Product) =>
  shareLink(`${window.location.origin}/?product=${p.id}`, `${p.name} — CoerIna`);

export const shareStore = () => shareLink(window.location.origin + "/", "CoerIna — Your CORTIS Era Starts Here");
