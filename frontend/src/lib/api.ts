import type { LaravelErrorBody } from "@/lib/types";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });

  if (!response.ok) {
    let body: LaravelErrorBody = {};
    try {
      body = (await response.json()) as LaravelErrorBody;
    } catch {
      body = {};
    }
    if (response.status === 401 && typeof window !== "undefined") {
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
    throw new ApiError(body.message ?? "The request could not be completed.", response.status, body.errors);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const swrFetcher = <T>(path: string) => apiFetch<T>(path);

export function backendPath(path: string) {
  return `/api/backend${path.startsWith("/") ? path : `/${path}`}`;
}

export function firstError(error: unknown) {
  if (error instanceof ApiError) return error.message;
  return "The request could not be completed.";
}
