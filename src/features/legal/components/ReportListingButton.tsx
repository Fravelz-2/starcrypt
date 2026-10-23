"use client";

import { useState } from "react";
import { FlagIcon } from "lucide-react";

import { reportListing } from "@/lib/legal/client-api";
import { focusInput } from "@/lib/focus-ring";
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

const REPORT_REASONS = [
  { value: "illegal", label: "Contenido ilegal" },
  { value: "counterfeit", label: "Producto falsificado" },
  { value: "fraud", label: "Fraude o estafa" },
  { value: "ip_infringement", label: "Infracción de propiedad intelectual" },
  { value: "other", label: "Otro motivo" },
] as const;

type ReportListingButtonProps = {
  listingId: string;
  listingSlug: string;
  listingTitle: string;
};

export function ReportListingButton({
  listingId,
  listingSlug,
  listingTitle,
}: ReportListingButtonProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] =
    useState<(typeof REPORT_REASONS)[number]["value"]>("illegal");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (details.trim().length < 10) {
      setError("Describe el motivo con al menos 10 caracteres.");
      return;
    }
    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      await reportListing({
        listingId,
        listingSlug,
        listingTitle,
        reason,
        details: details.trim(),
      });
      setMessage("Denuncia enviada. La revisaremos lo antes posible.");
      setDetails("");
    } catch {
      setError("No se pudo enviar la denuncia. Inténtalo más tarde.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="gap-2 text-sc-text-muted"
        >
          <FlagIcon className="size-4" />
          Denunciar
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Denunciar publicación</DialogTitle>
          <DialogDescription>
            Informa si &quot;{listingTitle}&quot; infringe nuestras normas. Revisaremos
            el caso en un plazo orientativo de 5 días hábiles.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label id="report-reason-label" htmlFor="report-reason">
              Motivo
            </Label>
            <Select
              value={reason}
              onValueChange={(value) =>
                setReason(value as (typeof REPORT_REASONS)[number]["value"])
              }
            >
              <SelectTrigger id="report-reason" aria-labelledby="report-reason-label">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REPORT_REASONS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label id="report-details-label" htmlFor="report-details">
              Detalles
            </Label>
            <textarea
              id="report-details"
              aria-labelledby="report-details-label"
              rows={4}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Describe por qué consideras que esta publicación debe retirarse..."
              className={[
                "flex w-full rounded-lg border border-sc-border bg-sc-bg px-3 py-2",
                "text-sm text-sc-text placeholder:text-sc-text-muted",
                focusInput,
              ].join(" ")}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-sc-negative">
              {error}
            </p>
          )}
          {message && (
            <p role="status" className="text-sm text-sc-positive">
              {message}
            </p>
          )}
          <Button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={submitting}
          >
            Enviar denuncia
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
