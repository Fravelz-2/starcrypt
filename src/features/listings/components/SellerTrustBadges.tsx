import { Badge } from "@/components/ui/badge";
import type { Seller } from "@/types/marketplace";

type SellerTrustBadgesProps = {
  seller: Seller;
};

export function SellerTrustBadges({ seller }: SellerTrustBadgesProps) {
  const isNew = seller.salesCount === 0;

  if (!isNew) return null;

  return (
    <Badge variant="secondary" className="text-sc-text-muted">
      Vendedor nuevo
    </Badge>
  );
}
