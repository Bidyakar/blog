"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { AsteriskIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  getAdminPosts,
  deletePost,
  togglePostStatus,
  getCategories,
} from "@/lib/api";
import { PostListItem, CategoryItem } from "@/types/api";

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<PostListItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchPosts = useCallback(async () => {
    setIsLoading(true);
    setActionError(null);
    try {
      const res = await getAdminPosts({
        search: search.trim() || undefined,
        category: categoryFilter !== "ALL" ? categoryFilter : undefined,
        status: statusFilter !== "all" ? statusFilter : undefined,
        limit: 150,
      });
      setPosts(res.items);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load dispatches";
      setActionError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [search, categoryFilter, statusFilter]);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch((err) => console.error("Failed to load categories:", err));
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => {
      fetchPosts();
    }, 250);
    return () => clearTimeout(handler);
  }, [fetchPosts]);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to permanently delete: "${title}"? This action cannot be reversed.`)) {
      return;
    }

    setDeletingId(id);
    setActionError(null);

    try {
      await deletePost(id);
      setPosts((prev) => prev.filter((p) => p.id !== id));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete dispatch";
      setActionError(msg);
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleStatus = async (id: string) => {
    setTogglingId(id);
    setActionError(null);
    try {
      const updated = await togglePostStatus(id);
      setPosts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: updated.status } : p))
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to toggle status";
      setActionError(msg);
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#D1CDC3]">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <AsteriskIcon className="text-[#141414]" size={14} />
            <span className="text-xs font-semibold tracking-wider text-[#141414] uppercase">
              DISPATCHES REGISTRY
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#141414] uppercase tracking-tight">
            Manage Dispatches ({posts.length})
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={fetchPosts} variant="outline" size="md">
            Refresh
          </Button>
          <Button href="/admin/posts/new" variant="primary" size="md">
            + Compose New Dispatch
          </Button>
        </div>
      </div>

      {actionError && (
        <div className="p-4 border border-[#A62626] bg-[#FDF2F2] font-mono text-xs text-[#A62626] rounded-lg">
          {actionError}
        </div>
      )}

      {/* Filters Bar */}
      <div className="border border-[#D1CDC3] bg-[#EAE7E0] p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-lg">
        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-1 font-medium">
            Search Keyword
          </label>
          <Input
            placeholder="Search by title, excerpt, tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-[#F3F1EC]"
          />
        </div>

        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-1 font-medium">
            Taxonomy Category
          </label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full bg-[#F3F1EC] border border-[#D1CDC3] p-2.5 text-xs font-mono uppercase text-[#141414] focus:outline-none focus:border-[#141414]"
          >
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-1 font-medium">
            Publication Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-[#F3F1EC] border border-[#D1CDC3] p-2.5 text-xs font-mono uppercase text-[#141414] focus:outline-none focus:border-[#141414]"
          >
            <option value="all">All (Published & Draft)</option>
            <option value="published">Published Only</option>
            <option value="draft">Drafts Only</option>
          </select>
        </div>
      </div>

      {/* Posts Table */}
      <div className="border border-[#D1CDC3] bg-[#EAE7E0] p-6 sm:p-8 rounded-lg">
        {isLoading ? (
          <div className="py-16 text-center font-mono text-xs uppercase tracking-widest text-[#78746B]">
            Querying Registry Records...
          </div>
        ) : posts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-sm">
              <thead>
                <tr className="border-b border-[#D1CDC3] font-mono text-[11px] uppercase tracking-wider text-[#78746B]">
                  <th className="pb-3 pr-4">Title</th>
                  <th className="pb-3 px-4">Status</th>
                  <th className="pb-3 px-4">Category</th>
                  <th className="pb-3 px-4">Author</th>
                  <th className="pb-3 px-4">Date</th>
                  <th className="pb-3 pl-4 text-right">Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D1CDC3]">
                {posts.map((post) => {
                  const isPublished = post.status !== "draft";
                  return (
                    <tr key={post.id} className="hover:bg-[#E0DDD5] transition-colors">
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-2">
                          <Link
                            href={isPublished ? `/blog/${post.slug}` : `/admin/posts/${post.id}/edit`}
                            target={isPublished ? "_blank" : undefined}
                            className="font-serif text-base text-[#141414] hover:underline"
                          >
                            {post.title}
                          </Link>
                          {post.featured && (
                            <span className="font-mono text-[10px] uppercase bg-[#141414] text-[#F3F1EC] px-1.5 py-0.5 rounded-sm">
                              Featured
                            </span>
                          )}
                        </div>
                        <p className="font-mono text-[11px] text-[#78746B] mt-0.5">
                          slug: /{post.slug}
                        </p>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 border ${
                            isPublished
                              ? "bg-[#EAE7E0] border-[#141414] text-[#141414]"
                              : "bg-[#F3F1EC] border-[#A62626] text-[#A62626]"
                          }`}
                        >
                          {isPublished ? "PUBLISHED" : "DRAFT"}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-mono text-xs text-[#57534D]">
                        {post.category}
                      </td>
                      <td className="py-4 px-4 font-mono text-xs text-[#57534D]">
                        {post.author.name}
                      </td>
                      <td className="py-4 px-4 font-mono text-xs text-[#78746B] whitespace-nowrap">
                        {post.date}
                      </td>
                      <td className="py-4 pl-4 text-right space-x-3 whitespace-nowrap">
                        <button
                          onClick={() => handleToggleStatus(post.id)}
                          disabled={togglingId === post.id}
                          className="font-mono text-xs text-[#57534D] hover:text-[#141414] underline underline-offset-4 cursor-pointer disabled:opacity-50"
                        >
                          {togglingId === post.id
                            ? "Updating..."
                            : isPublished
                            ? "Revert to Draft"
                            : "Publish Live"}
                        </button>
                        <Link
                          href={`/admin/posts/${post.id}/edit`}
                          className="font-mono text-xs text-[#141414] underline underline-offset-4 hover:text-black"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(post.id, post.title)}
                          disabled={deletingId === post.id}
                          className="font-mono text-xs text-[#A62626] underline underline-offset-4 hover:text-red-800 cursor-pointer disabled:opacity-50"
                        >
                          {deletingId === post.id ? "Deleting..." : "Delete"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center">
            <p className="font-mono text-xs uppercase tracking-widest text-[#78746B] mb-4">
              No dispatches matching filter criteria.
            </p>
            <Button href="/admin/posts/new" variant="primary" size="sm">
              Create New Dispatch
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
