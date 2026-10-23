import { BuyerShell } from "@/components/layout/BuyerShell";
import { MarketplaceUnavailableBanner } from "@/features/listings/components/MarketplaceUnavailableBanner";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";

export default function MarketplaceLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <BuyerShell>
      {!isFirebaseConfigured() && <MarketplaceUnavailableBanner />}
      {children}
    </BuyerShell>
  );
}
