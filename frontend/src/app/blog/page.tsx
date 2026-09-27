import { Metadata } from "next";
import { getPosts, getCategories } from "@/lib/api";
import { blogPosts } from "@/data/posts";
import { BlogList } from "@/components/blog/blog-list";
import { AsteriskIcon } from "@/components/ui/icons";
import { BlogPost } from "@/types/blog";

export const metadata: Metadata = {
  title: "The Journal — BB Blogs",
  description: "Browse the complete catalogue of dispatches, essays, and architectural studies.",
};

export default async function BlogPage() {
  let posts: BlogPost[] = [];
  let categories: string[] = ["ALL"];

  try {
    const [postsRes, catsRes] = await Promise.all([
      getPosts({ limit: 50 }),
      getCategories(),
    ]);
    posts = postsRes.items as unknown as BlogPost[];
    if (catsRes && catsRes.length > 0) {
      categories = ["ALL", ...catsRes.map((c) => c.name.toUpperCase())];
    }
  } catch {
    posts = blogPosts;
    categories = [
      "ALL",
      "PHILOSOPHY",
      "ETHICS & WILL",
      "CULTURAL CRITIQUE",
      "SOCIETY",
    ];
  }

  return (
    <div className="w-full bg-[#F3F1EC] py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="border-b border-[#D1CDC3] pb-10 mb-12">
          <div className="flex items-center gap-2 mb-3">
            <AsteriskIcon className="text-[#141414]" size={15} />
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#141414] font-medium">
              CATALOGUE OF WRITINGS
            </span>
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl font-normal text-[#141414] uppercase tracking-tight mb-4">
            The Journal
          </h1>
          <p className="text-base sm:text-lg text-[#57534D] max-w-2xl font-sans">
            Archived studies on stoic resolve, ethical frameworks, and the burden
            of modern vigilance.
          </p>
        </div>

        {/* Dynamic Filter and Card Grid */}
        <BlogList initialPosts={posts} categories={categories} />
      </div>
    </div>
  );
}
