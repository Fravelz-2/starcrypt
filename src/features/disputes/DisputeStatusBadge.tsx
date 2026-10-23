import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import { DISPUTE_STATUS_LABELS, type DisputeStatus } from "@/types/dispute";

const VARIANT: Record<DisputeStatus, "default" | "secondary" | "destructive" | "fiat"> =
  {
    opened: "destructive",
    negotiating: "secondary",
    agreed: "default",
    escalated: "destructive",
    resolved: "fiat",
    cancelled: "secondary",
  };

type DisputeStatusBadgeProps = {
  status: DisputeStatus;
  className?: string;
};

export function DisputeStatusBadge({ status, className }: DisputeStatusBadgeProps) {
  return (
    <Badge variant={VARIANT[status]} className={cn(className)}>
      {DISPUTE_STATUS_LABELS[status]}
    </Badge>
  );
}
