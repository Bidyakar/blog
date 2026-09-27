"use client";

import React, { useEffect, useState } from "react";
import { AsteriskIcon } from "@/components/ui/icons";
import { getNewsletterSubscribers } from "@/lib/api";
import { NewsletterSubscriberItem } from "@/types/api";

export default function AdminNewsletterPage() {
  const [subscribers, setSubscribers] = useState<NewsletterSubscriberItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadSubscribers() {
      try {
        const res = await getNewsletterSubscribers();
        setSubscribers(res);
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : "Failed to load subscribers";
        setErrorMessage(msg);
      } finally {
        setIsLoading(false);
      }
    }

    loadSubscribers();
  }, []);

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="pb-6 border-b border-[#D1CDC3]">
        <div className="flex items-center gap-2 mb-2">
          <AsteriskIcon className="text-[#141414]" size={14} />
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#141414] font-medium">
            CIRCULATION AUDIT
          </span>
        </div>
        <h1 className="font-serif text-3xl font-normal text-[#141414] uppercase tracking-tight">
          Newsletter Subscribers ({subscribers.length})
        </h1>
      </div>

      {errorMessage && (
        <div className="p-4 border border-[#A62626] bg-[#FDF2F2] font-mono text-xs text-[#A62626]">
          {errorMessage}
        </div>
      )}

      <div className="border border-[#D1CDC3] bg-[#EAE7E0] p-6 sm:p-8">
        {isLoading ? (
          <div className="py-12 text-center font-mono text-xs uppercase tracking-widest text-[#78746B]">
            Querying Subscriber Index...
          </div>
        ) : subscribers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-sm">
              <thead>
                <tr className="border-b border-[#D1CDC3] font-mono text-[11px] uppercase tracking-wider text-[#78746B]">
                  <th className="pb-3 pr-4">Email Address</th>
                  <th className="pb-3 px-4">Status</th>
                  <th className="pb-3 pl-4 text-right">Subscribed Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D1CDC3]">
                {subscribers.map((sub) => (
                  <tr key={sub.id} className="hover:bg-[#E0DDD5] transition-colors">
                    <td className="py-3 pr-4 font-mono text-xs text-[#141414]">
                      {sub.email}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-mono text-[10px] uppercase px-2 py-0.5 border ${
                          sub.is_active
                            ? "bg-[#EAE7E0] border-[#141414] text-[#141414]"
                            : "bg-[#F3F1EC] border-[#A62626] text-[#A62626]"
                        }`}
                      >
                        {sub.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-3 pl-4 text-right font-mono text-xs text-[#78746B]">
                      {new Date(sub.subscribed_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center font-mono text-xs uppercase tracking-widest text-[#78746B]">
            No subscriber records logged yet.
          </div>
        )}
      </div>
    </div>
  );
}
