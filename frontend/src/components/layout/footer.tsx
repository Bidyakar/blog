"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/data/site-config";
import { AsteriskIcon } from "@/components/ui/icons";

export function Footer() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="w-full bg-[#EAE7E0] border-t border-[#D1CDC3] mt-auto">
      {/* Decorative Brand Header Band */}
      <div className="border-b border-[#D1CDC3] py-12 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto flex flex-col items-center">
          <div className="w-12 h-12 border border-[#141414] flex items-center justify-center bg-[#F3F1EC] mb-6">
            <span className="font-mono text-base font-bold tracking-widest text-[#141414]">
              {siteConfig.monogram}
            </span>
          </div>
          <div className="flex items-center gap-2 mb-3">
            <AsteriskIcon className="text-[#141414]" size={16} />
            <span className="font-serif text-2xl sm:text-3xl tracking-tight uppercase font-medium text-[#141414]">
              {siteConfig.name}
            </span>
          </div>
          <p className="font-sans text-sm sm:text-base text-[#6E6A63] max-w-lg mx-auto">
            {siteConfig.tagline}
          </p>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 sm:gap-8">
          {/* Col 1: About Synopsis */}
          <div className="space-y-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#141414] font-semibold block">
              PUBLICATION
            </span>
            <p className="text-xs sm:text-sm text-[#57534D] leading-relaxed">
              {siteConfig.description}
            </p>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="space-y-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#141414] font-semibold block">
              INDEX
            </span>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/"
                  className="font-mono text-xs uppercase tracking-wider text-[#57534D] hover:text-[#141414] transition-colors"
                >
                  Home
                </Link>
              </li>
              {siteConfig.navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="font-mono text-xs uppercase tracking-wider text-[#57534D] hover:text-[#141414] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/contact"
                  className="font-mono text-xs uppercase tracking-wider text-[#57534D] hover:text-[#141414] transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Correspondence & Dispatches */}
          <div className="space-y-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#141414] font-semibold block">
              CORRESPONDENCE
            </span>
            <p className="text-xs text-[#57534D]">
              Direct editorial submissions and inquiries:
            </p>
            <a
              href={`mailto:${siteConfig.contactEmail}`}
              className="inline-block font-mono text-xs text-[#141414] underline underline-offset-4 hover:text-black"
            >
              {siteConfig.contactEmail}
            </a>

            <div className="pt-2 flex flex-wrap gap-4">
              {siteConfig.socialLinks.map((s) => (
                <a
                  key={s.platform}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[11px] uppercase tracking-wider text-[#6E6A63] hover:text-[#141414] transition-colors"
                >
                  {s.platform}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Sub-Bar */}
        <div className="mt-12 pt-8 border-t border-[#D1CDC3] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#78746B]">
          <p>© {new Date().getFullYear()} BB BLOGS. ALL RIGHTS RESERVED.</p>
          <p className="uppercase tracking-widest text-[10px]">
            ARCHITECTURAL DISPATCHES &amp; ESSAYS
          </p>
        </div>
      </div>
    </footer>
  );
}
