import { apiRequest } from "./client";
import { CategoryItem, CategoryCreatePayload, CategoryUpdatePayload } from "@/types/api";

export async function getCategories(options?: RequestInit): Promise<CategoryItem[]> {
  return apiRequest<CategoryItem[]>("/api/v1/categories", {
    next: { revalidate: 120 },
    ...options,
  });
}

export async function createCategory(
  data: CategoryCreatePayload,
  token?: string
): Promise<CategoryItem> {
  return apiRequest<CategoryItem>("/api/v1/categories", {
    method: "POST",
    body: JSON.stringify(data),
    token,
  });
}

export async function updateCategory(
  id: number,
  data: CategoryUpdatePayload,
  token?: string
): Promise<CategoryItem> {
  return apiRequest<CategoryItem>(`/api/v1/categories/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
    token,
  });
}

export async function deleteCategory(id: number, token?: string): Promise<void> {
  return apiRequest<void>(`/api/v1/categories/${id}`, {
    method: "DELETE",
    token,
  });
}
