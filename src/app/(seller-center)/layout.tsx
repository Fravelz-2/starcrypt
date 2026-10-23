import { SellerShell } from "@/components/layout/SellerShell";

export default function SellerCenterLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <SellerShell>{children}</SellerShell>;
}
