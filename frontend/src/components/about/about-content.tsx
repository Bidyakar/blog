import React from "react";
import Image from "next/image";
import { AsteriskIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";

export function AboutContent() {
  const principles = [
    {
      number: "01",
      title: "ANONYMOUS VIGILANCE",
      desc: "True stewardship does not seek digital vanity. Work undertaken on behalf of the common good is best executed with quiet humility and uncompromising discipline.",
    },
    {
      number: "02",
      title: "ARCHITECTURAL RIGOR",
      desc: "We analyze society through structural forces rather than sensational cycles. Every problem possesses load-bearing truths that superficial reactions overlook.",
    },
    {
      number: "03",
      title: "ETHICAL ENDURANCE",
      desc: "Conviction is meaningless if it breaks under stress. We cultivate resilience, believing that enduring institutions require individuals willing to withstand hardship.",
    },
  ];

  return (
    <div className="w-full bg-[#F3F1EC] py-16 sm:py-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Monogram and Overline */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 mb-4">
            <AsteriskIcon className="text-[#141414]" size={16} />
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#141414] font-medium">
              ABOUT THE PUBLICATION
            </span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl font-normal text-[#141414] uppercase tracking-tight mb-6">
            The Sentinel Tradition
          </h1>

          <p className="text-base sm:text-xl text-[#57534D] font-sans leading-relaxed">
            BB Blogs was conceived as an antidote to ephemeral opinion—a permanent
            ledger for long-form philosophical inquiry, ethical analysis, and
            heroic resolve.
          </p>
        </div>

        {/* Featured Manifesto Image */}
        <div className="relative aspect-[16/9] w-full overflow-hidden border border-[#D1CDC3] mb-16 bg-[#141414]">
          <Image
            src="/images/superhero-hero.jpg"
            alt="The Sentinel overlooking the city"
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 1024px"
          />
        </div>

        {/* 2 Column Editorial Story */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pb-16 border-b border-[#D1CDC3]">
          <div className="space-y-4">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#141414] font-semibold block">
              OUR GENESIS
            </span>
            <p className="text-base text-[#57534D] leading-relaxed">
              Founded amidst the noise of the digital age, BB Blogs draws
              inspiration from timeless classical essays and nocturnal urban
              vigilance. We ask what it costs an individual to stand as a
              bulwark when cultural foundations tremble.
            </p>
            <p className="text-base text-[#57534D] leading-relaxed">
              We reject the modern obsession with hyper-partisanship, preferring
              instead to explore the deep undercurrents of virtue, courage, and
              the burden carried by those who protect without applause.
            </p>
          </div>

          <div className="space-y-4">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#141414] font-semibold block">
              EDITORIAL ETHOS
            </span>
            <p className="text-base text-[#57534D] leading-relaxed">
              Every essay published in BB Blogs is held to strict standards of
              intellectual honesty. We do not run sponsored content, nor do we
              write for algorithms.
            </p>
            <p className="text-base text-[#57534D] leading-relaxed">
              Our contributors are thinkers, scholars, and sentinels situated
              across disciplines, bound together by an unyielding dedication to
              clarity, craft, and moral fortitude.
            </p>
          </div>
        </div>

        {/* Principles Grid */}
        <div className="py-16 border-b border-[#D1CDC3]">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#141414] font-medium block mb-10 text-center">
            CORE EDITORIAL PILLARS
          </span>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {principles.map((item) => (
              <div
                key={item.number}
                className="p-6 border border-[#D1CDC3] bg-[#EAE7E0]"
              >
                <span className="font-mono text-2xl font-bold text-[#141414] block mb-3">
                  {item.number}
                </span>
                <h4 className="font-mono text-xs uppercase tracking-widest text-[#141414] font-semibold mb-2">
                  {item.title}
                </h4>
                <p className="text-xs text-[#57534D] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Action Callout */}
        <div className="pt-16 text-center">
          <p className="font-serif text-2xl text-[#141414] mb-6">
            Ready to explore our latest writings?
          </p>
          <Button href="/blog" variant="primary" size="lg">
            Read The Journal
          </Button>
        </div>
      </div>
    </div>
  );
}
