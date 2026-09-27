import React from "react";
import { AsteriskIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="w-full bg-[#F3F1EC] py-24 sm:py-32">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="border border-[#D1CDC3] bg-[#EAE7E0] p-10 sm:p-16">
          <div className="flex items-center justify-center gap-2 mb-4">
            <AsteriskIcon className="text-[#141414]" size={16} />
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#141414] font-medium">
              DISPATCH 404
            </span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl font-normal text-[#141414] uppercase tracking-tight mb-4">
            Record Unfound
          </h1>

          <p className="text-sm sm:text-base text-[#57534D] max-w-md mx-auto mb-8 font-sans leading-relaxed">
            The essay, entry, or archive coordinate you requested does not exist or has been relocated within the registry.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button href="/blog" variant="primary" size="md">
              Return to Journal
            </Button>
            <Button href="/" variant="outline" size="md">
              Home Terminal
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
