import { apiRequest } from "./client";
import {
  PostListResponse,
  PostListItem,
  PostDetail,
  PostCreatePayload,
  PostUpdatePayload,
} from "@/types/api";

export interface GetPostsParams {
  category?: string;
  search?: string;
  featured?: boolean;
  limit?: number;
  offset?: number;
}

export async function getPosts(
  params: GetPostsParams = {},
  options?: RequestInit
): Promise<PostListResponse> {
  const query = new URLSearchParams();
  if (params.category && params.category !== "ALL") {
    query.set("category", params.category);
  }
  if (params.search) {
    query.set("search", params.search);
  }
  if (typeof params.featured === "boolean") {
    query.set("featured", String(params.featured));
  }
  if (params.limit !== undefined) {
    query.set("limit", String(params.limit));
  }
  if (params.offset !== undefined) {
    query.set("offset", String(params.offset));
  }

  const queryString = query.toString();
  const endpoint = `/api/v1/posts${queryString ? `?${queryString}` : ""}`;

  return apiRequest<PostListResponse>(endpoint, {
    next: { revalidate: 60 },
    ...options,
  });
}

export async function getPostBySlug(
  slug: string,
  options?: RequestInit
): Promise<PostDetail> {
  return apiRequest<PostDetail>(`/api/v1/posts/${encodeURIComponent(slug)}`, {
    next: { revalidate: 60 },
    ...options,
  });
}

export async function getRelatedPosts(
  slug: string,
  limit: number = 2,
  options?: RequestInit
): Promise<PostListItem[]> {
  return apiRequest<PostListItem[]>(
    `/api/v1/posts/${encodeURIComponent(slug)}/related?limit=${limit}`,
    {
      next: { revalidate: 60 },
      ...options,
    }
  );
}

export async function createPost(
  payload: PostCreatePayload,
  token?: string
): Promise<PostDetail> {
  return apiRequest<PostDetail>("/api/v1/posts", {
    method: "POST",
    body: JSON.stringify(payload),
    token,
  });
}

export async function updatePost(
  id: string,
  payload: PostUpdatePayload,
  token?: string
): Promise<PostDetail> {
  return apiRequest<PostDetail>(`/api/v1/posts/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
    token,
  });
}

export async function deletePost(id: string, token?: string): Promise<void> {
  return apiRequest<void>(`/api/v1/posts/${id}`, {
    method: "DELETE",
    token,
  });
}
