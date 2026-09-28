"use client";

import React, { useEffect, useState, useCallback } from "react";
import { AsteriskIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCategories, createCategory, updateCategory, deleteCategory } from "@/lib/api";
import { CategoryItem } from "@/types/api";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [editingCat, setEditingCat] = useState<CategoryItem | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadCategories = useCallback(async () => {
    try {
      const res = await getCategories({ cache: "no-store" });
      setCategories(res);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load categories";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingCat) {
      setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, ""));
    }
  };

  const handleStartEdit = (cat: CategoryItem) => {
    setEditingCat(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setErrorMessage(null);
    setSuccessMessage(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingCat(null);
    setName("");
    setSlug("");
    setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      if (editingCat) {
        await updateCategory(editingCat.id, {
          name: name.trim().toUpperCase(),
          slug: slug.trim().toLowerCase(),
        });
        setSuccessMessage(`Category "${name}" updated successfully.`);
      } else {
        await createCategory({
          name: name.trim().toUpperCase(),
          slug: slug.trim().toLowerCase(),
        });
        setSuccessMessage(`Category "${name}" registered successfully.`);
      }

      handleCancelEdit();
      await loadCategories();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to process category";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number, catName: string) => {
    if (!confirm(`Are you sure you want to permanently remove category: "${catName}"?`)) {
      return;
    }

    setDeletingId(id);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await deleteCategory(id);
      setSuccessMessage(`Category "${catName}" deleted.`);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      if (editingCat?.id === id) {
        handleCancelEdit();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete category";
      setErrorMessage(msg);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="pb-6 border-b border-[#D1CDC3]">
        <div className="flex items-center gap-2 mb-2">
          <AsteriskIcon className="text-[#141414]" size={14} />
          <span className="text-xs font-semibold tracking-wider text-[#141414] uppercase">
            TAXONOMY CONTROL
          </span>
        </div>
        <h1 className="font-serif text-3xl font-normal text-[#141414] uppercase tracking-tight">
          Manage Categories
        </h1>
      </div>

      {errorMessage && (
        <div className="p-4 border border-[#A62626] bg-[#FDF2F2] font-mono text-xs text-[#A62626] rounded-lg">
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="p-4 border border-[#141414] bg-[#EAE7E0] font-mono text-xs text-[#141414] rounded-lg">
          {successMessage}
        </div>
      )}

      {/* Form Card */}
      <div className="border border-[#D1CDC3] bg-[#EAE7E0] p-6 sm:p-8 rounded-lg">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#D1CDC3]">
          <h2 className="text-xs font-semibold tracking-wider text-[#141414] uppercase">
            {editingCat ? `EDIT CATEGORY: ${editingCat.name}` : "REGISTER NEW CATEGORY"}
          </h2>
          {editingCat && (
            <button
              onClick={handleCancelEdit}
              className="font-mono text-xs uppercase tracking-wider text-[#57534D] hover:text-[#141414] underline underline-offset-4 cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-1 font-medium">
              Category Name *
            </label>
            <Input
              required
              placeholder="e.g. AESTHETICS"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="bg-[#F3F1EC]"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-1 font-medium">
              Slug Identifier *
            </label>
            <Input
              required
              placeholder="e.g. aesthetics"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="bg-[#F3F1EC]"
              disabled={isSubmitting}
            />
          </div>

          <div className="flex items-end gap-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full cursor-pointer"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Processing..." : editingCat ? "Save Category" : "+ Add Category"}
            </Button>
            {editingCat && (
              <Button type="button" variant="outline" size="md" onClick={handleCancelEdit}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </div>

      {/* Category List Table */}
      <div className="border border-[#D1CDC3] bg-[#EAE7E0] p-6 sm:p-8 rounded-lg">
        <h2 className="text-xs font-semibold tracking-wider text-[#141414] uppercase mb-4">
          REGISTERED CATEGORIES ({categories.length})
        </h2>

        {isLoading ? (
          <div className="py-8 text-center font-mono text-xs uppercase tracking-widest text-[#78746B]">
            Querying Taxonomy Records...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-sm">
              <thead>
                <tr className="border-b border-[#D1CDC3] font-mono text-[11px] uppercase tracking-wider text-[#78746B]">
                  <th className="pb-3 pr-4">ID</th>
                  <th className="pb-3 px-4">Name</th>
                  <th className="pb-3 px-4">Slug</th>
                  <th className="pb-3 px-4 text-center">Dispatches</th>
                  <th className="pb-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D1CDC3]">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-[#E0DDD5] transition-colors">
                    <td className="py-3 pr-4 font-mono text-xs text-[#78746B]">
                      #{cat.id}
                    </td>
                    <td className="py-3 px-4 font-serif text-base text-[#141414] font-medium">
                      {cat.name}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#57534D]">
                      {cat.slug}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-xs font-semibold text-[#141414]">
                      {cat.postCount ?? 0}
                    </td>
                    <td className="py-3 pl-4 text-right whitespace-nowrap space-x-3">
                      <button
                        onClick={() => handleStartEdit(cat)}
                        className="font-mono text-xs text-[#141414] underline underline-offset-4 hover:text-black cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(cat.id, cat.name)}
                        disabled={deletingId === cat.id}
                        className="font-mono text-xs text-[#A62626] underline underline-offset-4 hover:text-red-800 cursor-pointer disabled:opacity-50"
                      >
                        {deletingId === cat.id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
