const BLOB_HOST_SUFFIX = ".blob.vercel-storage.com";

const ALLOWED_BLOB_PREFIXES = ["listings/", "profiles/"] as const;

export function isAllowedBlobPath(pathname: string): boolean {
  if (!pathname || pathname.includes("..")) return false;
  return ALLOWED_BLOB_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export function blobProxyPath(pathname: string): string {
  return `/api/blob/${pathname.split("/").map(encodeURIComponent).join("/")}`;
}

export function extractBlobPathname(urlOrPath: string): string | null {
  if (urlOrPath.startsWith("/api/blob/")) {
    const encoded = urlOrPath.slice("/api/blob/".length);
    try {
      const pathname = encoded
        .split("/")
        .map((segment) => decodeURIComponent(segment))
        .join("/");
      return isAllowedBlobPath(pathname) ? pathname : null;
    } catch {
      return null;
    }
  }

  try {
    const parsed = new URL(urlOrPath);
    if (!parsed.hostname.endsWith(BLOB_HOST_SUFFIX)) return null;
    const pathname = parsed.pathname.replace(/^\//, "");
    return isAllowedBlobPath(pathname) ? pathname : null;
  } catch {
    return isAllowedBlobPath(urlOrPath) ? urlOrPath : null;
  }
}

export function isListingImageUrl(value: string): boolean {
  if (value.startsWith("/api/blob/")) {
    const pathname = extractBlobPathname(value);
    return pathname?.startsWith("listings/") ?? false;
  }

  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    if (parsed.hostname.endsWith(BLOB_HOST_SUFFIX)) {
      const pathname = extractBlobPathname(value);
      return pathname?.startsWith("listings/") ?? false;
    }
    return true;
  } catch {
    return false;
  }
}
