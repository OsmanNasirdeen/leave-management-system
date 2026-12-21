import { cookies } from "next/headers";
import { AUTH_COOKIE, authHeaders, laravelApiUrl, rejectCrossOriginMutation } from "@/lib/backend";

export async function POST(request: Request) {
  const rejection = rejectCrossOriginMutation(request);
  if (rejection) return rejection;

  try {
    await fetch(laravelApiUrl("/logout"), {
      method: "POST",
      headers: await authHeaders(),
      cache: "no-store",
    });
  } finally {
    (await cookies()).delete(AUTH_COOKIE);
  }
  return Response.json({ message: "Logout successful." });
}
