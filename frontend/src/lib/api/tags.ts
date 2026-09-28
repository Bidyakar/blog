import { apiRequest } from "./client";
import { TagItem, TagCreatePayload, TagUpdatePayload } from "@/types/api";

export async function getTags(options?: RequestInit): Promise<TagItem[]> {
  return apiRequest<TagItem[]>("/api/v1/tags", {
    next: { revalidate: 120 },
    ...options,
  });
}

export async function createTag(
  data: TagCreatePayload,
  token?: string
): Promise<TagItem> {
  return apiRequest<TagItem>("/api/v1/tags", {
    method: "POST",
    body: JSON.stringify(data),
    token,
  });
}

export async function updateTag(
  id: number,
  data: TagUpdatePayload,
  token?: string
): Promise<TagItem> {
  return apiRequest<TagItem>(`/api/v1/tags/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
    token,
  });
}

export async function deleteTag(id: number, token?: string): Promise<void> {
  return apiRequest<void>(`/api/v1/tags/${id}`, {
    method: "DELETE",
    token,
  });
}
