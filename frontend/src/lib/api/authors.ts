import { apiRequest } from "./client";
import { AuthorItem } from "@/types/api";

export async function getAuthors(options?: RequestInit): Promise<AuthorItem[]> {
  return apiRequest<AuthorItem[]>("/api/v1/authors", {
    next: { revalidate: 120 },
    ...options,
  });
}
