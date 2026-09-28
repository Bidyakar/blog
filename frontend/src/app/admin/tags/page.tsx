"use client";

import React, { useEffect, useState, useCallback } from "react";
import { AsteriskIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getTags, createTag, updateTag, deleteTag } from "@/lib/api";
import { TagItem } from "@/types/api";

export default function AdminTagsPage() {
  const [tags, setTags] = useState<TagItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [editingTag, setEditingTag] = useState<TagItem | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadTags = useCallback(async () => {
    try {
      const res = await getTags({ cache: "no-store" });
      setTags(res);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load tags";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTags();
  }, [loadTags]);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingTag) {
      setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, ""));
    }
  };

  const handleStartEdit = (tag: TagItem) => {
    setEditingTag(tag);
    setName(tag.name);
    setSlug(tag.slug);
    setErrorMessage(null);
    setSuccessMessage(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingTag(null);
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
      if (editingTag) {
        await updateTag(editingTag.id, {
          name: name.trim(),
          slug: slug.trim().toLowerCase(),
        });
        setSuccessMessage(`Tag "${name}" updated successfully.`);
      } else {
        await createTag({ name: name.trim(), slug: slug.trim().toLowerCase() });
        setSuccessMessage(`Tag "${name}" registered successfully.`);
      }

      handleCancelEdit();
      await loadTags();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to process tag";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number, tagName: string) => {
    if (!confirm(`Are you sure you want to delete tag: "#${tagName}"?`)) {
      return;
    }

    setDeletingId(id);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await deleteTag(id);
      setSuccessMessage(`Tag "${tagName}" deleted.`);
      setTags((prev) => prev.filter((t) => t.id !== id));
      if (editingTag?.id === id) {
        handleCancelEdit();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete tag";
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
            INDEXING CONTROL
          </span>
        </div>
        <h1 className="font-serif text-3xl font-normal text-[#141414] uppercase tracking-tight">
          Manage Tags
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

      {/* Create / Edit Tag Card */}
      <div className="border border-[#D1CDC3] bg-[#EAE7E0] p-6 sm:p-8 rounded-lg">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#D1CDC3]">
          <h2 className="text-xs font-semibold tracking-wider text-[#141414] uppercase">
            {editingTag ? `EDIT TAG: #${editingTag.name}` : "REGISTER NEW TAG"}
          </h2>
          {editingTag && (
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
              Tag Name *
            </label>
            <Input
              required
              placeholder="e.g. Resilience"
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
              placeholder="e.g. resilience"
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
              {isSubmitting ? "Processing..." : editingTag ? "Save Tag" : "+ Add Tag"}
            </Button>
            {editingTag && (
              <Button type="button" variant="outline" size="md" onClick={handleCancelEdit}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </div>

      {/* Registered Tags Table */}
      <div className="border border-[#D1CDC3] bg-[#EAE7E0] p-6 sm:p-8 rounded-lg">
        <h2 className="text-xs font-semibold tracking-wider text-[#141414] uppercase mb-4">
          REGISTERED TAGS ({tags.length})
        </h2>

        {isLoading ? (
          <div className="py-8 text-center font-mono text-xs uppercase tracking-widest text-[#78746B]">
            Querying Tag Index...
          </div>
        ) : tags.length > 0 ? (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2 pb-4 border-b border-[#D1CDC3]">
              {tags.map((tag) => (
                <span
                  key={tag.id}
                  className="font-mono text-xs uppercase px-3 py-1.5 border border-[#D1CDC3] bg-[#F3F1EC] text-[#141414] flex items-center gap-2"
                >
                  <span>#{tag.name}</span>
                  <span className="text-[10px] text-[#78746B]">({tag.slug})</span>
                </span>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans text-sm">
                <thead>
                  <tr className="border-b border-[#D1CDC3] font-mono text-[11px] uppercase tracking-wider text-[#78746B]">
                    <th className="pb-3 pr-4">ID</th>
                    <th className="pb-3 px-4">Tag Name</th>
                    <th className="pb-3 px-4">Slug Identifier</th>
                    <th className="pb-3 pl-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D1CDC3]">
                  {tags.map((tag) => (
                    <tr key={tag.id} className="hover:bg-[#E0DDD5] transition-colors">
                      <td className="py-3 pr-4 font-mono text-xs text-[#78746B]">
                        #{tag.id}
                      </td>
                      <td className="py-3 px-4 font-serif text-base text-[#141414] font-medium">
                        #{tag.name}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#57534D]">
                        {tag.slug}
                      </td>
                      <td className="py-3 pl-4 text-right whitespace-nowrap space-x-3">
                        <button
                          onClick={() => handleStartEdit(tag)}
                          className="font-mono text-xs text-[#141414] underline underline-offset-4 hover:text-black cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(tag.id, tag.name)}
                          disabled={deletingId === tag.id}
                          className="font-mono text-xs text-[#A62626] underline underline-offset-4 hover:text-red-800 cursor-pointer disabled:opacity-50"
                        >
                          {deletingId === tag.id ? "Deleting..." : "Delete"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center text-xs font-mono text-[#78746B]">
            No tags registered.
          </div>
        )}
      </div>
    </div>
  );
}
