"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/data/site-config";
import { AsteriskIcon, MenuIcon, CloseIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-[#F3F1EC]/90 backdrop-blur-md border-b border-[#D1CDC3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Monogram & Logo */}
        <Link
          href="/"
          className="flex items-center gap-3 group focus:outline-none"
        >
          <div className="w-10 h-10 border border-[#141414] flex items-center justify-center bg-[#F3F1EC] transition-colors group-hover:bg-[#141414] group-hover:text-[#F3F1EC]">
            <span className="font-mono text-sm font-bold tracking-widest">
              {siteConfig.monogram}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <AsteriskIcon className="text-[#141414]" size={15} />
            <span className="font-serif text-lg tracking-tight font-semibold uppercase text-[#141414]">
              {siteConfig.name}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links - Center Pill */}
        <nav className="hidden md:flex items-center gap-1 border border-[#D1CDC3] bg-[#EAE7E0] p-1">
          {siteConfig.navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-5 py-2 font-mono text-xs uppercase tracking-widest transition-colors",
                  isActive
                    ? "bg-[#141414] text-[#F3F1EC]"
                    : "text-[#4A4742] hover:text-[#141414] hover:bg-[#E0DDD5]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right Action */}
        <div className="hidden md:flex items-center gap-4">
          <Button href="/contact" variant="outline" size="sm">
            Contact Us
          </Button>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-[#141414] hover:bg-[#EAE7E0] border border-[#D1CDC3] focus:outline-none"
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#D1CDC3] bg-[#F3F1EC] px-6 py-6 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "px-4 py-3 font-mono text-xs uppercase tracking-widest border border-transparent",
                pathname === "/"
                  ? "bg-[#141414] text-[#F3F1EC]"
                  : "text-[#141414] hover:bg-[#EAE7E0]"
              )}
            >
              Home
            </Link>
            {siteConfig.navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "px-4 py-3 font-mono text-xs uppercase tracking-widest border border-transparent",
                  pathname === item.href
                    ? "bg-[#141414] text-[#F3F1EC]"
                    : "text-[#141414] hover:bg-[#EAE7E0]"
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="pt-4 border-t border-[#D1CDC3]">
            <Button
              href="/contact"
              variant="primary"
              className="w-full text-center"
              onClick={() => setMobileMenuOpen(false)}
            >
              Contact Us
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
