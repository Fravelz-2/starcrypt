import { put } from "@vercel/blob";

import { isBlobConfigured } from "@/lib/blob/enabled";
import { blobProxyPath } from "@/lib/blob/url";

export async function uploadImage(
  pathname: string,
  data: Buffer | File,
  contentType: string,
): Promise<string> {
  if (!isBlobConfigured()) {
    throw new Error(
      "Vercel Blob no está configurado. Define BLOB_READ_WRITE_TOKEN en .env.local.",
    );
  }

  await put(pathname, data, {
    access: "private",
    contentType,
  });

  return blobProxyPath(pathname);
}
