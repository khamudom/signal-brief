import { NextRequest } from "next/server";
import { fetchOgImage } from "@/lib/og-image";

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get("url");
  if (!url) {
    return new Response(JSON.stringify({ error: "Missing url param" }), {
      status: 400,
    });
  }

  try {
    new URL(url);
  } catch {
    return new Response(JSON.stringify({ error: "Invalid url" }), {
      status: 400,
    });
  }

  const imageUrl = await fetchOgImage(url);
  return Response.json({ imageUrl: imageUrl ?? null });
}
