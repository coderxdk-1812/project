"use client";

import { useState } from "react";
import Image from "next/image";
import { Instagram } from "lucide-react";
import { Product, ProductVariant, ProductImage } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { StockBadge } from "./stock-badge";

interface ProductDetailProps {
  product: Product & {
    variants: (ProductVariant & { images: ProductImage[] })[];
    images: ProductImage[];
  };
  settings: Record<string, string>;
}

export function ProductDetail({ product, settings }: ProductDetailProps) {
  const firstVariant = product.variants?.[0] || null;
  const [selectedVariant, setSelectedVariant] = useState<
    (ProductVariant & { images: ProductImage[] }) | null
  >(firstVariant as any);
  const [imageLoading, setImageLoading] = useState(false);

  const instagramUrl =
    settings.instagram_url || "https://instagram.com/luxehairaccessories";

  const getVariantImage = (
    variant: (ProductVariant & { images: ProductImage[] }) | null
  ): string | null => {
    if (variant) {
      const img = variant.images?.find((i) => i.variant_id === variant.id);
      if (img) return img.public_url;
    }
    const primary = product.images?.find((i) => i.is_primary);
    if (primary) return primary.public_url;
    return product.images?.[0]?.public_url || null;
  };

  const handleVariantChange = (
    variant: ProductVariant & { images: ProductImage[] }
  ) => {
    if (variant.id === selectedVariant?.id) return;
    setImageLoading(true);
    setSelectedVariant(variant as any);
    setTimeout(() => setImageLoading(false), 300);
  };

  const currentImage = getVariantImage(selectedVariant);
  const instagramMessage = encodeURIComponent(
    `Hi! I'd like to order: ${product.name}${selectedVariant ? ` - ${selectedVariant.colour_name}` : ""}`
  );
  const dmUrl = `https://ig.me/m/${settings.instagram_username || "luxehairaccessories"}?text=${instagramMessage}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-fade-in">
      {/* Left: Image */}
      <div className="space-y-4">
        <div className="aspect-square bg-muted rounded-2xl overflow-hidden relative">
          {currentImage ? (
            <Image
              src={currentImage}
              alt={`${product.name}${selectedVariant ? ` - ${selectedVariant.colour_name}` : ""}`}
              fill
              className={`object-cover variant-image ${imageLoading ? "loading" : "loaded"}`}
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-6xl mb-4">✿</span>
              <p className="text-muted-foreground font-body text-sm">
                No image available
              </p>
            </div>
          )}
        </div>

        {/* Thumbnail row */}
        {product.variants && product.variants.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-2">
            {product.variants
              .filter((v) => v.is_active)
              .map((v) => {
                const img = getVariantImage(v as any);
                return (
                  <button
                    key={v.id}
                    onClick={() => handleVariantChange(v as any)}
                    className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                      selectedVariant?.id === v.id
                        ? "border-champagne"
                        : "border-border hover:border-champagne/50"
                    }`}
                  >
                    {img ? (
                      <Image
                        src={img}
                        alt={v.colour_name}
                        width={64}
                        height={64}
                        className="object-cover w-full h-full"
                      />
                    ) : (
                      <div
                        className="w-full h-full"
                        style={{ backgroundColor: v.colour_hex || "#F8F4E8" }}
                      />
                    )}
                  </button>
                );
              })}
          </div>
        )}
      </div>

      {/* Right: Details */}
      <div className="flex flex-col">
        <div className="mb-6">
          <p className="text-xs tracking-[0.3em] uppercase text-gold font-body mb-2">
            {product.category?.name || "Collection"}
          </p>
          <h1 className="text-4xl font-serif mb-4 leading-tight">
            {product.name}
          </h1>
          <p className="text-3xl font-body font-light text-champagne-600 mb-6">
            {formatPrice(product.price)}
          </p>
          {product.description && (
            <p className="text-muted-foreground font-body leading-relaxed text-sm">
              {product.description}
            </p>
          )}
        </div>

        <div className="w-full h-px bg-border mb-6" />

        {/* Colour Selector */}
        {product.variants && product.variants.length > 0 && (
          <div className="mb-6">
            <p className="text-xs tracking-[0.3em] uppercase text-foreground/60 font-body mb-3">
              Select Colour
              {selectedVariant && (
                <span className="normal-case tracking-normal ml-2 text-champagne-600 font-medium">
                  — {selectedVariant.colour_name}
                </span>
              )}
            </p>
            <div className="flex flex-wrap gap-3">
              {product.variants
                .filter((v) => v.is_active)
                .map((v) => {
                  const isSoldOut = v.stock === 0;
                  const isSelected = selectedVariant?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      onClick={() => !isSoldOut && handleVariantChange(v as any)}
                      disabled={isSoldOut}
                      className={`relative px-4 py-2.5 rounded-xl border text-sm font-body transition-all duration-200 ${
                        isSelected
                          ? "border-champagne bg-champagne/10 text-champagne-700 shadow-sm"
                          : isSoldOut
                          ? "border-border text-muted-foreground/40 cursor-not-allowed bg-muted/50"
                          : "border-border hover:border-champagne/60 text-foreground hover:bg-muted/50"
                      }`}
                    >
                      {v.colour_hex && (
                        <span
                          className="inline-block w-3 h-3 rounded-full border border-border mr-2 align-middle"
                          style={{ backgroundColor: v.colour_hex }}
                        />
                      )}
                      {v.colour_name}
                      {isSoldOut && (
                        <span className="ml-2 text-xs text-muted-foreground/60">
                          (Out of Stock)
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          </div>
        )}

        {/* Stock */}
        {selectedVariant && (
          <div className="mb-6">
            <StockBadge stock={selectedVariant.stock} size="lg" />
          </div>
        )}

        <div className="w-full h-px bg-border mb-6" />

        {/* Instagram Order */}
        <div className="space-y-4">
          <div className="bg-champagne/10 rounded-xl p-4 border border-champagne/20">
            <p className="text-sm font-body text-foreground/80 text-center leading-relaxed">
              To purchase this item, please{" "}
              <strong>send us a DM on Instagram</strong>. We'll confirm
              availability and arrange delivery.
            </p>
          </div>
          <a
            href={dmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center justify-center gap-3 w-full py-4 rounded-xl font-body font-medium tracking-wider uppercase text-sm transition-all duration-300 ${
              selectedVariant?.stock === 0
                ? "bg-muted text-muted-foreground cursor-not-allowed"
                : "bg-champagne hover:bg-champagne-600 text-white hover:shadow-lg hover:shadow-champagne/20"
            }`}
          >
            <Instagram className="w-5 h-5" />
            Order via Instagram DM
          </a>
          {selectedVariant?.stock === 0 && (
            <p className="text-center text-sm text-muted-foreground font-body">
              This colour is currently sold out. DM us to join the waitlist.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}