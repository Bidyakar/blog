import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPostBySlug, getRelatedPosts, getPosts } from "@/lib/api";
import { blogPosts } from "@/data/posts";
import { BlogPostView } from "@/components/blog/blog-post-view";
import { BlogPost } from "@/types/blog";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const res = await getPosts({ limit: 50 });
    if (res.items.length > 0) {
      return res.items.map((post) => ({ slug: post.slug }));
    }
  } catch {
    // Fallback to static seed during build if API is offline
  }
  return blogPosts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  let post = null;
  try {
    post = await getPostBySlug(slug);
  } catch {
    post = blogPosts.find((p) => p.slug === slug) || null;
  }

  if (!post) {
    return {
      title: "Dispatch Not Found — BB Blogs",
    };
  }

  return {
    title: `${post.title} — BB Blogs`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: post.coverImage ? [{ url: post.coverImage }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: post.coverImage ? [post.coverImage] : [],
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;

  let post = null;
  let relatedPosts: BlogPost[] = [];

  try {
    const [fetchedPost, fetchedRelated] = await Promise.all([
      getPostBySlug(slug),
      getRelatedPosts(slug, 2),
    ]);
    post = fetchedPost;
    relatedPosts = fetchedRelated as unknown as BlogPost[];
  } catch {
    post = blogPosts.find((p) => p.slug === slug) || null;
    relatedPosts = blogPosts.filter((p) => p.slug !== slug).slice(0, 2);
  }

  if (!post) {
    notFound();
  }

  return (
    <BlogPostView
      post={post as unknown as BlogPost}
      relatedPosts={relatedPosts}
    />
  );
}
