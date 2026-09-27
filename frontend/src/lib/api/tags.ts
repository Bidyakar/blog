import { apiRequest } from "./client";
import { TagItem } from "@/types/api";

export async function getTags(options?: RequestInit): Promise<TagItem[]> {
  return apiRequest<TagItem[]>("/api/v1/tags", {
    next: { revalidate: 120 },
    ...options,
  });
}

export async function createTag(
  data: { name: string; slug: string },
  token?: string
): Promise<TagItem> {
  return apiRequest<TagItem>("/api/v1/tags", {
    method: "POST",
    body: JSON.stringify(data),
    token,
  });
}
