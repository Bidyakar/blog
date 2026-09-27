import React from "react";
import { AsteriskIcon } from "@/components/ui/icons";

export default function BlogLoading() {
  return (
    <div className="w-full bg-[#F3F1EC] py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Skeleton */}
        <div className="border-b border-[#D1CDC3] pb-10 mb-12">
          <div className="flex items-center gap-2 mb-3">
            <AsteriskIcon className="text-[#141414] animate-spin" size={15} />
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#141414] font-medium">
              CATALOGUE OF WRITINGS
            </span>
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl font-normal text-[#141414] uppercase tracking-tight mb-4">
            The Journal
          </h1>
          <p className="text-base sm:text-lg text-[#57534D] max-w-2xl font-sans">
            Loading archived studies on stoic resolve, ethical frameworks, and vigilance...
          </p>
        </div>

        {/* Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="flex flex-col bg-[#F3F1EC] border border-[#D1CDC3] animate-pulse"
            >
              <div className="aspect-[16/10] w-full bg-[#EAE7E0] border-b border-[#D1CDC3]" />
              <div className="p-6 sm:p-7 space-y-4">
                <div className="h-4 bg-[#EAE7E0] w-1/3" />
                <div className="h-6 bg-[#E0DDD5] w-3/4" />
                <div className="h-4 bg-[#EAE7E0] w-full" />
                <div className="h-4 bg-[#EAE7E0] w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
