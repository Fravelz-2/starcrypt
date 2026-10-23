import { SellerApprovalBanner } from "@/features/account/components/SellerApprovalBanner";
import { requireSessionForPath } from "@/lib/auth/require-session";

export default async function VenderLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireSessionForPath("/vender");
  return (
    <>
      <SellerApprovalBanner />
      {children}
    </>
  );
}
