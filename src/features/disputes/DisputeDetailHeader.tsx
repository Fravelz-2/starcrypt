import { DisputeStatusBadge } from "@/features/disputes/DisputeStatusBadge";
import { formatFiatPrice } from "@/lib/format-price";
import { DISPUTE_REASON_LABELS, type Dispute } from "@/types/dispute";
import type { Order } from "@/types/order";

function formatDeadline(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString("es-ES", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

type DisputeDetailHeaderProps = {
  dispute: Dispute;
  order?: Order;
};

export function DisputeDetailHeader({ dispute, order }: DisputeDetailHeaderProps) {
  return (
    <div className="rounded-lg border border-sc-border bg-sc-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-sc-text">{dispute.listingTitle}</h1>
          <p className="mt-1 text-sm text-sc-text-muted">
            Pedido {dispute.orderId} · {DISPUTE_REASON_LABELS[dispute.reason]}
          </p>
          {order && (
            <p className="mt-1 text-sm text-sc-text-muted">
              {formatFiatPrice({
                amount: order.amountFiat,
                currency: order.currencyFiat,
              })}
            </p>
          )}
        </div>
        <DisputeStatusBadge status={dispute.status} />
      </div>

      {(dispute.status === "opened" || dispute.status === "negotiating") &&
        dispute.respondBy && (
          <p className="mt-4 text-sm text-sc-yellow-text">
            El vendedor debe responder antes del {formatDeadline(dispute.respondBy)}.
          </p>
        )}

      {dispute.status === "escalated" && (
        <p className="mt-4 text-sm text-sc-text-muted">
          En mediación de Starcrypt. Soporte revisará el caso pronto.
        </p>
      )}

      {dispute.resolution && dispute.status === "resolved" && (
        <p className="mt-4 text-sm text-sc-positive">
          Resuelta: {dispute.resolution.replace("_", " ")}
          {dispute.resolutionAmount
            ? ` (${formatFiatPrice({ amount: dispute.resolutionAmount, currency: "EUR" })})`
            : ""}
        </p>
      )}
    </div>
  );
}
