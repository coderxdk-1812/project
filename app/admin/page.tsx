import { createClient } from "@/lib/supabase/server";
import { getAllProductsAdmin } from "@/lib/actions/products";
import { getAllCategoriesAdmin } from "@/lib/actions/categories";
import { DashboardStats } from "@/components/admin/dashboard-stats";

export default async function AdminDashboard() {
  const [products, categories] = await Promise.all([
    getAllProductsAdmin(),
    getAllCategoriesAdmin(),
  ]);

  const totalProducts = products?.length || 0;
  const activeProducts = products?.filter((p) => p.is_active).length || 0;
  const totalVariants =
    products?.reduce((sum, p) => sum + (p.variants?.length || 0), 0) || 0;
  const lowStockVariants =
    products?.reduce((sum, p) => {
      const low = (p.variants || []).filter(
        (v: any) => v.stock > 0 && v.stock <= 3
      ).length;
      return sum + low;
    }, 0) || 0;
  const soldOutVariants =
    products?.reduce((sum, p) => {
      const out = (p.variants || []).filter((v: any) => v.stock === 0).length;
      return sum + out;
    }, 0) || 0;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-serif text-foreground">Dashboard</h1>
        <p className="text-muted-foreground font-body mt-1">
          Overview of your catalogue
        </p>
      </div>
      <DashboardStats
        totalProducts={totalProducts}
        activeProducts={activeProducts}
        totalVariants={totalVariants}
        lowStockVariants={lowStockVariants}
        soldOutVariants={soldOutVariants}
        totalCategories={categories?.length || 0}
      />
    </div>
  );
}