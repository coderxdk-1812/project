"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { Product, ProductVariant, ProductImage } from "@/lib/types";
import {
  createVariant,
  updateVariant,
  deleteVariant,
  uploadVariantImage,
  deleteVariantImage,
} from "@/lib/actions/variants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { StockBadge } from "@/components/product/stock-badge";
import { Plus, Trash2, Upload, X, Edit2, Check, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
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

type VariantWithImages = ProductVariant & { images: ProductImage[] };

interface VariantManagerProps {
  product: Product & {
    variants: VariantWithImages[];
  };
}

export function VariantManager({ product }: VariantManagerProps) {
  const { toast } = useToast();
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const [addForm, setAddForm] = useState({
    colour_name: "",
    colour_hex: "#D4AF7A",
    stock: 0,
    is_active: true,
    display_order: 0,
  });

  async function handleAddVariant() {
    setLoading("add");
    try {
      const fd = new FormData();
      fd.set("product_id", product.id);
      fd.set("colour_name", addForm.colour_name);
      fd.set("colour_hex", addForm.colour_hex);
      fd.set("stock", String(addForm.stock));
      fd.set("is_active", String(addForm.is_active));
      fd.set("display_order", String(addForm.display_order));
      await createVariant(fd);
      toast({ title: "Variant added" });
      setShowAddForm(false);
      setAddForm({ colour_name: "", colour_hex: "#D4AF7A", stock: 0, is_active: true, display_order: 0 });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(null);
    }
  }

  async function handleDeleteVariant(id: string) {
    setLoading(id);
    try {
      await deleteVariant(id);
      toast({ title: "Variant deleted" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(null);
    }
  }

  async function handleImageUpload(variantId: string, file: File) {
    setUploadingId(variantId);
    try {
      await uploadVariantImage(variantId, product.id, file, true);
      toast({ title: "Image uploaded" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setUploadingId(null);
    }
  }

  async function handleImageDelete(imageId: string, storagePath: string) {
    try {
      await deleteVariantImage(imageId, storagePath);
      toast({ title: "Image deleted" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  }

  const variants: VariantWithImages[] = (product.variants || []).map((v) => ({
    ...v,
    images: v.images ?? [],
  }));

  return (
    <div className="bg-white rounded-2xl border border-border">
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div>
          <h2 className="text-xl font-serif">Colour Variants</h2>
          <p className="text-sm font-body text-muted-foreground mt-0.5">
            Manage colours, stock, and images
          </p>
        </div>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-champagne hover:bg-champagne-600 text-white gap-2 font-body"
          size="sm"
        >
          <Plus className="w-4 h-4" />
          Add Colour
        </Button>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <div className="p-6 border-b border-border bg-muted/30">
          <h3 className="text-sm font-body font-medium mb-4">New Colour Variant</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="col-span-2 space-y-1">
              <Label className="font-body text-xs">Colour Name *</Label>
              <Input
                value={addForm.colour_name}
                onChange={(e) => setAddForm((f) => ({ ...f, colour_name: e.target.value }))}
                placeholder="Ivory Gold"
                className="font-body text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="font-body text-xs">Hex Colour</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={addForm.colour_hex}
                  onChange={(e) => setAddForm((f) => ({ ...f, colour_hex: e.target.value }))}
                  className="w-10 h-9 rounded border border-input cursor-pointer"
                />
                <Input
                  value={addForm.colour_hex}
                  onChange={(e) => setAddForm((f) => ({ ...f, colour_hex: e.target.value }))}
                  className="font-body text-sm flex-1"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="font-body text-xs">Initial Stock</Label>
              <Input
                type="number"
                min="0"
                value={addForm.stock}
                onChange={(e) =>
                  setAddForm((f) => ({ ...f, stock: parseInt(e.target.value) || 0 }))
                }
                className="font-body text-sm"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch
                checked={addForm.is_active}
                onCheckedChange={(v) => setAddForm((f) => ({ ...f, is_active: v }))}
              />
              <Label className="font-body text-xs">Active</Label>
            </div>
            <Button
              onClick={handleAddVariant}
              disabled={!addForm.colour_name || loading === "add"}
              size="sm"
              className="bg-champagne hover:bg-champagne-600 text-white font-body"
            >
              {loading === "add" && (
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
              )}
              Save Variant
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAddForm(false)}
              className="font-body"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Variant List */}
      <div className="divide-y divide-border">
        {variants.length === 0 && (
          <div className="p-8 text-center">
            <p className="text-muted-foreground font-body text-sm">
              No variants yet. Add a colour to get started.
            </p>
          </div>
        )}
        {variants.map((variant) => (
          <VariantRow
            key={variant.id}
            variant={variant}
            productId={product.id}
            loading={loading}
            uploadingId={uploadingId}
            onDelete={handleDeleteVariant}
            onImageUpload={handleImageUpload}
            onImageDelete={handleImageDelete}
            fileInputRefs={fileInputRefs}
          />
        ))}
      </div>
    </div>
  );
}

interface VariantRowProps {
  variant: VariantWithImages;
  productId: string;
  loading: string | null;
  uploadingId: string | null;
  onDelete: (id: string) => void;
  onImageUpload: (variantId: string, file: File) => void;
  onImageDelete: (imageId: string, storagePath: string) => void;
  fileInputRefs: React.MutableRefObject<Record<string, HTMLInputElement | null>>;
}

function VariantRow({
  variant,
  productId,
  loading,
  uploadingId,
  onDelete,
  onImageUpload,
  onImageDelete,
  fileInputRefs,
}: VariantRowProps) {
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    colour_name: variant.colour_name,
    colour_hex: variant.colour_hex || "#D4AF7A",
    stock: variant.stock,
    is_active: variant.is_active,
    display_order: variant.display_order,
  });
  const [saving, setSaving] = useState(false);

  const variantImage = variant.images.find((i) => i.variant_id === variant.id);

  async function handleSave() {
    setSaving(true);
    try {
      const fd = new FormData();
      fd.set("colour_name", form.colour_name);
      fd.set("colour_hex", form.colour_hex);
      fd.set("stock", String(form.stock));
      fd.set("is_active", String(form.is_active));
      fd.set("display_order", String(form.display_order));
      await updateVariant(variant.id, fd);
      toast({ title: "Variant saved" });
      setEditing(false);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-5 flex items-start gap-5">
      {/* Image */}
      <div className="flex-shrink-0">
        <div className="w-20 h-20 rounded-xl overflow-hidden border border-border bg-muted relative">
          {variantImage ? (
            <>
              <Image
                src={variantImage.public_url}
                alt={variant.colour_name}
                fill
                className="object-cover"
              />
              <button
                onClick={() =>
                  onImageDelete(variantImage.id, variantImage.storage_path)
                }
                className="absolute top-1 right-1 bg-destructive text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
            </>
          ) : (
            <div
              className="w-full h-full flex items-center justify-center"
              style={{ backgroundColor: variant.colour_hex || "#F8F4E8" }}
            />
          )}
        </div>
        <input
          ref={(el) => {
            fileInputRefs.current[variant.id] = el;
          }}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onImageUpload(variant.id, file);
          }}
        />
        <button
          onClick={() => fileInputRefs.current[variant.id]?.click()}
          disabled={uploadingId === variant.id}
          className="mt-1.5 w-full text-xs font-body text-muted-foreground hover:text-foreground transition-colors flex items-center justify-center gap-1"
        >
          {uploadingId === variant.id ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <Upload className="w-3 h-3" />
          )}
          {variantImage ? "Replace" : "Upload"}
        </button>
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        {editing ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="font-body text-xs">Colour Name</Label>
                <Input
                  value={form.colour_name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, colour_name: e.target.value }))
                  }
                  className="font-body text-sm h-8"
                />
              </div>
              <div className="space-y-1">
                <Label className="font-body text-xs">Stock</Label>
                <Input
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      stock: parseInt(e.target.value) || 0,
                    }))
                  }
                  className="font-body text-sm h-8"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.colour_hex}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, colour_hex: e.target.value }))
                  }
                  className="w-8 h-8 rounded border border-input cursor-pointer"
                />
                <Input
                  value={form.colour_hex}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, colour_hex: e.target.value }))
                  }
                  className="font-body text-sm h-8 w-28"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <Switch
                  checked={form.is_active}
                  onCheckedChange={(v) =>
                    setForm((f) => ({ ...f, is_active: v }))
                  }
                />
                <Label className="font-body text-xs">Active</Label>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={handleSave}
                disabled={saving}
                className="h-7 bg-champagne hover:bg-champagne-600 text-white font-body text-xs"
              >
                {saving ? (
                  <Loader2 className="w-3 h-3 animate-spin mr-1" />
                ) : (
                  <Check className="w-3 h-3 mr-1" />
                )}
                Save
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setEditing(false)}
                className="h-7 font-body text-xs"
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className="w-3.5 h-3.5 rounded-full border border-border flex-shrink-0"
                style={{ backgroundColor: variant.colour_hex || "#D4AF7A" }}
              />
              <p className="font-body font-medium text-sm text-foreground">
                {variant.colour_name}
              </p>
              {!variant.is_active && (
                <span className="text-xs font-body text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                  Hidden
                </span>
              )}
            </div>
            <StockBadge stock={variant.stock} />
          </div>
        )}
      </div>

      {/* Actions */}
      {!editing && (
        <div className="flex items-center gap-1 flex-shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setEditing(true)}
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                disabled={loading === variant.id}
                className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
              >
                {loading === variant.id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="font-serif">
                  Delete Variant?
                </AlertDialogTitle>
                <AlertDialogDescription className="font-body">
                  Delete &ldquo;{variant.colour_name}&rdquo;? This will also
                  remove its image.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="font-body">Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => onDelete(variant.id)}
                  className="bg-destructive hover:bg-destructive/90 font-body"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </div>
  );
}
