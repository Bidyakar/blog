"use client";

import React, { useEffect, useState, useCallback } from "react";
import { AsteriskIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAuthors, createAuthor, updateAuthor, deleteAuthor } from "@/lib/api";
import { AuthorItem } from "@/types/api";

export default function AdminAuthorsPage() {
  const [authors, setAuthors] = useState<AuthorItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingAuthor, setEditingAuthor] = useState<AuthorItem | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadAuthors = useCallback(async () => {
    try {
      const res = await getAuthors({ cache: "no-store" });
      setAuthors(res);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load contributors";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAuthors();
  }, [loadAuthors]);

  const resetForm = () => {
    setName("");
    setRole("");
    setBio("");
    setAvatarUrl("");
    setEditingAuthor(null);
  };

  const handleStartEdit = (author: AuthorItem) => {
    setEditingAuthor(author);
    setName(author.name);
    setRole(author.role);
    setBio(author.bio);
    setAvatarUrl(author.avatar || "");
    setErrorMessage(null);
    setSuccessMessage(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim() || !bio.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      if (editingAuthor && editingAuthor.id) {
        await updateAuthor(editingAuthor.id, {
          name: name.trim(),
          role: role.trim(),
          bio: bio.trim(),
          avatar_url: avatarUrl.trim() || undefined,
        });
        setSuccessMessage(`Contributor "${name}" updated successfully.`);
      } else {
        await createAuthor({
          name: name.trim(),
          role: role.trim(),
          bio: bio.trim(),
          avatar_url: avatarUrl.trim() || undefined,
        });
        setSuccessMessage(`Contributor "${name}" registered successfully.`);
      }

      resetForm();
      await loadAuthors();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Operation failed";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, authorName: string) => {
    if (!confirm(`Are you sure you want to remove contributor: "${authorName}"?`)) {
      return;
    }

    setDeletingId(id);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await deleteAuthor(id);
      setSuccessMessage(`Contributor "${authorName}" removed.`);
      setAuthors((prev) => prev.filter((a) => a.id !== id));
      if (editingAuthor?.id === id) {
        resetForm();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete author";
      setErrorMessage(msg);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="pb-6 border-b border-[#D1CDC3]">
        <div className="flex items-center gap-2 mb-2">
          <AsteriskIcon className="text-[#141414]" size={14} />
          <span className="text-xs font-semibold tracking-wider text-[#141414] uppercase">
            CONTRIBUTOR REGISTRY
          </span>
        </div>
        <h1 className="font-serif text-3xl font-normal text-[#141414] uppercase tracking-tight">
          Manage Authors & Contributors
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

      {/* Author Form (Register or Edit) */}
      <div className="border border-[#D1CDC3] bg-[#EAE7E0] p-6 sm:p-8 rounded-lg">
        <div className="flex items-center justify-between pb-3 mb-6 border-b border-[#D1CDC3]">
          <h2 className="text-xs font-semibold tracking-wider text-[#141414] uppercase">
            {editingAuthor ? `EDIT CONTRIBUTOR: ${editingAuthor.name}` : "REGISTER NEW CONTRIBUTOR"}
          </h2>
          {editingAuthor && (
            <button
              onClick={resetForm}
              className="font-mono text-xs uppercase tracking-wider text-[#57534D] hover:text-[#141414] underline underline-offset-4 cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-1 font-medium">
                Full Name *
              </label>
              <Input
                required
                placeholder="e.g. Elena Vance"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-[#F3F1EC]"
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-1 font-medium">
                Editorial Role / Title *
              </label>
              <Input
                required
                placeholder="e.g. Senior Architectural Theorist"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="bg-[#F3F1EC]"
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-1 font-medium">
              Avatar Image URL (Optional)
            </label>
            <Input
              placeholder="e.g. /images/author-elena.jpg"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              className="bg-[#F3F1EC]"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-1 font-medium">
              Biographical Profile *
            </label>
            <textarea
              required
              rows={3}
              placeholder="Succinct bio describing the author's editorial focus, scholarly background, or philosophical alignment..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-[#F3F1EC] border border-[#D1CDC3] p-3 text-sm text-[#141414] placeholder-[#8C877D] font-sans focus:outline-none focus:border-[#141414]"
              disabled={isSubmitting}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              className="cursor-pointer"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Processing..."
                : editingAuthor
                ? "Save Contributor Changes"
                : "+ Register Contributor"}
            </Button>
            {editingAuthor && (
              <Button type="button" variant="outline" size="md" onClick={resetForm}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </div>

      {/* Authors List Table */}
      <div className="border border-[#D1CDC3] bg-[#EAE7E0] p-6 sm:p-8 rounded-lg">
        <h2 className="text-xs font-semibold tracking-wider text-[#141414] uppercase mb-4">
          REGISTERED EDITORIAL CONTRIBUTORS ({authors.length})
        </h2>

        {isLoading ? (
          <div className="py-12 text-center font-mono text-xs uppercase tracking-widest text-[#78746B]">
            Querying Contributor Index...
          </div>
        ) : authors.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-sm">
              <thead>
                <tr className="border-b border-[#D1CDC3] font-mono text-[11px] uppercase tracking-wider text-[#78746B]">
                  <th className="pb-3 pr-4">Contributor</th>
                  <th className="pb-3 px-4">Role</th>
                  <th className="pb-3 px-4">Biography</th>
                  <th className="pb-3 px-4 text-center">Dispatches</th>
                  <th className="pb-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D1CDC3]">
                {authors.map((author) => (
                  <tr key={author.id} className="hover:bg-[#E0DDD5] transition-colors">
                    <td className="py-4 pr-4">
                      <div className="font-serif text-base text-[#141414] font-medium">
                        {author.name}
                      </div>
                      {author.avatar && (
                        <span className="font-mono text-[10px] text-[#78746B]">
                          img: {author.avatar}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-[#57534D]">
                      {author.role}
                    </td>
                    <td className="py-4 px-4 font-sans text-xs text-[#57534D] max-w-xs truncate">
                      {author.bio}
                    </td>
                    <td className="py-4 px-4 text-center font-mono text-xs font-semibold text-[#141414]">
                      {author.postCount ?? 0}
                    </td>
                    <td className="py-4 pl-4 text-right whitespace-nowrap space-x-3">
                      <button
                        onClick={() => handleStartEdit(author)}
                        className="font-mono text-xs text-[#141414] underline underline-offset-4 hover:text-black cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => author.id && handleDelete(author.id, author.name)}
                        disabled={deletingId === author.id}
                        className="font-mono text-xs text-[#A62626] underline underline-offset-4 hover:text-red-800 cursor-pointer disabled:opacity-50"
                      >
                        {deletingId === author.id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-xs font-mono text-[#78746B]">
            No contributors registered yet.
          </div>
        )}
      </div>
    </div>
  );
}
