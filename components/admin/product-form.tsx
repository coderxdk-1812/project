"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Product, Category } from "@/lib/types";
import { createProduct, updateProduct } from "@/lib/actions/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ProductFormProps {
  product?: Product & { category?: Category | null };
  categories: Category[];
}

export function ProductForm({ product, categories }: ProductFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [isActive, setIsActive] = useState(product?.is_active ?? true);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    formData.set("is_active", isActive.toString());

    try {
      if (product) {
        await updateProduct(product.id, formData);
        toast({ title: "Product updated" });
      } else {
        const newProduct = await createProduct(formData);
        toast({ title: "Product created" });
        router.push(`/admin/products/${newProduct.id}`);
        return;
      }
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-border p-6">
      <form onSubmit={handleSubmit} className="space-y-5 max-w-xl">
        <div className="space-y-2">
          <Label htmlFor="name" className="font-body text-sm">
            Product Name *
          </Label>
          <Input
            id="name"
            name="name"
            required
            defaultValue={product?.name}
            placeholder="Aurora Bloom Clip Collection"
            className="font-body"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description" className="font-body text-sm">
            Description
          </Label>
          <textarea
            id="description"
            name="description"
            defaultValue={product?.description || ""}
            rows={4}
            placeholder="Product description..."
            className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm font-body ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="price" className="font-body text-sm">
              Price (₹) *
            </Label>
            <Input
              id="price"
              name="price"
              type="number"
              step="0.01"
              required
              defaultValue={product?.price}
              placeholder="150"
              className="font-body"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="display_order" className="font-body text-sm">
              Display Order
            </Label>
            <Input
              id="display_order"
              name="display_order"
              type="number"
              defaultValue={product?.display_order ?? 0}
              className="font-body"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="category_id" className="font-body text-sm">
            Category
          </Label>
          <select
            id="category_id"
            name="category_id"
            defaultValue={product?.category_id || ""}
            className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm font-body ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">No category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-3">
          <Switch
            id="is_active"
            checked={isActive}
            onCheckedChange={setIsActive}
          />
          <Label htmlFor="is_active" className="font-body text-sm cursor-pointer">
            {isActive ? "Active (visible on site)" : "Hidden"}
          </Label>
        </div>
        <div className="flex gap-3 pt-2">
          <Button
            type="submit"
            disabled={loading}
            className="bg-champagne hover:bg-champagne-600 text-white font-body"
          >
            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {product ? "Save Changes" : "Create Product"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.back()}
            className="font-body"
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}