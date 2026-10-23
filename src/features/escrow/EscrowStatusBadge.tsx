import { Badge } from "@/components/ui/badge";
import type { EscrowStatus } from "@/types/escrow";

const labels: Record<EscrowStatus, string> = {
  awaiting_deposit: "Esperando depósito",
  funds_locked: "Fondos en escrow",
  shipped: "Producto enviado",
  released: "Fondos liberados",
  disputed: "En disputa",
  refunded: "Reembolsado",
};

const variants: Record<EscrowStatus, "default" | "secondary" | "fiat" | "crypto"> = {
  awaiting_deposit: "secondary",
  funds_locked: "crypto",
  shipped: "fiat",
  released: "default",
  disputed: "secondary",
  refunded: "secondary",
};

export function EscrowStatusBadge({ status }: { status: EscrowStatus }) {
  return <Badge variant={variants[status]}>{labels[status]}</Badge>;
}
