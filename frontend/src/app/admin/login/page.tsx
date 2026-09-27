"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AsteriskIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { login, getStoredToken } from "@/lib/api";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    // If already logged in, redirect directly to admin
    if (getStoredToken()) {
      router.push("/admin");
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await login({ email: email.trim(), password });
      router.push("/admin");
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Authentication failed. Check credentials.";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F1EC] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 mb-3">
            <AsteriskIcon className="text-[#141414]" size={16} />
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#141414] font-medium">
              SENTINEL TERMINAL
            </span>
          </div>
          <h1 className="font-serif text-3xl font-normal text-[#141414] uppercase tracking-tight">
            Administrator Access
          </h1>
          <p className="mt-2 text-xs font-mono text-[#57534D] uppercase tracking-wider">
            AUTHENTICATED EDITORIAL SESSIONS ONLY
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md border border-[#D1CDC3] bg-[#EAE7E0] p-8 sm:p-10">
          {errorMessage && (
            <div className="mb-6 p-3 border border-[#A62626] bg-[#FDF2F2] font-mono text-xs text-[#A62626]">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-2 font-medium">
                Admin Email *
              </label>
              <Input
                type="email"
                required
                placeholder="admin@bbblogs.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                className="bg-[#F3F1EC]"
              />
            </div>

            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-2 font-medium">
                Security Password *
              </label>
              <Input
                type="password"
                required
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                className="bg-[#F3F1EC]"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full cursor-pointer"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Authenticating..." : "Authorize Session"}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-[#D1CDC3] text-center">
            <Link
              href="/"
              className="font-mono text-xs text-[#57534D] hover:text-[#141414] transition-colors underline underline-offset-4"
            >
              ← Return to Public Publication
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
