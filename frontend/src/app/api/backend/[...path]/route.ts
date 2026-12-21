import { cookies } from "next/headers";
import { AUTH_COOKIE, authHeaders, laravelApiUrl, rejectCrossOriginMutation, unavailableResponse } from "@/lib/backend";

type Context = { params: Promise<{ path: string[] }> };

async function forward(request: Request, context: Context) {
  if (!["GET", "HEAD"].includes(request.method)) {
    const rejection = rejectCrossOriginMutation(request);
    if (rejection) return rejection;
  }

  try {
    const { path } = await context.params;
    const incomingUrl = new URL(request.url);
    const target = new URL(laravelApiUrl(path.join("/")));
    target.search = incomingUrl.search;
    const hasBody = !["GET", "HEAD"].includes(request.method);
    const response = await fetch(target, {
      method: request.method,
      headers: await authHeaders(hasBody ? { "Content-Type": "application/json" } : {}),
      body: hasBody ? await request.text() : undefined,
      cache: "no-store",
    });
    if (response.status === 401) (await cookies()).delete(AUTH_COOKIE);
    return new Response(await response.text(), {
      status: response.status,
      headers: { "Content-Type": response.headers.get("Content-Type") ?? "application/json" },
    });
  } catch {
    return unavailableResponse();
  }
}

export const GET = forward;
export const POST = forward;
export const PUT = forward;
export const PATCH = forward;
export const DELETE = forward;
