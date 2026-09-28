import { apiRequest } from "./client";
import {
  ContactCreateRequest,
  ContactCreateResponse,
  ContactMessageItem,
} from "@/types/api";

export async function submitContact(
  payload: ContactCreateRequest
): Promise<ContactCreateResponse> {
  return apiRequest<ContactCreateResponse>("/api/v1/contact", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getContactMessages(
  token?: string
): Promise<ContactMessageItem[]> {
  return apiRequest<ContactMessageItem[]>("/api/v1/contact", {
    cache: "no-store",
    token,
  });
}

export async function deleteContactMessage(
  id: string,
  token?: string
): Promise<void> {
  return apiRequest<void>(`/api/v1/contact/${id}`, {
    method: "DELETE",
    token,
  });
}
