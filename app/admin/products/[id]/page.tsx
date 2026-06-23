import { notFound } from "next/navigation";
import Link from "next/link";
import { getAllCategoriesAdmin } from "@/lib/actions/categories";
import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/components/admin/product-form";
import { VariantManager } from "@/components/admin/variant-manager";
import { ChevronLeft } from "lucide-react";

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

async function getProductAdmin(id: string) {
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
    .eq("id", id)
    .single();

  if (error) return null;
  return data;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;

  const [product, categories] = await Promise.all([
    getProductAdmin(id),
    getAllCategoriesAdmin(),
  ]);

  if (!product) notFound();

  return (
    <div>
      <div className="mb-8">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-sm font-body text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Products
        </Link>
        <h1 className="text-3xl font-serif">{product.name}</h1>
        <p className="text-muted-foreground font-body mt-1">
          Edit product details and manage colour variants
        </p>
      </div>

      <div className="space-y-6">
        <ProductForm product={product as any} categories={categories as any} />
        <VariantManager product={product as any} />
      </div>
    </div>
  );
}
