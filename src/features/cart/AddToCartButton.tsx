"use client";

import { useEffect, useState } from "react";

import { useCart } from "@/contexts/cart-context";
import { Button } from "@/components/ui/button";

type AddToCartButtonProps = {
  listingId: string;
  variant?: "default" | "secondary";
  size?: "default" | "lg";
  className?: string;
};

export function AddToCartButton({
  listingId,
  variant = "secondary",
  size = "lg",
  className,
}: AddToCartButtonProps) {
  const { addItem, hasItem } = useCart();
  const inCart = hasItem(listingId);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 2500);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  function handleClick() {
    addItem(listingId);
    if (!inCart) {
      setFeedback("Producto añadido al carrito");
    }
  }

  return (
    <div className={className}>
      <Button
        type="button"
        variant={variant}
        size={size}
        className="w-full sm:w-auto"
        onClick={handleClick}
        aria-describedby={feedback ? `cart-feedback-${listingId}` : undefined}
      >
        {inCart ? "Ya en el carrito" : "Añadir al carrito"}
      </Button>
      {feedback && (
        <p
          id={`cart-feedback-${listingId}`}
          role="status"
          aria-live="polite"
          className="mt-2 text-sm text-sc-positive"
        >
          {feedback}
        </p>
      )}
    </div>
  );
}
