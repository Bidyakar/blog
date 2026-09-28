"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AsteriskIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import {
  getAdminStats,
  getAdminPosts,
  togglePostStatus,
} from "@/lib/api";
import { PostListItem, AdminStats } from "@/types/api";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats>({
    posts_total: 0,
    posts_published: 0,
    posts_draft: 0,
    categories_count: 0,
    tags_count: 0,
    authors_count: 0,
    subscribers_count: 0,
    messages_count: 0,
  });
  const [recentPosts, setRecentPosts] = useState<PostListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const loadDashboard = async () => {
    try {
      const [statsData, postsRes] = await Promise.all([
        getAdminStats().catch(() => ({
          posts_total: 0,
          posts_published: 0,
          posts_draft: 0,
          categories_count: 0,
          tags_count: 0,
          authors_count: 0,
          subscribers_count: 0,
          messages_count: 0,
        })),
        getAdminPosts({ limit: 6 }).catch(() => ({ items: [], total: 0, limit: 6, offset: 0 })),
      ]);

      setStats(statsData);
      setRecentPosts(postsRes.items);
    } catch (err) {
      console.error("Dashboard data load error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleToggleStatus = async (id: string) => {
    setTogglingId(id);
    try {
      const updated = await togglePostStatus(id);
      setRecentPosts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: updated.status } : p))
      );
      // Refresh stats
      const newStats = await getAdminStats().catch(() => null);
      if (newStats) setStats(newStats);
    } catch (err) {
      console.error("Failed to toggle post status:", err);
    } finally {
      setTogglingId(null);
    }
  };

  const metricCards = [
    { label: "Total Dispatches", value: stats.posts_total, sub: `${stats.posts_published} Live · ${stats.posts_draft} Drafts`, href: "/admin/posts" },
    { label: "Published Dispatches", value: stats.posts_published, sub: "Publicly visible", href: "/admin/posts?status=published" },
    { label: "Draft Dispatches", value: stats.posts_draft, sub: "Pending publication", href: "/admin/posts?status=draft" },
    { label: "Taxonomy Categories", value: stats.categories_count, sub: "Subject sections", href: "/admin/categories" },
    { label: "Indexed Tags", value: stats.tags_count, sub: "Cross-cutting labels", href: "/admin/tags" },
    { label: "Contributors / Authors", value: stats.authors_count, sub: "Active writers", href: "/admin/authors" },
    { label: "Circulation Subscribers", value: stats.subscribers_count, sub: "Sunday dispatch list", href: "/admin/newsletter" },
    { label: "Reader Correspondence", value: stats.messages_count, sub: "Editorial inquiries", href: "/admin/contact" },
  ];

  return (
    <div className="space-y-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#D1CDC3]">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <AsteriskIcon className="text-[#141414]" size={14} />
            <span className="text-xs font-semibold tracking-wider text-[#141414] uppercase">
              EDITORIAL OVERVIEW
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#141414] uppercase tracking-tight">
            Sentinel Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button href="/admin/posts/new" variant="primary" size="md">
            + Compose Dispatch
          </Button>
          <Button href="/admin/authors" variant="outline" size="md">
            + Add Author
          </Button>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metricCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="p-5 border border-[#D1CDC3] bg-[#EAE7E0] hover:border-[#141414] transition-colors block rounded-lg"
          >
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#78746B] block mb-1">
              {card.label}
            </span>
            <span className="font-serif text-3xl sm:text-4xl text-[#141414] block">
              {isLoading ? "—" : card.value}
            </span>
            <span className="font-mono text-[10px] text-[#57534D] uppercase tracking-wide block mt-2">
              {card.sub}
            </span>
          </Link>
        ))}
      </div>

      {/* Recent Dispatches Section */}
      <div className="border border-[#D1CDC3] bg-[#EAE7E0] p-6 sm:p-8 rounded-lg">
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#D1CDC3]">
          <div>
            <span className="text-xs font-semibold tracking-wider text-[#141414] uppercase block">
              RECENT DISPATCHES REGISTRY
            </span>
            <span className="font-mono text-[11px] text-[#78746B] uppercase tracking-wider">
              Showing newest entries across published and draft status
            </span>
          </div>
          <Link
            href="/admin/posts"
            className="font-mono text-xs uppercase tracking-wider text-[#57534D] hover:text-[#141414] underline underline-offset-4"
          >
            Manage All Dispatches →
          </Link>
        </div>

        {recentPosts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-sm">
              <thead>
                <tr className="border-b border-[#D1CDC3] font-mono text-[11px] uppercase tracking-wider text-[#78746B]">
                  <th className="pb-3 pr-4">Title</th>
                  <th className="pb-3 px-4">Status</th>
                  <th className="pb-3 px-4">Category</th>
                  <th className="pb-3 px-4">Author</th>
                  <th className="pb-3 px-4">Date</th>
                  <th className="pb-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D1CDC3]">
                {recentPosts.map((post) => {
                  const isPublished = post.status !== "draft";
                  return (
                    <tr key={post.id} className="hover:bg-[#E0DDD5] transition-colors">
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-2">
                          <Link
                            href={isPublished ? `/blog/${post.slug}` : `/admin/posts/${post.id}/edit`}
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
                      <td className="py-4 px-4">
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
                      <td className="py-4 px-4 font-mono text-xs text-[#78746B]">
                        {post.date}
                      </td>
                      <td className="py-4 pl-4 text-right whitespace-nowrap space-x-3">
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
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-xs font-mono text-[#78746B]">
            {isLoading ? "Querying dispatch registry..." : "No dispatches recorded."}
          </div>
        )}
      </div>
    </div>
  );
}
