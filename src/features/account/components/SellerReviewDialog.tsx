"use client";

import { useState } from "react";
import { StarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/cn";
import { focusInput, focusRing } from "@/lib/focus-ring";
import type { Order } from "@/types/order";

type SellerReviewDialogProps = {
  order: Order | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: {
    orderId: string;
    rating: number;
    comment?: string;
  }) => Promise<void>;
};

export function SellerReviewDialog({
  order,
  open,
  onOpenChange,
  onSubmit,
}: SellerReviewDialogProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setRating(0);
    setComment("");
    setError(null);
  }

  async function handleSubmit() {
    if (!order || rating < 1) {
      setError("Selecciona una puntuación de 1 a 5 estrellas.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        orderId: order.id,
        rating,
        comment: comment.trim() || undefined,
      });
      resetForm();
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar la valoración.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) resetForm();
        onOpenChange(next);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Valorar vendedor</DialogTitle>
          <DialogDescription>
            {order ? (
              <>
                Cuéntanos tu experiencia con la compra de «{order.listingTitle}». Solo
                los compradores con pedido entregado pueden valorar.
              </>
            ) : (
              "Selecciona un pedido entregado para valorar al vendedor."
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div>
            <Label className="mb-2 block">Puntuación</Label>
            <div
              className="flex gap-1"
              role="radiogroup"
              aria-label="Puntuación del vendedor"
            >
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} estrellas`}
                  className={cn(
                    "rounded-md p-2 transition-colors hover:bg-sc-bg-elevated",
                    focusRing,
                  )}
                  onClick={() => setRating(value)}
                >
                  <StarIcon
                    className={cn(
                      "size-6",
                      value <= rating
                        ? "fill-sc-yellow-text text-sc-yellow-text"
                        : "text-sc-text-muted",
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label id="review-comment-label" htmlFor="review-comment">
              Comentario (opcional)
            </Label>
            <textarea
              id="review-comment"
              aria-labelledby="review-comment-label"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              maxLength={500}
              rows={3}
              className={cn(
                "mt-2 w-full rounded-md border border-sc-border bg-sc-bg px-3 py-2",
                "text-sm text-sc-text placeholder:text-sc-text-muted",
                focusInput,
              )}
              placeholder="¿Qué tal fue la experiencia de compra?"
            />
          </div>

          {error && <p className="text-sm text-sc-negative">{error}</p>}
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancelar
          </Button>
          <Button onClick={() => void handleSubmit()} disabled={saving || rating < 1}>
            {saving ? "Enviando..." : "Enviar valoración"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
