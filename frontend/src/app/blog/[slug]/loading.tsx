import React from "react";
import { AsteriskIcon } from "@/components/ui/icons";

export default function BlogPostLoading() {
  return (
    <article className="w-full bg-[#F3F1EC] py-12 sm:py-20 animate-pulse">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between border-b border-[#D1CDC3] pb-4 mb-8">
          <div className="h-4 bg-[#EAE7E0] w-32" />
          <div className="h-4 bg-[#EAE7E0] w-20" />
        </div>

        <header className="mb-10 space-y-4">
          <div className="h-10 sm:h-14 bg-[#E0DDD5] w-3/4" />
          <div className="h-6 bg-[#EAE7E0] w-1/2" />
          <div className="h-8 bg-[#EAE7E0] w-full border-y border-[#D1CDC3]" />
        </header>

        <div className="aspect-[16/9] w-full bg-[#E0DDD5] border border-[#D1CDC3] mb-12 flex items-center justify-center">
          <AsteriskIcon className="text-[#8C877D] animate-spin" size={24} />
        </div>

        <div className="space-y-4 pb-12 border-b border-[#D1CDC3]">
          <div className="h-4 bg-[#EAE7E0] w-full" />
          <div className="h-4 bg-[#EAE7E0] w-5/6" />
          <div className="h-4 bg-[#EAE7E0] w-full" />
          <div className="h-4 bg-[#EAE7E0] w-4/5" />
        </div>
      </div>
    </article>
  );
}
