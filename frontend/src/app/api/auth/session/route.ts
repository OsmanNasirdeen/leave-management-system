import { authHeaders, laravelApiUrl, unavailableResponse } from "@/lib/backend";

export async function GET() {
  try {
    const response = await fetch(laravelApiUrl("/me"), {
      headers: await authHeaders(),
      cache: "no-store",
    });
    return new Response(await response.text(), {
      status: response.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return unavailableResponse();
  }
}
