import type { Metadata } from "next";

import { AccountShell } from "@/features/account/components/AccountShell";
import { privatePageMetadata } from "@/lib/seo/private";

export const metadata: Metadata = {
  ...privatePageMetadata,
  title: "Mi cuenta",
};

export default function CuentaLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AccountShell>{children}</AccountShell>;
}
