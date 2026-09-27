"use client";

import React, { useEffect, useState } from "react";
import { AsteriskIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getTags, createTag } from "@/lib/api";
import { TagItem } from "@/types/api";

export default function AdminTagsPage() {
  const [tags, setTags] = useState<TagItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadTags = async () => {
    try {
      const res = await getTags({ cache: "no-store" });
      setTags(res);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load tags";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    getTags({ cache: "no-store" })
      .then((res) => {
        if (!ignore) {
          setTags(res);
          setIsLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!ignore) {
          const msg = err instanceof Error ? err.message : "Failed to load tags";
          setErrorMessage(msg);
          setIsLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, ""));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await createTag({ name: name.trim(), slug: slug.trim() });
      setName("");
      setSlug("");
      setSuccessMessage("Tag registered successfully.");
      await loadTags();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to register tag";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="pb-6 border-b border-[#D1CDC3]">
        <div className="flex items-center gap-2 mb-2">
          <AsteriskIcon className="text-[#141414]" size={14} />
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#141414] font-medium">
            INDEXING CONTROL
          </span>
        </div>
        <h1 className="font-serif text-3xl font-normal text-[#141414] uppercase tracking-tight">
          Manage Tags
        </h1>
      </div>

      {/* Create Tag */}
      <div className="border border-[#D1CDC3] bg-[#EAE7E0] p-6 sm:p-8">
        <h2 className="font-mono text-xs uppercase tracking-widest text-[#141414] font-semibold mb-4">
          REGISTER NEW TAG
        </h2>

        {errorMessage && (
          <div className="mb-4 p-3 border border-[#A62626] bg-[#FDF2F2] font-mono text-xs text-[#A62626]">
            {errorMessage}
          </div>
        )}
        {successMessage && (
          <div className="mb-4 p-3 border border-[#141414] bg-[#EAE7E0] font-mono text-xs text-[#141414]">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-1 font-medium">
              Tag Name *
            </label>
            <Input
              required
              placeholder="e.g. Resilience"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="bg-[#F3F1EC]"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-1 font-medium">
              Slug Identifier *
            </label>
            <Input
              required
              placeholder="e.g. resilience"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="bg-[#F3F1EC]"
              disabled={isSubmitting}
            />
          </div>

          <div className="flex items-end">
            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full cursor-pointer"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Registering..." : "+ Add Tag"}
            </Button>
          </div>
        </form>
      </div>

      {/* Tag Badges Cloud & Table */}
      <div className="border border-[#D1CDC3] bg-[#EAE7E0] p-6 sm:p-8">
        <h2 className="font-mono text-xs uppercase tracking-widest text-[#141414] font-semibold mb-4">
          REGISTERED TAGS ({tags.length})
        </h2>

        {isLoading ? (
          <div className="py-8 text-center font-mono text-xs uppercase tracking-widest text-[#78746B]">
            Querying Tag Index...
          </div>
        ) : (
          <div className="flex flex-wrap gap-2 pt-2">
            {tags.map((tag) => (
              <span
                key={tag.id}
                className="font-mono text-xs uppercase px-3 py-1.5 border border-[#D1CDC3] bg-[#F3F1EC] text-[#141414] flex items-center gap-2"
              >
                <span>#{tag.name}</span>
                <span className="text-[10px] text-[#78746B]">({tag.slug})</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
