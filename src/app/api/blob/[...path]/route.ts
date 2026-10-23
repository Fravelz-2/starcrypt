import { get } from "@vercel/blob";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { isBlobConfigured } from "@/lib/blob/enabled";
import { isAllowedBlobPath } from "@/lib/blob/url";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  if (!isBlobConfigured()) {
    return NextResponse.json(
      { error: "Vercel Blob no está configurado" },
      { status: 503 },
    );
  }

  const { path } = await params;
  const pathname = path.map((segment) => decodeURIComponent(segment)).join("/");

  if (!isAllowedBlobPath(pathname)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const result = await get(pathname, {
    access: "private",
    ifNoneMatch: request.headers.get("if-none-match") ?? undefined,
  });

  if (!result) {
    return new NextResponse("Not found", { status: 404 });
  }

  if (result.statusCode === 304) {
    return new NextResponse(null, {
      status: 304,
      headers: {
        ETag: result.blob.etag,
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    });
  }

  return new NextResponse(result.stream, {
    headers: {
      "Content-Type": result.blob.contentType,
      "X-Content-Type-Options": "nosniff",
      ETag: result.blob.etag,
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
