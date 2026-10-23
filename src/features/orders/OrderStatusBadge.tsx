import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/types/order";

const labels: Record<OrderStatus, string> = {
  created: "Creado",
  awaiting_payment: "Pago pendiente",
  pending_payment: "Pago pendiente",
  paid: "Pagado",
  shipped: "Enviado",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

const variants: Record<OrderStatus, "default" | "secondary" | "fiat" | "crypto"> = {
  created: "secondary",
  awaiting_payment: "secondary",
  pending_payment: "secondary",
  paid: "fiat",
  shipped: "crypto",
  delivered: "default",
  cancelled: "secondary",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={variants[status]}>{labels[status]}</Badge>;
}
