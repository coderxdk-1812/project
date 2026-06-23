"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getCategories() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("display_order");
  if (error) throw error;
  return data;
}

export async function getAllCategoriesAdmin() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("display_order");
  if (error) throw error;
  return data;
}

export async function createCategory(formData: FormData) {
  const supabase = await createClient();
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const display_order =
    parseInt(formData.get("display_order") as string) || 0;
  const is_active = formData.get("is_active") === "true";

  const slug = name
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const { data, error } = await supabase
    .from("categories")
    .insert({ name, slug, description, display_order, is_active })
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/admin/categories");
  revalidatePath("/");
  return data;
}

export async function updateCategory(id: string, formData: FormData) {
  const supabase = await createClient();
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const display_order =
    parseInt(formData.get("display_order") as string) || 0;
  const is_active = formData.get("is_active") === "true";

  const slug = name
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const { data, error } = await supabase
    .from("categories")
    .update({ name, slug, description, display_order, is_active })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/admin/categories");
  revalidatePath("/");
  return data;
}

export async function deleteCategory(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/admin/categories");
  revalidatePath("/");
}