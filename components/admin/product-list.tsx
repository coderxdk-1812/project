"use client";

import { useState } from "react";
import Link from "next/link";
import { Product, Category } from "@/lib/types";
import { deleteProduct } from "@/lib/actions/products";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, Eye, EyeOff } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

interface AdminProductListProps {
  products: (Product & { variants: any[]; category: Category | null })[];
  categories: Category[];
}

export function AdminProductList({ products, categories }: AdminProductListProps) {
  const { toast } = useToast();
  const [deleting, setDeleting] = useState<string | null>(null);

  async function handleDelete(id: string) {
    setDeleting(id);
    try {
      await deleteProduct(id);
      toast({ title: "Product deleted" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setDeleting(null);
    }
  }

  if (!products?.length) {
    return (
      <div className="bg-white rounded-2xl border border-border p-12 text-center">
        <p className="text-muted-foreground font-body">No products yet.</p>
        <Link href="/admin/products/new">
          <Button className="mt-4 bg-champagne hover:bg-champagne-600 text-white">
            Add your first product
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-border overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left px-6 py-4 text-xs font-body tracking-widest uppercase text-muted-foreground">
              Product
            </th>
            <th className="text-left px-6 py-4 text-xs font-body tracking-widest uppercase text-muted-foreground hidden md:table-cell">
              Category
            </th>
            <th className="text-left px-6 py-4 text-xs font-body tracking-widest uppercase text-muted-foreground">
              Price
            </th>
            <th className="text-left px-6 py-4 text-xs font-body tracking-widest uppercase text-muted-foreground hidden lg:table-cell">
              Variants
            </th>
            <th className="text-left px-6 py-4 text-xs font-body tracking-widest uppercase text-muted-foreground">
              Status
            </th>
            <th className="px-6 py-4" />
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
              <td className="px-6 py-4">
                <p className="font-body font-medium text-foreground text-sm">
                  {product.name}
                </p>
                <p className="text-xs text-muted-foreground font-body mt-0.5">
                  {product.slug}
                </p>
              </td>
              <td className="px-6 py-4 hidden md:table-cell">
                <span className="text-sm font-body text-muted-foreground">
                  {product.category?.name || "—"}
                </span>
              </td>
              <td className="px-6 py-4">
                <span className="text-sm font-body font-medium text-champagne-700">
                  {formatPrice(product.price)}
                </span>
              </td>
              <td className="px-6 py-4 hidden lg:table-cell">
                <span className="text-sm font-body text-muted-foreground">
                  {product.variants?.length || 0} colours
                </span>
              </td>
              <td className="px-6 py-4">
                {product.is_active ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-body text-green-700 bg-green-50 px-2.5 py-1 rounded-full border border-green-200">
                    <Eye className="w-3 h-3" /> Active
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-body text-muted-foreground bg-muted px-2.5 py-1 rounded-full border border-border">
                    <EyeOff className="w-3 h-3" /> Hidden
                  </span>
                )}
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2 justify-end">
                  <Link href={`/admin/products/${product.id}`}>
                    <Button variant="ghost" size="sm" className="gap-1 font-body text-xs">
                      <Edit className="w-3.5 h-3.5" /> Edit
                    </Button>
                  </Link>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1 font-body text-xs text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle className="font-serif">
                          Delete Product?
                        </AlertDialogTitle>
                        <AlertDialogDescription className="font-body">
                          This will permanently delete "{product.name}" and all
                          its variants and images. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="font-body">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(product.id)}
                          className="bg-destructive hover:bg-destructive/90 font-body"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}