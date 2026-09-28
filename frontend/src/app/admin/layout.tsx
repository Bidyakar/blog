"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AsteriskIcon } from "@/components/ui/icons";
import { getStoredToken, getMe, logout } from "@/lib/api";
import { AdminUser } from "@/types/api";
import { cn } from "@/lib/utils";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  // If on login page, don't show admin chrome
  const isLoginPage = pathname === "/admin/login";
  const [isLoading, setIsLoading] = useState(!isLoginPage);

  useEffect(() => {
    if (isLoginPage) {
      return;
    }

    const token = getStoredToken();

    getMe(token || undefined)
      .then((user) => {
        setAdminUser(user);
        setIsLoading(false);
      })
      .catch(() => {
        logout();
        router.push("/admin/login");
      });
  }, [isLoginPage, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F3F1EC] flex items-center justify-center">
        <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-[#141414]">
          <AsteriskIcon className="animate-spin text-[#141414]" size={16} />
          Verifying Sentinel Session...
        </div>
      </div>
    );
  }

  const navLinks = [
    { label: "Dashboard", href: "/admin" },
    { label: "Dispatches", href: "/admin/posts" },
    { label: "Categories", href: "/admin/categories" },
    { label: "Tags", href: "/admin/tags" },
    { label: "Authors", href: "/admin/authors" },
    { label: "Subscribers", href: "/admin/newsletter" },
    { label: "Correspondence", href: "/admin/contact" },
  ];

  const handleLogout = async () => {
    await logout();
    router.push("/admin/login");
  };

  return (
    <div className="min-h-screen bg-[#F3F1EC] flex flex-col md:flex-row">
      {/* Admin Sidebar */}
      <aside className="w-full md:w-64 bg-[#EAE7E0] border-b md:border-b-0 md:border-r border-[#D1CDC3] flex flex-col justify-between shrink-0">
        <div>
          {/* Brand header */}
          <div className="p-6 border-b border-[#D1CDC3]">
            <Link href="/" className="inline-flex items-center gap-2">
              <AsteriskIcon className="text-[#141414]" size={16} />
              <span className="font-serif text-lg font-bold tracking-tight uppercase text-[#141414]">
                BB Sentinel Admin
              </span>
            </Link>
            <p className="font-mono text-[10px] text-[#78746B] uppercase tracking-wider mt-1">
              {adminUser?.email || "Admin Workspace"}
            </p>
          </div>

          {/* Navigation */}
          <nav className="p-4 space-y-1">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "block px-4 py-2.5 font-mono text-xs uppercase tracking-wider transition-colors",
                    isActive
                      ? "bg-[#141414] text-[#F3F1EC] font-medium"
                      : "text-[#57534D] hover:bg-[#E0DDD5] hover:text-[#141414]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-[#D1CDC3] space-y-2">
          <Link
            href="/"
            className="block px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#57534D] hover:text-[#141414] transition-colors"
          >
            ← Public Journal
          </Link>
          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#A62626] hover:bg-[#FDF2F2] transition-colors cursor-pointer"
          >
            Terminate Session
          </button>
        </div>
      </aside>

      {/* Main Admin Content Area */}
      <main className="flex-1 p-6 sm:p-10 lg:p-12 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
