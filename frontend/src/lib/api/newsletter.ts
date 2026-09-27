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
    token,
  });
}
