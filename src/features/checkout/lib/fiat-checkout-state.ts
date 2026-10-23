import { convertUnitPriceToCurrency } from "@/lib/fx/convert-price";
import { toEurAmount } from "@/lib/fx/rates";
import type { FxRates } from "@/lib/fx/rates";
import { resolveCheckoutCurrency } from "@/lib/checkout/checkout-currency";
import type { CreateOrderInput } from "@/types/order";
import type { Listing } from "@/types/marketplace";
import type { UserDisplayPreferences } from "@/types/user";

export function buildOrderInput(
  primary: { listing: Listing; quantity: number },
  preferences: UserDisplayPreferences,
  rates: FxRates,
): CreateOrderInput {
  const checkoutCurrency = resolveCheckoutCurrency(preferences);
  const unitEur = toEurAmount(
    primary.listing.priceFiat.amount,
    primary.listing.priceFiat.currency,
    rates,
  );
  const unitCharged = convertUnitPriceToCurrency(unitEur, checkoutCurrency, rates);

  return {
    listingId: primary.listing.id,
    listingTitle: primary.listing.title,
    listingSlug: primary.listing.slug,
    sellerId: primary.listing.sellerId,
    quantity: primary.quantity,
    amountFiat: unitCharged,
    currencyFiat: checkoutCurrency,
    checkoutCurrency,
    amountCrypto: primary.listing.priceCrypto?.amount,
    cryptoSymbol: primary.listing.priceCrypto?.symbol,
    paymentType: "fiat",
    paymentMethod: "fiat",
  };
}

export function buildCryptoOrderInput(
  primary: { listing: Listing; quantity: number },
  preferences: UserDisplayPreferences,
  rates: FxRates,
  crypto: { amount: number; symbol: CreateOrderInput["cryptoSymbol"] },
): CreateOrderInput {
  const checkoutCurrency = resolveCheckoutCurrency(preferences);
  const unitEur = toEurAmount(
    primary.listing.priceFiat.amount,
    primary.listing.priceFiat.currency,
    rates,
  );
  const unitCharged = convertUnitPriceToCurrency(unitEur, checkoutCurrency, rates);

  return {
    listingId: primary.listing.id,
    listingTitle: primary.listing.title,
    listingSlug: primary.listing.slug,
    sellerId: primary.listing.sellerId,
    quantity: primary.quantity,
    amountFiat: unitCharged,
    currencyFiat: checkoutCurrency,
    checkoutCurrency,
    amountCrypto: crypto.amount,
    cryptoSymbol: crypto.symbol,
    paymentType: "crypto",
    paymentMethod: "crypto",
  };
}

export type FiatCheckoutState = {
  loading: boolean;
  error: string | null;
};

export const initialFiatCheckoutState: FiatCheckoutState = {
  loading: false,
  error: null,
};

type FiatCheckoutAction = { type: "patch"; patch: Partial<FiatCheckoutState> };

export function fiatCheckoutReducer(
  state: FiatCheckoutState,
  action: FiatCheckoutAction,
): FiatCheckoutState {
  return action.type === "patch" ? { ...state, ...action.patch } : state;
}

export function computeCheckoutTotal(
  items: { listing: Listing; quantity: number }[],
  preferences: UserDisplayPreferences,
  rates: FxRates,
): {
  total: number;
  currency: ReturnType<typeof resolveCheckoutCurrency>;
  totalEur: number;
} {
  const currency = resolveCheckoutCurrency(preferences);
  const totalEur = items.reduce(
    (sum, { listing, quantity }) =>
      sum +
      toEurAmount(listing.priceFiat.amount, listing.priceFiat.currency, rates) *
        quantity,
    0,
  );
  const unitTotals = items.reduce((sum, { listing, quantity }) => {
    const unitEur = toEurAmount(
      listing.priceFiat.amount,
      listing.priceFiat.currency,
      rates,
    );
    return sum + convertUnitPriceToCurrency(unitEur, currency, rates) * quantity;
  }, 0);

  return { total: unitTotals, currency, totalEur };
}
