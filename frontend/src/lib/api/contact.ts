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
    token,
  });
}
