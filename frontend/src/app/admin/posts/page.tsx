"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AsteriskIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { getPosts, deletePost } from "@/lib/api";
import { PostListItem } from "@/types/api";

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<PostListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchPosts = async () => {
    setIsLoading(true);
    try {
      const res = await getPosts({ limit: 100 });
      setPosts(res.items);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load dispatches";
      setActionError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    getPosts({ limit: 100 })
      .then((res) => {
        if (!ignore) {
          setPosts(res.items);
          setIsLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!ignore) {
          const msg = err instanceof Error ? err.message : "Failed to load dispatches";
          setActionError(msg);
          setIsLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to permanently delete: "${title}"?`)) {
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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#D1CDC3]">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <AsteriskIcon className="text-[#141414]" size={14} />
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#141414] font-medium">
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
        <div className="p-4 border border-[#A62626] bg-[#FDF2F2] font-mono text-xs text-[#A62626]">
          {actionError}
        </div>
      )}

      {/* Posts Table */}
      <div className="border border-[#D1CDC3] bg-[#EAE7E0] p-6 sm:p-8">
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
                  <th className="pb-3 px-4">Category</th>
                  <th className="pb-3 px-4">Author</th>
                  <th className="pb-3 px-4">Date</th>
                  <th className="pb-3 pl-4 text-right">Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D1CDC3]">
                {posts.map((post) => (
                  <tr key={post.id} className="hover:bg-[#E0DDD5] transition-colors">
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/blog/${post.slug}`}
                          target="_blank"
                          className="font-serif text-base text-[#141414] hover:underline"
                        >
                          {post.title}
                        </Link>
                        {post.featured && (
                          <span className="font-mono text-[10px] uppercase bg-[#141414] text-[#F3F1EC] px-1.5 py-0.5">
                            Featured
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-[11px] text-[#78746B] mt-0.5">
                        slug: /{post.slug}
                      </p>
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-[#57534D]">
                      {post.category}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-[#57534D]">
                      {post.author.name}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-[#78746B]">
                      {post.date}
                    </td>
                    <td className="py-4 pl-4 text-right space-x-3 whitespace-nowrap">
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
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center">
            <p className="font-mono text-xs uppercase tracking-widest text-[#78746B] mb-4">
              No dispatches currently registered.
            </p>
            <Button href="/admin/posts/new" variant="primary" size="sm">
              Create the First Dispatch
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
