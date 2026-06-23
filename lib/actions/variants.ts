"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

export async function createVariant(formData: FormData) {
  const supabase = await createClient();

  const product_id = formData.get("product_id") as string;
  const colour_name = formData.get("colour_name") as string;
  const colour_hex = formData.get("colour_hex") as string;
  const stock = parseInt(formData.get("stock") as string) || 0;
  const is_active = formData.get("is_active") === "true";
  const display_order =
    parseInt(formData.get("display_order") as string) || 0;

  const { data, error } = await supabase
    .from("product_variants")
    .insert({
      product_id,
      colour_name,
      colour_hex: colour_hex || null,
      stock,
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

export async function updateVariant(id: string, formData: FormData) {
  const supabase = await createClient();

  const colour_name = formData.get("colour_name") as string;
  const colour_hex = formData.get("colour_hex") as string;
  const stock = parseInt(formData.get("stock") as string) || 0;
  const is_active = formData.get("is_active") === "true";
  const display_order =
    parseInt(formData.get("display_order") as string) || 0;

  const { data, error } = await supabase
    .from("product_variants")
    .update({
      colour_name,
      colour_hex: colour_hex || null,
      stock,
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

export async function updateVariantStock(id: string, stock: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("product_variants")
    .update({ stock })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/admin/inventory");
  revalidatePath("/");
  return data;
}

export async function deleteVariant(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("product_variants")
    .delete()
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/admin/products");
  revalidatePath("/");
}

export async function uploadVariantImage(
  variantId: string,
  productId: string,
  file: File,
  isPrimary: boolean = false
) {
  const adminClient = createAdminClient();
  const supabase = await createClient();

  const fileExt = file.name.split(".").pop();
  const fileName = `${productId}/${variantId}/${Date.now()}.${fileExt}`;

  const { error: uploadError } = await adminClient.storage
    .from("product-images")
    .upload(fileName, file, { upsert: true });

  if (uploadError) throw uploadError;

  const { data: urlData } = adminClient.storage
    .from("product-images")
    .getPublicUrl(fileName);

  const { data, error } = await supabase
    .from("product_images")
    .insert({
      product_id: productId,
      variant_id: variantId,
      storage_path: fileName,
      public_url: urlData.publicUrl,
      is_primary: isPrimary,
      display_order: 0,
    })
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/admin/products");
  revalidatePath("/");
  return data;
}

export async function deleteVariantImage(imageId: string, storagePath: string) {
  const adminClient = createAdminClient();
  const supabase = await createClient();

  await adminClient.storage.from("product-images").remove([storagePath]);

  const { error } = await supabase
    .from("product_images")
    .delete()
    .eq("id", imageId);

  if (error) throw error;
  revalidatePath("/admin/products");
  revalidatePath("/");
}