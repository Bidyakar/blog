import React from "react";
import Image from "next/image";
import Link from "next/link";
import { BlogPost } from "@/types/blog";
import { AsteriskIcon, ClockIcon } from "@/components/ui/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MarkdownRenderer } from "@/components/ui/markdown-renderer";

interface BlogPostViewProps {
  post: BlogPost;
  relatedPosts: BlogPost[];
}

export function BlogPostView({ post, relatedPosts }: BlogPostViewProps) {
  return (
    <article className="w-full bg-[#F3F1EC] py-12 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Link & Category */}
        <div className="flex items-center justify-between border-b border-[#D1CDC3] pb-4 mb-8">
          <Link
            href="/blog"
            className="font-mono text-xs uppercase tracking-widest text-[#57534D] hover:text-[#141414] transition-colors inline-flex items-center gap-1.5"
          >
            ← Back to Journal
          </Link>
          <Badge variant="outline">{post.category}</Badge>
        </div>

        {/* Title and Metadata */}
        <header className="mb-10 text-center sm:text-left">
          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal leading-[1.12] text-[#141414] uppercase tracking-tight mb-6">
            {post.title}
          </h1>

          {post.subtitle && (
            <p className="text-lg sm:text-xl text-[#57534D] font-sans leading-relaxed mb-6">
              {post.subtitle}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-[#D1CDC3] font-mono text-xs text-[#78746B]">
            <div className="flex items-center gap-3">
              <span className="text-[#141414] font-medium uppercase">
                BY {post.author.name}
              </span>
              <span>/</span>
              <span className="uppercase">{post.author.role}</span>
            </div>
            <div className="flex items-center gap-3">
              <span>{post.date}</span>
              <span>/</span>
              <span className="flex items-center gap-1">
                <ClockIcon size={12} />
                {post.readTime}
              </span>
            </div>
          </div>
        </header>

        {/* Hero Cover Image */}
        <div className="relative aspect-[16/9] w-full overflow-hidden border border-[#D1CDC3] mb-12 bg-[#141414]">
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            priority
            className="object-cover"
            sizes="(max-width: 896px) 100vw, 896px"
          />
        </div>

        {/* Article Body */}
        <div className="prose prose-neutral max-w-none pb-12 border-b border-[#D1CDC3]">
          <MarkdownRenderer content={post.content} enableDropCap />
        </div>

        {/* Tags */}
        <div className="py-6 flex flex-wrap items-center gap-2 border-b border-[#D1CDC3]">
          <span className="font-mono text-xs uppercase tracking-wider text-[#78746B] mr-2">
            INDEXED UNDER:
          </span>
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="font-mono text-[11px] uppercase tracking-wider px-2.5 py-1 bg-[#EAE7E0] border border-[#D1CDC3] text-[#4A4742]"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Author Bio Box */}
        <div className="my-12 p-6 sm:p-8 border border-[#D1CDC3] bg-[#EAE7E0] flex flex-col sm:flex-row items-start gap-6">
          <div className="w-14 h-14 border border-[#141414] bg-[#F3F1EC] flex items-center justify-center shrink-0 overflow-hidden relative">
            {post.author.avatar ? (
              <Image
                src={post.author.avatar}
                alt={post.author.name}
                fill
                className="object-cover"
              />
            ) : (
              <AsteriskIcon className="text-[#141414]" size={20} />
            )}
          </div>
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#78746B] block mb-1">
              CONTRIBUTOR PROFILE
            </span>
            <h4 className="font-serif text-xl font-normal text-[#141414] mb-2">
              {post.author.name}
            </h4>
            <p className="text-sm text-[#57534D] leading-relaxed">
              {post.author.bio}
            </p>
          </div>
        </div>

        {/* Related Posts Section */}
        {relatedPosts.length > 0 && (
          <div className="pt-10">
            <div className="flex items-center justify-between pb-4 mb-8 border-b border-[#D1CDC3]">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#141414] font-medium">
                RELATED ESSAYS
              </span>
              <Button href="/blog" variant="link" size="sm">
                View All
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {relatedPosts.map((rPost) => (
                <Link
                  key={rPost.id}
                  href={`/blog/${rPost.slug}`}
                  className="p-5 border border-[#D1CDC3] bg-[#F3F1EC] hover:bg-[#EAE7E0] transition-colors block group"
                >
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#78746B] block mb-2">
                    {rPost.category} • {rPost.date}
                  </span>
                  <h5 className="font-serif text-lg text-[#141414] group-hover:text-[#4A4742] transition-colors">
                    {rPost.title}
                  </h5>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
