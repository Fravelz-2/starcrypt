import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  buildLoginRedirectUrl,
  resolveLoginReturnPath,
} from "@/lib/auth/login-redirect";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { getSessionUser } from "@/lib/firebase/server-auth";
import { getSiteUrl } from "@/lib/site";

export async function requireSessionForPath(path: string) {
  if (!isFirebaseConfigured()) {
    redirect("/?error=config");
  }

  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    const headersList = await headers();
    const referer = headersList.get("referer");
    const returnPath = resolveLoginReturnPath(referer, path);
    const loginUrl = buildLoginRedirectUrl(getSiteUrl(), returnPath, path);
    redirect(loginUrl.pathname + loginUrl.search);
  }
}
