import { apiRequest } from "./client";
import {
  NewsletterSubscribeResponse,
  NewsletterSubscriberItem,
} from "@/types/api";

export async function subscribeNewsletter(
  email: string
): Promise<NewsletterSubscribeResponse> {
  return apiRequest<NewsletterSubscribeResponse>("/api/v1/newsletter/subscribe", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function getNewsletterSubscribers(
  token?: string
): Promise<NewsletterSubscriberItem[]> {
  return apiRequest<NewsletterSubscriberItem[]>("/api/v1/newsletter/subscribers", {
    cache: "no-store",
    token,
  });
}

export async function deleteNewsletterSubscriber(
  id: string,
  token?: string
): Promise<void> {
  return apiRequest<void>(`/api/v1/newsletter/${encodeURIComponent(id)}`, {
    method: "DELETE",
    token,
  });
}
