import Link from "next/link";
import { getAllProductsAdmin } from "@/lib/actions/products";
import { getAllCategoriesAdmin } from "@/lib/actions/categories";
import { AdminProductList } from "@/components/admin/product-list";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    getAllProductsAdmin(),
    getAllCategoriesAdmin(),
  ]);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-serif">Products</h1>
          <p className="text-muted-foreground font-body mt-1">
            Manage your catalogue
          </p>
        </div>
        <Link href="/admin/products/new">
          <Button className="bg-champagne hover:bg-champagne-600 text-white gap-2">
            <Plus className="w-4 h-4" />
            Add Product
          </Button>
        </Link>
      </div>
      <AdminProductList products={products as any} categories={categories as any} />
    </div>
  );
}