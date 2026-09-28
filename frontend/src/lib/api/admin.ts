import { apiRequest } from "./client";
import { AdminStats } from "@/types/api";

export async function getAdminStats(token?: string): Promise<AdminStats> {
  return apiRequest<AdminStats>("/api/v1/admin/stats", {
    cache: "no-store",
    token,
  });
}
