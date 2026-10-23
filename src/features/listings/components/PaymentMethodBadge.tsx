import { Badge } from "@/components/ui/badge";
import type { PaymentMethod } from "@/types/marketplace";

type PaymentMethodBadgeProps = {
  method: PaymentMethod;
};

export function PaymentMethodBadge({ method }: PaymentMethodBadgeProps) {
  if (method === "fiat") {
    return <Badge variant="fiat">Fiat</Badge>;
  }
  if (method === "crypto") {
    return <Badge variant="crypto">Crypto</Badge>;
  }
  return <Badge variant="default">Fiat + Crypto</Badge>;
}
