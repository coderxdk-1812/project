"use client";

import { useState } from "react";
import { Category } from "@/lib/types";
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/lib/actions/categories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit2, Trash2, Check, X, Loader2 } from "lucide-react";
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

interface CategoryManagerProps {
  categories: Category[];
}

export function CategoryManager({ categories }: CategoryManagerProps) {
  const { toast } = useToast();
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [addForm, setAddForm] = useState({
    name: "",
    description: "",
    display_order: 0,
    is_active: true,
  });
  const [editForms, setEditForms] = useState<Record<string, any>>({});

  async function handleAdd() {
    setLoading("add");
    try {
      const fd = new FormData();
      fd.set("name", addForm.name);
      fd.set("description", addForm.description);
      fd.set("display_order", String(addForm.display_order));
      fd.set("is_active", String(addForm.is_active));
      await createCategory(fd);
      toast({ title: "Category created" });
      setShowAdd(false);
      setAddForm({ name: "", description: "", display_order: 0, is_active: true });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(null);
    }
  }

  async function handleEdit(id: string) {
    setLoading(id);
    try {
      const form = editForms[id];
      const fd = new FormData();
      fd.set("name", form.name);
      fd.set("description", form.description || "");
      fd.set("display_order", String(form.display_order));
      fd.set("is_active", String(form.is_active));
      await updateCategory(id, fd);
      toast({ title: "Category updated" });
      setEditingId(null);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(null);
    }
  }

  async function handleDelete(id: string) {
    setLoading(id + "_del");
    try {
      await deleteCategory(id);
      toast({ title: "Category deleted" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          onClick={() => setShowAdd(!showAdd)}
          className="bg-champagne hover:bg-champagne-600 text-white gap-2 font-body"
        >
          <Plus className="w-4 h-4" /> Add Category
        </Button>
      </div>

      {showAdd && (
        <div className="bg-white rounded-2xl border border-border p-6">
          <h3 className="font-serif text-lg mb-4">New Category</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="space-y-2">
              <Label className="font-body text-sm">Name *</Label>
              <Input
                value={addForm.name}
                onChange={(e) => setAddForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Hair Clips"
                className="font-body"
              />
            </div>
            <div className="space-y-2">
              <Label className="font-body text-sm">Display Order</Label>
              <Input
                type="number"
                value={addForm.display_order}
                onChange={(e) =>
                  setAddForm((f) => ({
                    ...f,
                    display_order: parseInt(e.target.value) || 0,
                  }))
                }
                className="font-body"
              />
            </div>
            <div className="col-span-2 space-y-2">
              <Label className="font-body text-sm">Description</Label>
              <Input
                value={addForm.description}
                onChange={(e) =>
                  setAddForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="Category description"
                className="font-body"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch
                checked={addForm.is_active}
                onCheckedChange={(v) => setAddForm((f) => ({ ...f, is_active: v }))}
              />
              <Label className="font-body text-sm">Active</Label>
            </div>
            <Button
              onClick={handleAdd}
              disabled={!addForm.name || loading === "add"}
              className="bg-champagne hover:bg-champagne-600 text-white font-body"
              size="sm"
            >
              {loading === "add" && (
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
              )}
              Create
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAdd(false)}
              className="font-body"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-border overflow-hidden">
        {categories.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-muted-foreground font-body">No categories yet.</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-6 py-4 text-xs font-body tracking-widest uppercase text-muted-foreground">
                  Name
                </th>
                <th className="text-left px-6 py-4 text-xs font-body tracking-widest uppercase text-muted-foreground hidden md:table-cell">
                  Slug
                </th>
                <th className="text-left px-6 py-4 text-xs font-body tracking-widest uppercase text-muted-foreground">
                  Order
                </th>
                <th className="text-left px-6 py-4 text-xs font-body tracking-widest uppercase text-muted-foreground">
                  Status
                </th>
                <th className="px-6 py-4" />
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr
                  key={cat.id}
                  className="border-b border-border last:border-0 hover:bg-muted/20"
                >
                  {editingId === cat.id ? (
                    <td colSpan={5} className="px-6 py-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                        <div className="col-span-2">
                          <Input
                            value={editForms[cat.id]?.name || ""}
                            onChange={(e) =>
                              setEditForms((f) => ({
                                ...f,
                                [cat.id]: { ...f[cat.id], name: e.target.value },
                              }))
                            }
                            className="font-body text-sm"
                          />
                        </div>
                        <Input
                          type="number"
                          value={editForms[cat.id]?.display_order ?? 0}
                          onChange={(e) =>
                            setEditForms((f) => ({
                              ...f,
                              [cat.id]: {
                                ...f[cat.id],
                                display_order: parseInt(e.target.value) || 0,
                              },
                            }))
                          }
                          className="font-body text-sm"
                        />
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={editForms[cat.id]?.is_active ?? true}
                            onCheckedChange={(v) =>
                              setEditForms((f) => ({
                                ...f,
                                [cat.id]: { ...f[cat.id], is_active: v },
                              }))
                            }
                          />
                          <Label className="font-body text-xs">Active</Label>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleEdit(cat.id)}
                          disabled={loading === cat.id}
                          className="h-8 bg-champagne hover:bg-champagne-600 text-white font-body text-xs"
                        >
                          {loading === cat.id ? (
                            <Loader2 className="w-3 h-3 animate-spin mr-1" />
                          ) : (
                            <Check className="w-3 h-3 mr-1" />
                          )}
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingId(null)}
                          className="h-8 font-body text-xs"
                        >
                          <X className="w-3 h-3 mr-1" /> Cancel
                        </Button>
                      </div>
                    </td>
                  ) : (
                    <>
                      <td className="px-6 py-4">
                        <p className="font-body text-sm font-medium">{cat.name}</p>
                        {cat.description && (
                          <p className="text-xs text-muted-foreground font-body mt-0.5">
                            {cat.description}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        <p className="text-xs font-body text-muted-foreground">
                          {cat.slug}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-body text-muted-foreground">
                          {cat.display_order}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        {cat.is_active ? (
                          <span className="text-xs font-body text-green-700 bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
                            Active
                          </span>
                        ) : (
                          <span className="text-xs font-body text-muted-foreground bg-muted px-2 py-0.5 rounded-full border border-border">
                            Hidden
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingId(cat.id);
                              setEditForms((f) => ({
                                ...f,
                                [cat.id]: {
                                  name: cat.name,
                                  description: cat.description || "",
                                  display_order: cat.display_order,
                                  is_active: cat.is_active,
                                },
                              }));
                            }}
                            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={loading === cat.id + "_del"}
                                className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                              >
                                {loading === cat.id + "_del" ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="w-3.5 h-3.5" />
                                )}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle className="font-serif">
                                  Delete Category?
                                </AlertDialogTitle>
                                <AlertDialogDescription className="font-body">
                                  Delete &ldquo;{cat.name}&rdquo;? Products in this
                                  category will not be deleted but will become
                                  uncategorised.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="font-body">
                                  Cancel
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(cat.id)}
                                  className="bg-destructive hover:bg-destructive/90 font-body"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
