import React from "react";
import { blogPosts } from "@/data/posts";
import { getPosts } from "@/lib/api";
import { BlogCard } from "@/components/blog/blog-card";
import { AsteriskIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { BlogPost } from "@/types/blog";

export async function HomeFeatured() {
  let featuredPosts: BlogPost[] = [];
  let totalCount = blogPosts.length;

  try {
    const res = await getPosts({ featured: true, limit: 3 });
    if (res.items && res.items.length > 0) {
      featuredPosts = res.items as unknown as BlogPost[];
      totalCount = res.total || totalCount;
    } else {
      featuredPosts = blogPosts.slice(0, 3);
    }
  } catch {
    featuredPosts = blogPosts.slice(0, 3);
  }

  return (
    <section className="w-full bg-[#F3F1EC] border-b border-[#D1CDC3] py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 mb-12 border-b border-[#D1CDC3]">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <AsteriskIcon className="text-[#141414]" size={14} />
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#141414] font-medium">
                FROM THE JOURNAL
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-normal text-[#141414] uppercase tracking-tight">
              Selected Dispatches
            </h2>
          </div>

          <div>
            <Button href="/blog" variant="outline" size="md">
              View All Entries ({totalCount})
            </Button>
          </div>
        </div>

        {/* 3-Column Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredPosts.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}
