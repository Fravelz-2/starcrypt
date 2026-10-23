import type { Metadata } from "next";

import { redirect } from "next/navigation";
import { headers } from "next/headers";

import { AdminShell } from "@/components/layout/AdminShell";
import {
  buildLoginRedirectUrl,
  resolveLoginReturnPath,
} from "@/lib/auth/login-redirect";
import { hasPermission } from "@/lib/auth/authorize";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { isMissingFirebaseConfig } from "@/lib/firebase/production-guard";
import { getSessionUser } from "@/lib/firebase/server-auth";
import { getSiteUrl } from "@/lib/site";
import { privatePageMetadata } from "@/lib/seo/private";

export const metadata: Metadata = {
  ...privatePageMetadata,
  title: "Admin",
};

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  if (isMissingFirebaseConfig()) {
    redirect("/?error=config");
  }

  if (isFirebaseConfigured()) {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      const headersList = await headers();
      const referer = headersList.get("referer");
      const returnPath = resolveLoginReturnPath(referer, "/admin");
      const loginUrl = buildLoginRedirectUrl(getSiteUrl(), returnPath, "/admin");
      redirect(loginUrl.pathname + loginUrl.search);
    }
    if (!hasPermission(sessionUser, "admin.access")) {
      redirect("/");
    }
  }

  return <AdminShell>{children}</AdminShell>;
}
