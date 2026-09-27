import React from "react";
import Image from "next/image";
import { AsteriskIcon, ArrowRightIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";

export function HomeHero() {
  return (
    <section className="relative w-full border-b border-[#D1CDC3] bg-[#F3F1EC] pt-12 pb-16 sm:pt-16 sm:pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Editorial Overline */}
        <div className="flex items-center justify-between border-b border-[#D1CDC3] pb-4 mb-8">
          <div className="flex items-center gap-2">
            <AsteriskIcon className="text-[#141414]" size={14} />
            <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-[#141414] font-medium">
              ISSUE NO. 01 — ESSAYS ON RESOLVE
            </span>
          </div>
          <div className="hidden sm:block font-mono text-[11px] uppercase tracking-widest text-[#78746B]">
            DISPATCH FROM THE PERIMETER
          </div>
        </div>

        {/* Hero Title */}
        <div className="text-center max-w-5xl mx-auto mb-10 sm:mb-14">
          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-normal leading-[1.08] tracking-tight text-[#141414] uppercase">
            Finding Purpose In The Crucible Of Chaos
          </h1>
          <p className="mt-6 text-base sm:text-lg text-[#57534D] max-w-2xl mx-auto font-sans leading-relaxed">
            An intellectual exploration of modern vigilance, stoic resolve, and
            the quiet conviction required to stand upon the city’s perimeter.
          </p>
        </div>

        {/* Hero Image Container */}
        <div className="relative w-full overflow-hidden border border-[#D1CDC3] bg-[#141414]">
          <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full">
            <Image
              src="/images/superhero-hero.jpg"
              alt="Cinematic guardian overlooking the dawn skyline of the metropolis"
              fill
              priority
              className="object-cover object-top"
              sizes="(max-width: 1280px) 100vw, 1280px"
            />
            {/* Subtle architectural vignette overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/70 via-transparent to-transparent pointer-events-none" />
          </div>

          {/* Bottom Bar on Image */}
          <div className="border-t border-[#333333] bg-[#141414] px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white">
            <div className="flex items-center gap-3 font-mono text-xs text-[#CCCCCC] tracking-wider uppercase">
              <span className="w-2 h-2 bg-[#D1CDC3]" />
              <span>THE ARCHITECTURE OF VIGILANCE</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-mono text-[11px] text-[#A8A8A8] tracking-widest uppercase">
                LAT 40.7128° N / ELEV 1,200 FT
              </span>
              <Button
                href="/blog/the-architecture-of-solitude"
                variant="secondary"
                size="sm"
                className="text-[10px] py-1 px-3"
              >
                Read Feature
              </Button>
            </div>
          </div>
        </div>

        {/* Action Row Under Image */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-6 pt-4 border-t border-[#D1CDC3]">
          <p className="font-mono text-xs uppercase tracking-widest text-[#78746B] text-center sm:text-left">
            EXPLORE IN-DEPTH ESSAYS, CULTURAL COMMENTARY &amp; PHILOSOPHIC STUDIES
          </p>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Button
              href="/blog"
              variant="primary"
              size="md"
              className="flex-1 sm:flex-none gap-2"
            >
              Browse The Journal <ArrowRightIcon size={14} />
            </Button>
            <Button
              href="/about"
              variant="outline"
              size="md"
              className="flex-1 sm:flex-none"
            >
              The Manifesto
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
