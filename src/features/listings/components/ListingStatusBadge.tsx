import { Badge } from "@/components/ui/badge";
import type { ListingStatus } from "@/types/marketplace";

const labels: Record<ListingStatus, string> = {
  active: "Publicado",
  draft: "Borrador",
  pending: "En revisión",
  sold: "Vendido",
};

const variants: Record<ListingStatus, "default" | "secondary" | "destructive"> = {
  active: "default",
  draft: "secondary",
  pending: "secondary",
  sold: "secondary",
};

type ListingStatusBadgeProps = {
  status: ListingStatus;
};

export function ListingStatusBadge({ status }: ListingStatusBadgeProps) {
  return <Badge variant={variants[status]}>{labels[status]}</Badge>;
}
