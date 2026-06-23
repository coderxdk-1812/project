"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getProducts() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      category:categories(*),
      variants:product_variants(*, images:product_images(*)),
      images:product_images(*)
    `
    )
    .eq("is_active", true)
    .order("display_order");

  if (error) throw error;
  return data;
}

export async function getProductBySlug(slug: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      category:categories(*),
      variants:product_variants(
        *,
        images:product_images(*)
      ),
      images:product_images(*)
    `
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (error) return null;
  return data;
}

export async function getAllProductsAdmin() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      category:categories(*),
      variants:product_variants(*, images:product_images(*)),
      images:product_images(*)
    `
    )
    .order("display_order");

  if (error) throw error;
  return data;
}

export async function createProduct(formData: FormData) {
  const supabase = await createClient();

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const price = parseFloat(formData.get("price") as string);
  const category_id = formData.get("category_id") as string;
  const is_active = formData.get("is_active") === "true";
  const display_order = parseInt(formData.get("display_order") as string) || 0;

  const slug = name
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const { data, error } = await supabase
    .from("products")
    .insert({
      name,
      slug,
      description,
      price,
      category_id: category_id || null,
      is_active,
      display_order,
    })
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/admin/products");
  revalidatePath("/");
  return data;
}

export async function updateProduct(id: string, formData: FormData) {
  const supabase = await createClient();

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const price = parseFloat(formData.get("price") as string);
  const category_id = formData.get("category_id") as string;
  const is_active = formData.get("is_active") === "true";
  const display_order = parseInt(formData.get("display_order") as string) || 0;

  const slug = name
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const { data, error } = await supabase
    .from("products")
    .update({
      name,
      slug,
      description,
      price,
      category_id: category_id || null,
      is_active,
      display_order,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/admin/products");
  revalidatePath("/");
  return data;
}

export async function deleteProduct(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/admin/products");
  revalidatePath("/");
}