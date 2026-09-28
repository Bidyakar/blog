"use client";

import React, { useEffect, useState, useCallback } from "react";
import { AsteriskIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/input";
import { getContactMessages, deleteContactMessage } from "@/lib/api";
import { ContactMessageItem } from "@/types/api";

export default function AdminContactPage() {
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadMessages = useCallback(async () => {
    try {
      const res = await getContactMessages();
      setMessages(res);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load correspondence";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleDelete = async (id: string, senderName: string) => {
    if (!confirm(`Are you sure you want to delete inquiry from: "${senderName}"?`)) {
      return;
    }

    setDeletingId(id);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await deleteContactMessage(id);
      setSuccessMessage(`Correspondence from "${senderName}" deleted.`);
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete message";
      setErrorMessage(msg);
    } finally {
      setDeletingId(null);
    }
  };

  const filteredMessages = messages.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      (m.subject && m.subject.toLowerCase().includes(search.toLowerCase())) ||
      m.message.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="pb-6 border-b border-[#D1CDC3]">
        <div className="flex items-center gap-2 mb-2">
          <AsteriskIcon className="text-[#141414]" size={14} />
          <span className="text-xs font-semibold tracking-wider text-[#141414] uppercase">
            EDITORIAL INBOX
          </span>
        </div>
        <h1 className="font-serif text-3xl font-normal text-[#141414] uppercase tracking-tight">
          Reader Correspondence ({messages.length})
        </h1>
      </div>

      {errorMessage && (
        <div className="p-4 border border-[#A62626] bg-[#FDF2F2] font-mono text-xs text-[#A62626] rounded-lg">
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="p-4 border border-[#141414] bg-[#EAE7E0] font-mono text-xs text-[#141414] rounded-lg">
          {successMessage}
        </div>
      )}

      {/* Search Input */}
      <div className="border border-[#D1CDC3] bg-[#EAE7E0] p-4 sm:p-6 rounded-lg">
        <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-1 font-medium">
          Search Correspondence
        </label>
        <Input
          placeholder="Filter by sender name, email, subject, or message body..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-[#F3F1EC]"
        />
      </div>

      {isLoading ? (
        <div className="py-16 text-center font-mono text-xs uppercase tracking-widest text-[#78746B]">
          Querying Message Archives...
        </div>
      ) : filteredMessages.length > 0 ? (
        <div className="space-y-6">
          {filteredMessages.map((msg) => (
            <div
              key={msg.id}
              className="border border-[#D1CDC3] bg-[#EAE7E0] p-6 sm:p-8 space-y-4 rounded-lg"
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
                <div className="flex items-center gap-4">
                  <span className="font-mono text-xs text-[#78746B]">
                    {new Date(msg.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  <button
                    onClick={() => handleDelete(msg.id, msg.name)}
                    disabled={deletingId === msg.id}
                    className="font-mono text-xs text-[#A62626] underline underline-offset-4 hover:text-red-800 cursor-pointer disabled:opacity-50"
                  >
                    {deletingId === msg.id ? "Deleting..." : "Delete"}
                  </button>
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
                <p className="font-sans text-sm text-[#262522] leading-relaxed whitespace-pre-wrap bg-[#F3F1EC] p-4 border border-[#D1CDC3] rounded-md">
                  {msg.message}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="border border-[#D1CDC3] bg-[#EAE7E0] py-16 text-center rounded-lg">
          <p className="font-mono text-xs uppercase tracking-widest text-[#78746B]">
            {search ? "No correspondence matching filter criteria." : "No correspondence received yet."}
          </p>
        </div>
      )}
    </div>
  );
}
