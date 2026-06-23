import { getAllProductsAdmin } from "@/lib/actions/products";
import { InventoryManager } from "@/components/admin/inventory-manager";

export default async function AdminInventoryPage() {
  const products = await getAllProductsAdmin();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-serif">Inventory</h1>
        <p className="text-muted-foreground font-body mt-1">
          Manage stock levels
        </p>
      </div>
      <InventoryManager products={products as any} />
    </div>
  );
}