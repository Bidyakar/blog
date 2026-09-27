"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AsteriskIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import {
  getPosts,
  getCategories,
  getTags,
  getNewsletterSubscribers,
  getContactMessages,
} from "@/lib/api";
import { PostListItem } from "@/types/api";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    postsCount: 0,
    categoriesCount: 0,
    tagsCount: 0,
    subscribersCount: 0,
    messagesCount: 0,
  });
  const [recentPosts, setRecentPosts] = useState<PostListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [postsRes, catsRes, tagsRes, subsRes, msgsRes] = await Promise.all([
          getPosts({ limit: 10 }),
          getCategories(),
          getTags(),
          getNewsletterSubscribers().catch(() => []),
          getContactMessages().catch(() => []),
        ]);

        setStats({
          postsCount: postsRes.total || postsRes.items.length,
          categoriesCount: catsRes.length,
          tagsCount: tagsRes.length,
          subscribersCount: subsRes.length,
          messagesCount: msgsRes.length,
        });

        setRecentPosts(postsRes.items.slice(0, 5));
      } catch (err) {
        console.error("Dashboard data load error:", err);
      } finally {
        setIsLoading(false);
      }
    }

    loadDashboard();
  }, []);

  return (
    <div className="space-y-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#D1CDC3]">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <AsteriskIcon className="text-[#141414]" size={14} />
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#141414] font-medium">
              EDITORIAL OVERVIEW
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#141414] uppercase tracking-tight">
            Sentinel Dashboard
          </h1>
        </div>

        <div className="flex gap-3">
          <Button href="/admin/posts/new" variant="primary" size="md">
            + Compose Dispatch
          </Button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: "Total Dispatches", value: stats.postsCount, href: "/admin/posts" },
          { label: "Categories", value: stats.categoriesCount, href: "/admin/categories" },
          { label: "Indexed Tags", value: stats.tagsCount, href: "/admin/tags" },
          { label: "Subscribers", value: stats.subscribersCount, href: "/admin/newsletter" },
          { label: "Inquiries", value: stats.messagesCount, href: "/admin/contact" },
        ].map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="p-5 border border-[#D1CDC3] bg-[#EAE7E0] hover:bg-[#E0DDD5] transition-colors block"
          >
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#78746B] block mb-2">
              {card.label}
            </span>
            <span className="font-serif text-3xl sm:text-4xl text-[#141414]">
              {isLoading ? "—" : card.value}
            </span>
          </Link>
        ))}
      </div>

      {/* Recent Dispatches Section */}
      <div className="border border-[#D1CDC3] bg-[#EAE7E0] p-6 sm:p-8">
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#D1CDC3]">
          <span className="font-mono text-xs uppercase tracking-widest text-[#141414] font-semibold">
            RECENT DISPATCHES
          </span>
          <Link
            href="/admin/posts"
            className="font-mono text-xs uppercase tracking-wider text-[#57534D] hover:text-[#141414] underline underline-offset-4"
          >
            View All →
          </Link>
        </div>

        {recentPosts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-sm">
              <thead>
                <tr className="border-b border-[#D1CDC3] font-mono text-[11px] uppercase tracking-wider text-[#78746B]">
                  <th className="pb-3 pr-4">Title</th>
                  <th className="pb-3 px-4">Category</th>
                  <th className="pb-3 px-4">Author</th>
                  <th className="pb-3 px-4">Date</th>
                  <th className="pb-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D1CDC3]">
                {recentPosts.map((post) => (
                  <tr key={post.id} className="hover:bg-[#E0DDD5] transition-colors">
                    <td className="py-4 pr-4">
                      <Link
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        className="font-serif text-base text-[#141414] hover:underline"
                      >
                        {post.title}
                      </Link>
                      {post.featured && (
                        <span className="ml-2 font-mono text-[10px] uppercase bg-[#141414] text-[#F3F1EC] px-1.5 py-0.5">
                          Featured
                        </span>
                      )}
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
                    <td className="py-4 pl-4 text-right">
                      <Link
                        href={`/admin/posts/${post.id}/edit`}
                        className="font-mono text-xs text-[#141414] underline underline-offset-4 hover:text-black mr-3"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-xs font-mono text-[#78746B]">
            {isLoading ? "Loading records..." : "No dispatches recorded."}
          </div>
        )}
      </div>
    </div>
  );
}
