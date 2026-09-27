import React from "react";
import { AsteriskIcon } from "@/components/ui/icons";

export function HomeIntro() {
  return (
    <section className="w-full bg-[#EAE7E0] border-b border-[#D1CDC3] py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Overline */}
          <div className="flex items-center gap-2 mb-6">
            <AsteriskIcon className="text-[#141414]" size={15} />
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#141414] font-medium">
              A SANCTUARY FOR DISCERNMENT
            </span>
          </div>

          {/* Core Headline */}
          <h2 className="font-serif text-3xl sm:text-5xl font-normal leading-tight text-[#141414] mb-8">
            &ldquo;We build our foundations not upon momentary consensus, but
            upon the enduring weight of examined truth.&rdquo;
          </h2>

          {/* 2 Column Editorial Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-[#D1CDC3]">
            <div className="space-y-3">
              <span className="font-mono text-xs uppercase tracking-widest text-[#141414] font-semibold block">
                01 / THE ARCHITECTURAL LENS
              </span>
              <p className="text-sm text-[#57534D] leading-relaxed">
                Society is an intricate cathedral of institutions and ethical
                pacts. When cracks appear in the masonry, noise is useless; only
                careful inspection and steadfast restoration preserve the
                sanctuary.
              </p>
            </div>

            <div className="space-y-3">
              <span className="font-mono text-xs uppercase tracking-widest text-[#141414] font-semibold block">
                02 / THE SENTINEL TRADITION
              </span>
              <p className="text-sm text-[#57534D] leading-relaxed">
                True guardianship is anonymous. It does not seek the spotlight,
                nor does it barter conviction for popularity. We write for those
                who carry the weight when no one is watching.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
