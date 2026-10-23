import type { CheckoutFiatCurrency } from "@/data/fiat-currencies";
import { getAdminDb } from "@/lib/firebase/admin";
import { convertUnitPriceToCurrency } from "@/lib/fx/convert-price";
import {
  getEurToFiatRate,
  getFxRates,
  roundFiatAmount,
  toEurAmount,
  type FxRates,
} from "@/lib/fx/rates";
import { sellerIdFromUid } from "@/lib/firestore/utils";
import { resolveCheckoutCurrency } from "@/lib/payments/currency-routing";
import {
  getMaxOrderQuantity,
  isListingPurchasable,
} from "@/lib/marketplace/listing-status";
import type { CreateOrderInput } from "@/types/order";
import type { Listing, PaymentMethod } from "@/types/marketplace";
import type { FiatCurrency } from "@/types/marketplace";

export class OrderValidationError extends Error {
  constructor(
    message: string,
    readonly code:
      | "LISTING_NOT_FOUND"
      | "LISTING_UNAVAILABLE"
      | "LISTING_MISMATCH"
      | "SELLER_MISMATCH"
      | "SELF_PURCHASE"
      | "INVALID_QUANTITY"
      | "INSUFFICIENT_STOCK"
      | "PRICE_MISMATCH"
      | "CURRENCY_MISMATCH"
      | "PAYMENT_METHOD_MISMATCH"
      | "CHECKOUT_CURRENCY_UNSUPPORTED",
  ) {
    super(message);
    this.name = "OrderValidationError";
  }
}

function listingAcceptsPayment(
  methods: PaymentMethod[],
  paymentType: "fiat" | "crypto",
) {
  if (methods.includes("both")) return true;
  return methods.includes(paymentType);
}

export type ValidateOrderOptions = {
  checkoutCurrency?: FiatCurrency;
  rates?: FxRates;
  /** Firebase uid of the buyer (blocks buying own listing). */
  buyerUid?: string;
  /** Seller profile id of the buyer, if they also sell. */
  buyerSellerId?: string;
};

export type ValidatedOrderResult = {
  order: CreateOrderInput & { amountFiat: number; currencyFiat: FiatCurrency };
  total: number;
  totalEur: number;
  checkoutCurrency: CheckoutFiatCurrency;
  fxRateAtCheckout: number;
};

function amountTolerance(currency: FiatCurrency): number {
  const meta = currency;
  if (meta === "CLP" || meta === "COP" || meta === "PYG") return 1;
  return 0.02;
}

export async function validateCreateOrderInput(
  input: CreateOrderInput,
  options: ValidateOrderOptions = {},
): Promise<ValidatedOrderResult> {
  const listingSnap = await getAdminDb()
    .collection("listings")
    .doc(input.listingId)
    .get();
  if (!listingSnap.exists) {
    throw new OrderValidationError("Listing no encontrado", "LISTING_NOT_FOUND");
  }

  const listing = { id: listingSnap.id, ...listingSnap.data() } as Listing;

  if (!isListingPurchasable(listing)) {
    throw new OrderValidationError("Listing no disponible", "LISTING_UNAVAILABLE");
  }
  if (listing.slug !== input.listingSlug) {
    throw new OrderValidationError("Listing no coincide", "LISTING_MISMATCH");
  }
  if (listing.sellerId !== input.sellerId) {
    throw new OrderValidationError("Vendedor no coincide", "SELLER_MISMATCH");
  }

  const buyerSellerId =
    options.buyerSellerId ??
    (options.buyerUid ? sellerIdFromUid(options.buyerUid) : undefined);
  if (buyerSellerId && buyerSellerId === listing.sellerId) {
    throw new OrderValidationError(
      "No puedes comprar tu propio listing",
      "SELF_PURCHASE",
    );
  }

  if (!Number.isInteger(input.quantity) || input.quantity < 1) {
    throw new OrderValidationError("Cantidad inválida", "INVALID_QUANTITY");
  }
  if (listing.stock !== undefined && input.quantity > listing.stock) {
    throw new OrderValidationError(
      "No hay suficientes unidades disponibles",
      "INSUFFICIENT_STOCK",
    );
  }
  const maxQuantity = getMaxOrderQuantity(listing);
  if (input.quantity > maxQuantity) {
    throw new OrderValidationError("Cantidad inválida", "INVALID_QUANTITY");
  }
  if (!listingAcceptsPayment(listing.paymentMethods, input.paymentType)) {
    throw new OrderValidationError(
      "Método de pago no aceptado por el listing",
      "PAYMENT_METHOD_MISMATCH",
    );
  }

  const rates = options.rates ?? (await getFxRates());
  const checkoutCurrency = resolveCheckoutCurrency(
    options.checkoutCurrency ?? input.checkoutCurrency ?? input.currencyFiat,
  );

  const unitEur = toEurAmount(
    listing.priceFiat.amount,
    listing.priceFiat.currency,
    rates,
  );
  const totalEur = unitEur * input.quantity;
  const unitCharged = convertUnitPriceToCurrency(unitEur, checkoutCurrency, rates);
  const totalCharged = roundFiatAmount(unitCharged * input.quantity, checkoutCurrency);
  const fxRateAtCheckout = getEurToFiatRate(checkoutCurrency, rates);

  // Server price lock: never trust client amount. Optional client hint is
  // compared only when present; charged amount always comes from listing + FX.
  const tolerance = amountTolerance(checkoutCurrency);
  if (
    typeof input.amountFiat === "number" &&
    Number.isFinite(input.amountFiat) &&
    Math.abs(input.amountFiat - unitCharged) > tolerance
  ) {
    throw new OrderValidationError(
      "Precio no coincide con el catálogo",
      "PRICE_MISMATCH",
    );
  }
  if (input.currencyFiat && input.currencyFiat !== checkoutCurrency) {
    throw new OrderValidationError("Moneda de cobro no válida", "CURRENCY_MISMATCH");
  }

  const order: CreateOrderInput & {
    amountFiat: number;
    currencyFiat: FiatCurrency;
  } = {
    ...input,
    listingTitle: listing.title,
    amountFiat: unitCharged,
    currencyFiat: checkoutCurrency,
    amountFiatCanonical: listing.priceFiat.amount,
    currencyFiatCanonical: listing.priceFiat.currency,
    fxRateAtCheckout,
    checkoutCurrency,
    amountCrypto: listing.priceCrypto?.amount,
    cryptoSymbol: listing.priceCrypto?.symbol,
  };

  return {
    order,
    total: totalCharged,
    totalEur,
    checkoutCurrency,
    fxRateAtCheckout,
  };
}
