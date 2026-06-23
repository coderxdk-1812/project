"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getSiteSettings(): Promise<Record<string, string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("site_settings").select("*");
  if (error) return {};
  return Object.fromEntries(
    (data || []).map((s) => [s.key, s.value || ""])
  );
}

export async function updateSiteSetting(key: string, value: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("site_settings")
    .upsert({ key, value }, { onConflict: "key" });
  if (error) throw error;
  revalidatePath("/admin/settings");
  revalidatePath("/");
}

export async function updateSiteSettings(settings: Record<string, string>) {
  const supabase = await createClient();
  const upserts = Object.entries(settings).map(([key, value]) => ({
    key,
    value,
  }));
  const { error } = await supabase
    .from("site_settings")
    .upsert(upserts, { onConflict: "key" });
  if (error) throw error;
  revalidatePath("/admin/settings");
  revalidatePath("/");
}