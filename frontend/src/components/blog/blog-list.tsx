"use client";

import React, { useState } from "react";
import { BlogPost } from "@/types/blog";
import { PostListItem } from "@/types/api";
import { BlogCard } from "@/components/blog/blog-card";
import { SearchIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

interface BlogListProps {
  posts?: BlogPost[] | PostListItem[];
  initialPosts?: BlogPost[] | PostListItem[];
  categories?: string[];
}

const DEFAULT_CATEGORIES = [
  "ALL",
  "PHILOSOPHY",
  "ETHICS & WILL",
  "CULTURAL CRITIQUE",
  "SOCIETY",
];

export function BlogList({
  posts,
  initialPosts,
  categories = DEFAULT_CATEGORIES,
}: BlogListProps) {
  const allPosts = (initialPosts || posts || []) as unknown as BlogPost[];

  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredPosts = allPosts.filter((post) => {
    const matchesCategory =
      selectedCategory === "ALL" ||
      post.category?.toUpperCase() === selectedCategory.toUpperCase();

    const matchesSearch =
      !searchQuery ||
      post.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (Array.isArray(post.tags) &&
        post.tags.some((tag) =>
          tag.toLowerCase().includes(searchQuery.toLowerCase())
        ));

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-10">
      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[#D1CDC3]">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const isSelected = selectedCategory.toUpperCase() === cat.toUpperCase();
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors border cursor-pointer",
                  isSelected
                    ? "bg-[#141414] text-[#F3F1EC] border-[#141414]"
                    : "bg-[#EAE7E0] text-[#57534D] border-[#D1CDC3] hover:text-[#141414] hover:bg-[#E0DDD5]"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <input
            type="text"
            placeholder="Search dispatches..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#EAE7E0] border border-[#D1CDC3] pl-9 pr-4 py-2 text-xs font-sans text-[#141414] placeholder-[#8C877D] focus:outline-none focus:border-[#141414]"
          />
          <SearchIcon
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#78746B]"
            size={14}
          />
        </div>
      </div>

      {/* Posts Grid */}
      {filteredPosts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center border border-[#D1CDC3] bg-[#EAE7E0]">
          <p className="font-mono text-xs uppercase tracking-widest text-[#78746B]">
            No matching dispatches found
          </p>
          <button
            onClick={() => {
              setSelectedCategory("ALL");
              setSearchQuery("");
            }}
            className="mt-4 font-mono text-xs text-[#141414] underline underline-offset-4 cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
