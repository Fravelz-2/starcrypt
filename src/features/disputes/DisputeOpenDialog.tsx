"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { focusInput } from "@/lib/focus-ring";
import { openDispute } from "@/lib/disputes/client-api";
import { DISPUTE_REASON_LABELS, type DisputeReason } from "@/types/dispute";
import type { Order } from "@/types/order";

type DisputeOpenDialogProps = {
  order: Order;
  onOpened: (disputeId: string) => void;
  trigger?: React.ReactNode;
};

export function DisputeOpenDialog({
  order,
  onOpened,
  trigger,
}: DisputeOpenDialogProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<DisputeReason>("not_received");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (details.trim().length < 10) {
      setError("Describe el problema con al menos 10 caracteres.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const dispute = await openDispute({
        orderId: order.id,
        reason,
        reasonDetails: details.trim(),
      });
      setOpen(false);
      setDetails("");
      onOpened(dispute.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo abrir la disputa");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="outline" size="sm">
            Abrir disputa
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Abrir disputa</DialogTitle>
          <DialogDescription>
            Pedido: {order.listingTitle}. Los fondos quedarán retenidos mientras se
            resuelve el conflicto.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="dispute-reason">Motivo</Label>
            <Select value={reason} onValueChange={(v) => setReason(v as DisputeReason)}>
              <SelectTrigger id="dispute-reason">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(DISPUTE_REASON_LABELS) as DisputeReason[]).map((key) => (
                  <SelectItem key={key} value={key}>
                    {DISPUTE_REASON_LABELS[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label id="dispute-details-label" htmlFor="dispute-details">
              Detalle
            </Label>
            <textarea
              id="dispute-details"
              aria-labelledby="dispute-details-label"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Explica qué ocurrió con el pedido…"
              rows={4}
              className={[
                "flex w-full rounded-lg border border-sc-border bg-sc-bg px-3 py-2",
                "text-sm text-sc-text placeholder:text-sc-text-muted",
                focusInput,
              ].join(" ")}
            />
          </div>
          {error && <p className="text-sm text-sc-negative">{error}</p>}
          <Button onClick={() => void handleSubmit()} disabled={submitting}>
            {submitting ? "Abriendo…" : "Abrir disputa"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
