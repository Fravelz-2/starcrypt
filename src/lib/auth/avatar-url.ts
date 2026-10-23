import { extractBlobPathname } from "@/lib/blob/url";

const ALLOWED_AVATAR_HOSTS = [
  "public.blob.vercel-storage.com",
  "private.blob.vercel-storage.com",
  "firebasestorage.googleapis.com",
  "starcrypt-fb64b.firebasestorage.app",
  "api.dicebear.com",
] as const;

function isAllowedHost(hostname: string, host: string): boolean {
  return hostname === host || hostname.endsWith(`.${host}`);
}

function isAllowedBlobAvatarPath(pathname: string | null): boolean {
  return pathname?.startsWith("profiles/") ?? false;
}

export function isAllowedAvatarUrl(url: string): boolean {
  if (url.startsWith("/api/blob/")) {
    return isAllowedBlobAvatarPath(extractBlobPathname(url));
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:") {
      if (ALLOWED_AVATAR_HOSTS.some((host) => isAllowedHost(parsed.hostname, host))) {
        if (parsed.hostname.includes(".blob.vercel-storage.com")) {
          return isAllowedBlobAvatarPath(extractBlobPathname(url));
        }
        return true;
      }
      if (parsed.pathname.startsWith("/api/blob/")) {
        return isAllowedBlobAvatarPath(extractBlobPathname(parsed.pathname));
      }
    }
    return false;
  } catch {
    return false;
  }
}
