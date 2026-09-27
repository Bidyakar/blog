import { apiRequest } from "./client";
import { CategoryItem } from "@/types/api";

export async function getCategories(options?: RequestInit): Promise<CategoryItem[]> {
  return apiRequest<CategoryItem[]>("/api/v1/categories", {
    next: { revalidate: 120 },
    ...options,
  });
}

export async function createCategory(
  data: { name: string; slug: string },
  token?: string
): Promise<CategoryItem> {
  return apiRequest<CategoryItem>("/api/v1/categories", {
    method: "POST",
    body: JSON.stringify(data),
    token,
  });
}
