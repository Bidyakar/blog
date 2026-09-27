"use client";

import React, { useEffect, useState } from "react";
import { AsteriskIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCategories, createCategory } from "@/lib/api";
import { CategoryItem } from "@/types/api";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadCategories = async () => {
    try {
      const res = await getCategories({ cache: "no-store" });
      setCategories(res);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load categories";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    getCategories({ cache: "no-store" })
      .then((res) => {
        if (!ignore) {
          setCategories(res);
          setIsLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!ignore) {
          const msg = err instanceof Error ? err.message : "Failed to load categories";
          setErrorMessage(msg);
          setIsLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, ""));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await createCategory({ name: name.trim().toUpperCase(), slug: slug.trim() });
      setName("");
      setSlug("");
      setSuccessMessage("Category registered successfully.");
      await loadCategories();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to register category";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="pb-6 border-b border-[#D1CDC3]">
        <div className="flex items-center gap-2 mb-2">
          <AsteriskIcon className="text-[#141414]" size={14} />
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#141414] font-medium">
            TAXONOMY CONTROL
          </span>
        </div>
        <h1 className="font-serif text-3xl font-normal text-[#141414] uppercase tracking-tight">
          Manage Categories
        </h1>
      </div>

      {/* Create New Category Card */}
      <div className="border border-[#D1CDC3] bg-[#EAE7E0] p-6 sm:p-8">
        <h2 className="font-mono text-xs uppercase tracking-widest text-[#141414] font-semibold mb-4">
          REGISTER NEW CATEGORY
        </h2>

        {errorMessage && (
          <div className="mb-4 p-3 border border-[#A62626] bg-[#FDF2F2] font-mono text-xs text-[#A62626]">
            {errorMessage}
          </div>
        )}
        {successMessage && (
          <div className="mb-4 p-3 border border-[#141414] bg-[#EAE7E0] font-mono text-xs text-[#141414]">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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

          <div className="flex items-end">
            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full cursor-pointer"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Registering..." : "+ Add Category"}
            </Button>
          </div>
        </form>
      </div>

      {/* Category List Table */}
      <div className="border border-[#D1CDC3] bg-[#EAE7E0] p-6 sm:p-8">
        <h2 className="font-mono text-xs uppercase tracking-widest text-[#141414] font-semibold mb-4">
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
                  <th className="pb-3 pl-4 text-right">Published Dispatches</th>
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
                    <td className="py-3 pl-4 text-right font-mono text-xs font-semibold text-[#141414]">
                      {cat.postCount ?? 0}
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
