import React from "react";
import Image from "next/image";
import Link from "next/link";
import { BlogPost } from "@/types/blog";
import { ArrowUpRightIcon, ClockIcon } from "@/components/ui/icons";
import { Badge } from "@/components/ui/badge";

export interface BlogCardProps {
  post: BlogPost;
  variant?: "featured" | "standard" | "compact";
}

export function BlogCard({ post }: BlogCardProps) {
  return (
    <article className="flex flex-col bg-[#F3F1EC] border border-[#D1CDC3] group">
      {/* Image Header */}
      <Link
        href={`/blog/${post.slug}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#141414] border-b border-[#D1CDC3] block"
      >
        <Image
          src={post.coverImage}
          alt={post.title}
          fill
          className="object-cover transition-opacity duration-300 group-hover:opacity-90"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </Link>

      {/* Card Body */}
      <div className="p-6 sm:p-7 flex flex-col flex-1 justify-between">
        <div>
          {/* Metadata Bar */}
          <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#E0DDD5]">
            <Badge variant="default" className="text-[#141414]">
              {post.category}
            </Badge>
            <div className="flex items-center gap-2 font-mono text-[11px] text-[#78746B]">
              <span>{post.date}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <ClockIcon size={12} />
                {post.readTime}
              </span>
            </div>
          </div>

          {/* Title */}
          <h3 className="font-serif text-xl sm:text-2xl font-normal leading-snug text-[#141414] mb-3 group-hover:text-[#4A4742] transition-colors">
            <Link href={`/blog/${post.slug}`} className="focus:outline-none">
              {post.title}
            </Link>
          </h3>

          {/* Excerpt */}
          <p className="text-sm text-[#57534D] line-clamp-3 leading-relaxed mb-6 font-sans">
            {post.excerpt}
          </p>
        </div>

        {/* Footer / Author & Link */}
        <div className="pt-4 border-t border-[#E0DDD5] flex items-center justify-between">
          <span className="font-mono text-xs text-[#141414] uppercase tracking-wider">
            By {post.author.name}
          </span>
          <Link
            href={`/blog/${post.slug}`}
            className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-widest text-[#141414] hover:text-black focus:outline-none"
          >
            <span>Read</span>
            <ArrowUpRightIcon size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
