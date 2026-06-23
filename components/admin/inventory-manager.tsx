"use client";

import { useState } from "react";
import { Product, ProductVariant } from "@/lib/types";
import { updateVariantStock } from "@/lib/actions/variants";
import { formatPrice } from "@/lib/utils";
import { StockBadge } from "@/components/product/stock-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Minus, Plus, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type ProductWithVariants = Product & {
  variants: ProductVariant[];
};

interface InventoryManagerProps {
  products: ProductWithVariants[];
}

export function InventoryManager({ products }: InventoryManagerProps) {
  const { toast } = useToast();
  const [updating, setUpdating] = useState<string | null>(null);
  const [stockEdits, setStockEdits] = useState<Record<string, number>>({});

  const getStock = (variantId: string, currentStock: number) =>
    stockEdits[variantId] !== undefined ? stockEdits[variantId] : currentStock;

  async function handleAdjust(variantId: string, newStock: number) {
    if (newStock < 0) return;
    setUpdating(variantId);
    try {
      await updateVariantStock(variantId, newStock);
      setStockEdits((prev) => ({ ...prev, [variantId]: newStock }));
      toast({ title: "Stock updated" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setUpdating(null);
    }
  }

  async function handleDirectEdit(variantId: string) {
    const newStock = stockEdits[variantId];
    if (newStock === undefined || newStock < 0) return;
    setUpdating(variantId);
    try {
      await updateVariantStock(variantId, newStock);
      toast({ title: "Stock updated" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setUpdating(null);
    }
  }

  const allVariants = products.flatMap((p) =>
    (p.variants || []).map((v) => ({ ...v, product: p }))
  );

  const totalStock = allVariants.reduce(
    (sum, v) => sum + getStock(v.id, v.stock),
    0
  );
  const soldOutCount = allVariants.filter(
    (v) => getStock(v.id, v.stock) === 0
  ).length;
  const lowStockCount = allVariants.filter((v) => {
    const s = getStock(v.id, v.stock);
    return s > 0 && s <= 3;
  }).length;

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-border p-5">
          <p className="text-3xl font-serif text-foreground">{totalStock}</p>
          <p className="text-sm font-body text-foreground/80 font-medium mt-1">Total Units</p>
          <p className="text-xs font-body text-muted-foreground">across all variants</p>
        </div>
        <div className={`rounded-2xl border p-5 ${lowStockCount > 0 ? "bg-amber-50/60 border-amber-200" : "bg-white border-border"}`}>
          <p className={`text-3xl font-serif ${lowStockCount > 0 ? "text-amber-700" : "text-foreground"}`}>{lowStockCount}</p>
          <p className="text-sm font-body text-foreground/80 font-medium mt-1">Low Stock</p>
          <p className="text-xs font-body text-muted-foreground">3 or fewer remaining</p>
        </div>
        <div className={`rounded-2xl border p-5 ${soldOutCount > 0 ? "bg-red-50/60 border-red-200" : "bg-white border-border"}`}>
          <p className={`text-3xl font-serif ${soldOutCount > 0 ? "text-destructive" : "text-foreground"}`}>{soldOutCount}</p>
          <p className="text-sm font-body text-foreground/80 font-medium mt-1">Sold Out</p>
          <p className="text-xs font-body text-muted-foreground">variants at zero</p>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-2xl border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="font-serif text-lg">Stock Levels</h2>
          <p className="text-sm font-body text-muted-foreground mt-0.5">
            Adjust inventory for each colour variant
          </p>
        </div>

        {products.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-muted-foreground font-body">No products found.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {products.map((product) => (
              <div key={product.id}>
                <div className="px-6 py-3 bg-muted/40">
                  <div className="flex items-baseline gap-3">
                    <h3 className="font-body font-semibold text-sm text-foreground">
                      {product.name}
                    </h3>
                    <span className="text-xs font-body text-muted-foreground">
                      {formatPrice(product.price)}
                    </span>
                  </div>
                </div>

                {(!product.variants || product.variants.length === 0) ? (
                  <div className="px-6 py-4">
                    <p className="text-sm font-body text-muted-foreground italic">
                      No variants
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-border/50">
                    {product.variants.map((variant) => {
                      const currentStock = getStock(variant.id, variant.stock);
                      const isUpdating = updating === variant.id;

                      return (
                        <div
                          key={variant.id}
                          className="px-6 py-4 flex items-center gap-4"
                        >
                          {/* Colour swatch + name */}
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <span
                              className="w-5 h-5 rounded-full border border-border flex-shrink-0"
                              style={{ backgroundColor: variant.colour_hex || "#D4AF7A" }}
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-body font-medium text-foreground truncate">
                                {variant.colour_name}
                              </p>
                              {!variant.is_active && (
                                <p className="text-xs font-body text-muted-foreground">Hidden</p>
                              )}
                            </div>
                          </div>

                          {/* Stock badge */}
                          <div className="hidden sm:block w-28">
                            <StockBadge stock={currentStock} />
                          </div>

                          {/* Controls */}
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 w-8 p-0 rounded-lg"
                              disabled={isUpdating || currentStock <= 0}
                              onClick={() =>
                                handleAdjust(variant.id, currentStock - 1)
                              }
                            >
                              <Minus className="w-3 h-3" />
                            </Button>

                            <div className="relative">
                              <Input
                                type="number"
                                min="0"
                                value={stockEdits[variant.id] !== undefined ? stockEdits[variant.id] : variant.stock}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value);
                                  if (!isNaN(val) && val >= 0) {
                                    setStockEdits((prev) => ({
                                      ...prev,
                                      [variant.id]: val,
                                    }));
                                  }
                                }}
                                onBlur={() => {
                                  if (
                                    stockEdits[variant.id] !== undefined &&
                                    stockEdits[variant.id] !== variant.stock
                                  ) {
                                    handleDirectEdit(variant.id);
                                  }
                                }}
                                className="w-16 h-8 text-center font-body text-sm px-2"
                              />
                              {isUpdating && (
                                <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-xl">
                                  <Loader2 className="w-3 h-3 animate-spin text-champagne" />
                                </div>
                              )}
                            </div>

                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 w-8 p-0 rounded-lg"
                              disabled={isUpdating}
                              onClick={() =>
                                handleAdjust(variant.id, currentStock + 1)
                              }
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
