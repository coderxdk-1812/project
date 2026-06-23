import { getAllCategoriesAdmin } from "@/lib/actions/categories";
import { ProductForm } from "@/components/admin/product-form";

export default async function NewProductPage() {
  const categories = await getAllCategoriesAdmin();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-serif">New Product</h1>
        <p className="text-muted-foreground font-body mt-1">
          Create a new product listing
        </p>
      </div>
      <ProductForm categories={categories as any} />
    </div>
  );
}