import { getAllCategoriesAdmin } from "@/lib/actions/categories";
import { CategoryManager } from "@/components/admin/category-manager";

export default async function AdminCategoriesPage() {
  const categories = await getAllCategoriesAdmin();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-serif">Categories</h1>
        <p className="text-muted-foreground font-body mt-1">
          Manage product categories
        </p>
      </div>
      <CategoryManager categories={categories as any} />
    </div>
  );
}