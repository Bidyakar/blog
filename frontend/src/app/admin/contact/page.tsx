"use client";

import React, { useEffect, useState } from "react";
import { AsteriskIcon } from "@/components/ui/icons";
import { getContactMessages } from "@/lib/api";
import { ContactMessageItem } from "@/types/api";

export default function AdminContactPage() {
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadMessages() {
      try {
        const res = await getContactMessages();
        setMessages(res);
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : "Failed to load correspondence";
        setErrorMessage(msg);
      } finally {
        setIsLoading(false);
      }
    }

    loadMessages();
  }, []);

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="pb-6 border-b border-[#D1CDC3]">
        <div className="flex items-center gap-2 mb-2">
          <AsteriskIcon className="text-[#141414]" size={14} />
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#141414] font-medium">
            EDITORIAL INBOX
          </span>
        </div>
        <h1 className="font-serif text-3xl font-normal text-[#141414] uppercase tracking-tight">
          Reader Correspondence ({messages.length})
        </h1>
      </div>

      {errorMessage && (
        <div className="p-4 border border-[#A62626] bg-[#FDF2F2] font-mono text-xs text-[#A62626]">
          {errorMessage}
        </div>
      )}

      {isLoading ? (
        <div className="py-16 text-center font-mono text-xs uppercase tracking-widest text-[#78746B]">
          Querying Message Archives...
        </div>
      ) : messages.length > 0 ? (
        <div className="space-y-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="border border-[#D1CDC3] bg-[#EAE7E0] p-6 sm:p-8 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#D1CDC3]">
                <div>
                  <h3 className="font-serif text-lg text-[#141414] font-medium">
                    {msg.name}
                  </h3>
                  <a
                    href={`mailto:${msg.email}`}
                    className="font-mono text-xs text-[#57534D] hover:text-[#141414] underline underline-offset-2"
                  >
                    {msg.email}
                  </a>
                </div>
                <div className="font-mono text-xs text-[#78746B]">
                  {new Date(msg.created_at).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>

              {msg.subject && (
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#78746B] block">
                    SUBJECT
                  </span>
                  <p className="font-sans text-sm font-semibold text-[#141414]">
                    {msg.subject}
                  </p>
                </div>
              )}

              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#78746B] block mb-1">
                  CORRESPONDENCE TEXT
                </span>
                <p className="font-sans text-sm text-[#262522] leading-relaxed whitespace-pre-wrap bg-[#F3F1EC] p-4 border border-[#D1CDC3]">
                  {msg.message}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="border border-[#D1CDC3] bg-[#EAE7E0] py-16 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-[#78746B]">
            No correspondence received yet.
          </p>
        </div>
      )}
    </div>
  );
}
