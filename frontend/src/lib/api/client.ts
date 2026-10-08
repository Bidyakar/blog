export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://bblog-32db.onrender.com";

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit & { token?: string } = {}
): Promise<T> {
  const { token, headers = {}, ...customConfig } = options;

  const url = `${API_BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

  const requestHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...(headers as Record<string, string>),
  };

  // If token is explicitly passed or stored in client localStorage
  const effectiveToken =
    token ||
    (typeof window !== "undefined"
      ? localStorage.getItem("bbblogs_admin_token")
      : null);

  if (effectiveToken) {
    requestHeaders["Authorization"] = `Bearer ${effectiveToken}`;
  }

  const config: RequestInit = {
    ...customConfig,
    headers: requestHeaders,
    credentials: "include", // Supports HTTP-only cookie authentication
  };

  try {
    const response = await fetch(url, config);

    if (response.status === 204) {
      return null as T;
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      let errorMessage = `Request failed with status ${response.status}`;
      if (data && typeof data === "object" && "detail" in data) {
        const detail = (data as { detail: unknown }).detail;
        if (typeof detail === "string") {
          errorMessage = detail;
        } else if (Array.isArray(detail)) {
          errorMessage = detail
            .map((item) => (typeof item === "object" && item && "msg" in item ? String(item.msg) : "Invalid input"))
            .join("; ");
        }
      }
      throw new ApiError(errorMessage, response.status, data);
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    const message =
      error instanceof Error ? error.message : "Network error or API unavailable";
    throw new ApiError(message, 0);
  }
}
