import { cookies } from "next/headers";
import { AUTH_COOKIE, laravelApiUrl, rejectCrossOriginMutation, unavailableResponse } from "@/lib/backend";
import type { User } from "@/lib/types";

interface BackendAuthResponse {
  message: string;
  data: User;
  token: string;
}

export async function POST(request: Request) {
  const rejection = rejectCrossOriginMutation(request);
  if (rejection) return rejection;

  try {
    const response = await fetch(laravelApiUrl("/register"), {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: await request.text(),
      cache: "no-store",
    });
    const body = (await response.json()) as BackendAuthResponse;
    if (!response.ok) return Response.json(body, { status: response.status });

    (await cookies()).set(AUTH_COOKIE, body.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return Response.json({ message: body.message, data: body.data }, { status: 201 });
  } catch {
    return unavailableResponse();
  }
}
