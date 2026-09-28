"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AsteriskIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MarkdownRenderer } from "@/components/ui/markdown-renderer";
import { getCategories, getAuthors, getAdminPostById, updatePost } from "@/lib/api";
import { CategoryItem, AuthorItem } from "@/types/api";

export default function EditPostPage() {
  const params = useParams();
  const router = useRouter();
  const postId = params.id as string;

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [authors, setAuthors] = useState<AuthorItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    subtitle: "",
    excerpt: "",
    content: "",
    cover_image: "",
    category_id: 0,
    author_id: "",
    read_time: "",
    tags: "",
    featured: false,
    status: "published",
  });

  useEffect(() => {
    async function loadPostData() {
      try {
        const [catsRes, authorsRes, detail] = await Promise.all([
          getCategories(),
          getAuthors(),
          getAdminPostById(postId),
        ]);

        setCategories(catsRes);
        setAuthors(authorsRes);

        setFormData({
          title: detail.title,
          slug: detail.slug,
          subtitle: detail.subtitle || "",
          excerpt: detail.excerpt,
          content: detail.content || "",
          cover_image: detail.coverImage,
          category_id: detail.categoryId || (catsRes[0]?.id || 0),
          author_id: detail.authorId || (authorsRes[0]?.id || ""),
          read_time: detail.readTime,
          tags: (detail.tags || []).join(", "),
          featured: detail.featured,
          status: detail.status || "published",
        });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to load dispatch";
        setErrorMessage(msg);
      } finally {
        setIsLoading(false);
      }
    }

    if (postId) {
      loadPostData();
    }
  }, [postId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.excerpt || !formData.content || isSubmitting) return;

    if (!formData.author_id) {
      setErrorMessage("Please select an author.");
      return;
    }
    if (!formData.category_id) {
      setErrorMessage("Please select a category.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const tagsArray = formData.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      await updatePost(postId, {
        title: formData.title.trim(),
        slug: formData.slug.trim() || undefined,
        subtitle: formData.subtitle.trim() || undefined,
        excerpt: formData.excerpt.trim(),
        content: formData.content.trim(),
        cover_image: formData.cover_image.trim(),
        category_id: Number(formData.category_id),
        author_id: formData.author_id,
        tags: tagsArray,
        read_time: formData.read_time.trim() || undefined,
        featured: formData.featured,
        status: formData.status,
      });

      router.push("/admin/posts");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update dispatch";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 text-center font-mono text-xs uppercase tracking-widest text-[#78746B]">
        Retrieving Dispatch Record...
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between pb-6 border-b border-[#D1CDC3]">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <AsteriskIcon className="text-[#141414]" size={14} />
            <span className="text-xs font-semibold tracking-wider text-[#141414] uppercase">
              EDITORIAL WORKSPACE
            </span>
          </div>
          <h1 className="font-serif text-3xl font-normal text-[#141414] uppercase tracking-tight">
            Modify Dispatch
          </h1>
        </div>

        <Link
          href="/admin/posts"
          className="font-mono text-xs text-[#57534D] hover:text-[#141414] underline underline-offset-4"
        >
          ← Return to Dispatches
        </Link>
      </div>

      {errorMessage && (
        <div className="p-4 border border-[#A62626] bg-[#FDF2F2] font-mono text-xs text-[#A62626] rounded-lg">
          {errorMessage}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6 border border-[#D1CDC3] bg-[#EAE7E0] p-8 sm:p-10 rounded-lg">
        {/* Title */}
        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-2 font-medium">
            Dispatch Title *
          </label>
          <Input
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            disabled={isSubmitting}
            className="bg-[#F3F1EC]"
          />
        </div>

        {/* Slug & Subtitle */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-2 font-medium">
              Slug Identifier
            </label>
            <Input
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              disabled={isSubmitting}
              className="bg-[#F3F1EC]"
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-2 font-medium">
              Subtitle (Optional)
            </label>
            <Input
              value={formData.subtitle}
              onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
              disabled={isSubmitting}
              className="bg-[#F3F1EC]"
            />
          </div>
        </div>

        {/* Category & Author */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-2 font-medium">
              Category *
            </label>
            <select
              value={formData.category_id}
              onChange={(e) => setFormData({ ...formData, category_id: Number(e.target.value) })}
              className="w-full bg-[#F3F1EC] border border-[#D1CDC3] p-3 text-xs font-mono uppercase text-[#141414] focus:outline-none focus:border-[#141414]"
              required
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-2 font-medium">
              Author / Contributor *
            </label>
            <select
              value={formData.author_id}
              onChange={(e) => setFormData({ ...formData, author_id: e.target.value })}
              className="w-full bg-[#F3F1EC] border border-[#D1CDC3] p-3 text-xs font-mono uppercase text-[#141414] focus:outline-none focus:border-[#141414]"
              required
            >
              <option value="">Select Author...</option>
              {authors.map((auth) => (
                <option key={auth.id} value={auth.id}>
                  {auth.name} ({auth.role})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Cover Image & Read Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-2 font-medium">
              Cover Image URL *
            </label>
            <Input
              required
              value={formData.cover_image}
              onChange={(e) => setFormData({ ...formData, cover_image: e.target.value })}
              disabled={isSubmitting}
              className="bg-[#F3F1EC]"
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-2 font-medium">
              Estimated Reading Time
            </label>
            <Input
              placeholder="e.g. 5 MIN READ"
              value={formData.read_time}
              onChange={(e) => setFormData({ ...formData, read_time: e.target.value })}
              disabled={isSubmitting}
              className="bg-[#F3F1EC]"
            />
          </div>
        </div>

        {/* Excerpt */}
        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-2 font-medium">
            Editorial Excerpt / Abstract *
          </label>
          <textarea
            required
            rows={3}
            value={formData.excerpt}
            onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
            className="w-full bg-[#F3F1EC] border border-[#D1CDC3] p-4 text-sm text-[#141414] placeholder-[#8C877D] font-sans focus:outline-none focus:border-[#141414]"
          />
        </div>

        {/* Markdown Content Tabs */}
        <div>
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#D1CDC3]">
            <label className="font-mono text-xs uppercase tracking-wider text-[#141414] font-medium">
              Dispatch Body (Markdown Supported) *
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("edit")}
                className={`font-mono text-[11px] uppercase tracking-wider px-3 py-1 border cursor-pointer ${
                  activeTab === "edit"
                    ? "bg-[#141414] text-[#F3F1EC] border-[#141414]"
                    : "bg-[#F3F1EC] text-[#57534D] border-[#D1CDC3]"
                }`}
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("preview")}
                className={`font-mono text-[11px] uppercase tracking-wider px-3 py-1 border cursor-pointer ${
                  activeTab === "preview"
                    ? "bg-[#141414] text-[#F3F1EC] border-[#141414]"
                    : "bg-[#F3F1EC] text-[#57534D] border-[#D1CDC3]"
                }`}
              >
                Preview
              </button>
            </div>
          </div>

          {activeTab === "edit" ? (
            <textarea
              required
              rows={14}
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full bg-[#F3F1EC] border border-[#D1CDC3] p-4 font-mono text-xs leading-relaxed text-[#141414] placeholder-[#8C877D] focus:outline-none focus:border-[#141414]"
            />
          ) : (
            <div className="border border-[#D1CDC3] bg-[#F3F1EC] p-6 min-h-[300px]">
              <MarkdownRenderer content={formData.content || "*No content entered yet.*"} />
            </div>
          )}
        </div>

        {/* Tags */}
        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-2 font-medium">
            Indexed Tags (Comma-Separated)
          </label>
          <Input
            value={formData.tags}
            onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
            className="bg-[#F3F1EC]"
          />
        </div>

        {/* Featured & Status Checkbox */}
        <div className="flex flex-wrap items-center gap-8 py-3 border-y border-[#D1CDC3]">
          <label className="flex items-center gap-2 cursor-pointer font-mono text-xs uppercase tracking-wider text-[#141414]">
            <input
              type="checkbox"
              checked={formData.featured}
              onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
              className="w-4 h-4 rounded border-[#D1CDC3] text-[#141414]"
            />
            Mark as Featured Entry
          </label>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs uppercase tracking-wider text-[#141414]">
              Status:
            </span>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="bg-[#F3F1EC] border border-[#D1CDC3] px-2 py-1 font-mono text-xs uppercase text-[#141414]"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        <div className="flex gap-4">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="flex-1 cursor-pointer"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Preserving Changes..." : "Save Dispatch Changes"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => router.push("/admin/posts")}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
