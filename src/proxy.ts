import { NextResponse, type NextRequest } from "next/server";

import {
  buildLoginRedirectUrl,
  resolveLoginReturnPath,
} from "@/lib/auth/login-redirect";
import { sanitizeNextPath } from "@/lib/auth/next-path";
import { isProtectedPath } from "@/lib/auth/protected-paths";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const isFirebaseMode = isFirebaseConfigured();
  const session = request.cookies.get("__session")?.value;

  if (!isFirebaseConfigured() && isProtectedPath(pathname)) {
    const home = new URL("/", request.url);
    home.searchParams.set("error", "config");
    return NextResponse.redirect(home);
  }

  if (searchParams.get("login") === "1" && isFirebaseMode && session) {
    const next = sanitizeNextPath(searchParams.get("next"));
    const target = new URL(next ?? pathname, request.url);
    return NextResponse.redirect(target);
  }

  if (!isProtectedPath(pathname)) return NextResponse.next();

  if (isFirebaseMode && !session) {
    const referer = request.headers.get("referer");
    const returnPath = resolveLoginReturnPath(referer, pathname);
    const loginUrl = buildLoginRedirectUrl(
      request.nextUrl.origin,
      returnPath,
      pathname,
    );
    return NextResponse.redirect(loginUrl);
  }

  // Admin permission check runs in (admin)/layout.tsx (Firebase Admin SDK).
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
