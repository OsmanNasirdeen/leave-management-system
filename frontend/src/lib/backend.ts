import "server-only";

import { cookies } from "next/headers";

export const AUTH_COOKIE = "leave_session";

export function laravelApiUrl(path: string) {
  const baseUrl = process.env.LARAVEL_API_URL;
  if (!baseUrl) throw new Error("LARAVEL_API_URL is not configured.");
  return `${baseUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}

export async function authHeaders(extra: HeadersInit = {}) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  const headers = new Headers(extra);
  headers.set("Accept", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return headers;
}

export function unavailableResponse() {
  return Response.json(
    { message: "The backend API is unavailable. Check LARAVEL_API_URL and ensure Laravel is running." },
    { status: 502 },
  );
}

export function rejectCrossOriginMutation(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin === new URL(request.url).origin) return null;

  return Response.json({ message: "Cross-origin mutation requests are not allowed." }, { status: 403 });
}
