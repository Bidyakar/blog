import { apiRequest } from "./client";
import { AuthorItem, AuthorCreatePayload, AuthorUpdatePayload } from "@/types/api";

export async function getAuthors(options?: RequestInit): Promise<AuthorItem[]> {
  return apiRequest<AuthorItem[]>("/api/v1/authors", {
    next: { revalidate: 120 },
    ...options,
  });
}

export async function createAuthor(
  payload: AuthorCreatePayload,
  token?: string
): Promise<AuthorItem> {
  return apiRequest<AuthorItem>("/api/v1/authors", {
    method: "POST",
    body: JSON.stringify(payload),
    token,
  });
}

export async function updateAuthor(
  id: string,
  payload: AuthorUpdatePayload,
  token?: string
): Promise<AuthorItem> {
  return apiRequest<AuthorItem>(`/api/v1/authors/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
    token,
  });
}

export async function deleteAuthor(id: string, token?: string): Promise<void> {
  return apiRequest<void>(`/api/v1/authors/${id}`, {
    method: "DELETE",
    token,
  });
}
