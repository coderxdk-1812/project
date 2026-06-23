"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Product, ProductVariant, ProductImage } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { StockBadge } from "./stock-badge";

interface ProductCardProps {
  product: Product & {
    variants: (ProductVariant & { images: ProductImage[] })[];
    images: ProductImage[];
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const firstVariant = product.variants?.[0];
  const [activeVariant, setActiveVariant] = useState<ProductVariant & { images: ProductImage[] } | null>(
    firstVariant || null
  );

  const getVariantImage = (variant: typeof activeVariant) => {
    if (!variant) return null;
    const variantImg = variant.images?.find((i) => i.variant_id === variant.id);
    if (variantImg) return variantImg.public_url;
    const primary = product.images?.find((i) => i.is_primary);
    if (primary) return primary.public_url;
    return product.images?.[0]?.public_url || null;
  };

  const imageUrl = getVariantImage(activeVariant);
  const availableColours = product.variants?.filter((v) => v.is_active) || [];

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-border hover:shadow-xl transition-all duration-500 hover:-translate-y-1">
      {/* Image */}
      <Link href={`/collections/${product.slug}`} className="block">
        <div className="aspect-square bg-muted relative overflow-hidden">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700 variant-image loaded"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-champagne/20 mx-auto mb-3 flex items-center justify-center">
                  <span className="text-2xl">✿</span>
                </div>
                <p className="text-xs text-muted-foreground font-body">No image</p>
              </div>
            </div>
          )}
          {/* Colour dots overlay */}
          {availableColours.length > 1 && (
            <div className="absolute bottom-3 left-3 flex gap-1.5">
              {availableColours.slice(0, 5).map((v) => (
                <button
                  key={v.id}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveVariant(v as any);
                  }}
                  className={`w-5 h-5 rounded-full border-2 transition-all ${
                    activeVariant?.id === v.id
                      ? "border-champagne scale-110"
                      : "border-white/60"
                  }`}
                  style={{ backgroundColor: v.colour_hex || "#D4AF7A" }}
                  title={v.colour_name}
                />
              ))}
            </div>
          )}
        </div>
      </Link>

      {/* Info */}
      <div className="p-5">
        <Link href={`/collections/${product.slug}`}>
          <h3 className="font-serif text-lg text-foreground mb-1 hover:text-champagne-600 transition-colors">
            {product.name}
          </h3>
        </Link>
        <p className="text-champagne-600 font-body font-semibold text-base mb-3">
          {formatPrice(product.price)}
        </p>

        {/* Colours */}
        <div className="mb-4">
          <p className="text-xs text-muted-foreground font-body uppercase tracking-widest mb-2">
            Available Colours
          </p>
          <div className="flex flex-wrap gap-1.5">
            {availableColours.map((v) => (
              <button
                key={v.id}
                onClick={() => setActiveVariant(v as any)}
                className={`text-xs font-body px-2.5 py-1 rounded-full border transition-all ${
                  activeVariant?.id === v.id
                    ? "border-champagne bg-champagne/10 text-champagne-700"
                    : "border-border hover:border-champagne/50 text-muted-foreground"
                } ${v.stock === 0 ? "opacity-40 cursor-not-allowed line-through" : ""}`}
                disabled={v.stock === 0}
              >
                {v.colour_name}
              </button>
            ))}
          </div>
        </div>

        {activeVariant && (
          <div className="mb-4">
            <StockBadge stock={activeVariant.stock} />
          </div>
        )}

        <Link
          href={`/collections/${product.slug}`}
          className="block w-full text-center py-2.5 rounded-xl border border-champagne text-champagne-600 hover:bg-champagne hover:text-white transition-all duration-300 text-sm font-body tracking-widest uppercase"
        >
          View Collection
        </Link>
      </div>
    </div>
  );
}