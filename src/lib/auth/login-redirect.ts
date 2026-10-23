import { isProtectedPath } from "@/lib/auth/protected-paths";

function sanitizeReturnPath(pathname: string): string | null {
  if (!pathname.startsWith("/") || pathname.startsWith("//")) return null;
  if (pathname.includes("\\") || pathname.includes("@")) return null;
  if (isProtectedPath(pathname)) return null;
  return pathname;
}

/** Página pública donde mostrar el modal de login (p. ej. /vendedores si venías de ahí). */
export function resolveLoginReturnPath(
  referer: string | null,
  nextPath: string,
  fallback = "/",
): string {
  if (!referer) return fallback;

  try {
    const ref = new URL(referer);
    const returnPath = sanitizeReturnPath(ref.pathname);
    if (returnPath && returnPath !== nextPath) {
      return returnPath;
    }
  } catch {
    // URL de referer inválida
  }

  return fallback;
}

export function buildLoginRedirectUrl(
  origin: string,
  returnPath: string,
  nextPath: string,
): URL {
  const url = new URL(returnPath, origin);
  url.searchParams.set("login", "1");
  url.searchParams.set("next", nextPath);
  return url;
}
