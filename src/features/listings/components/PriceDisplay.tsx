import { formatCryptoPrice, formatFiatPrice } from "@/lib/format-price";
import { cn } from "@/lib/cn";
import type { PriceCrypto, PriceFiat } from "@/types/marketplace";

type PriceDisplayProps = {
  priceFiat: PriceFiat;
  priceCrypto?: PriceCrypto;
  cryptoIsEstimate?: boolean;
  compact?: boolean;
  className?: string;
};

export function PriceDisplay({
  priceFiat,
  priceCrypto,
  cryptoIsEstimate = false,
  compact = false,
  className,
}: PriceDisplayProps) {
  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      <p className={cn("font-bold text-sc-text", compact ? "text-lg" : "text-2xl")}>
        {formatFiatPrice(priceFiat)}
      </p>
      {priceCrypto && (
        <p className={cn("text-sc-yellow-text", compact ? "text-sm" : "text-base")}>
          {cryptoIsEstimate ? "≈ " : ""}
          {formatCryptoPrice(priceCrypto)}
        </p>
      )}
    </div>
  );
}
