import { formatFiatPrice } from "@/lib/format-price";
import { PLATFORM_FEE_PERCENT } from "@/types/payment";
import type { FiatCurrency } from "@/types/marketplace";

type CheckoutFeeSummaryProps = {
  total: number;
  platformFee: number;
  sellerAmount: number;
  currency: FiatCurrency;
  /** Si true, muestra totales con prefijo ≈ € en lugar de formatFiatPrice. */
  approximateEur?: boolean;
};

export function CheckoutFeeSummary({
  total,
  platformFee,
  sellerAmount,
  currency,
  approximateEur = false,
}: CheckoutFeeSummaryProps) {
  const formatTotal = approximateEur
    ? `≈ €${total.toFixed(2)}`
    : formatFiatPrice({ amount: total, currency });
  const formatFee = approximateEur
    ? `≈ €${platformFee.toFixed(2)}`
    : formatFiatPrice({ amount: platformFee, currency });
  const formatSeller = approximateEur
    ? `≈ €${sellerAmount.toFixed(2)}`
    : formatFiatPrice({ amount: sellerAmount, currency });

  return (
    <div className="rounded-lg border border-sc-border bg-sc-bg-elevated p-4 text-sm">
      <div className="flex justify-between text-sc-text-muted">
        <span>Total comprador</span>
        <span>{formatTotal}</span>
      </div>
      <div className="mt-2 flex justify-between text-sc-text-muted">
        <span>Comisión plataforma ({PLATFORM_FEE_PERCENT}%)</span>
        <span>{formatFee}</span>
      </div>
      <div className="mt-2 flex justify-between font-semibold text-sc-positive">
        <span>Vendedor recibe</span>
        <span>{formatSeller}</span>
      </div>
    </div>
  );
}
