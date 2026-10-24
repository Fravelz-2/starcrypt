import type { CryptoSymbol, FiatCurrency, PaymentMethod } from "@/types/marketplace";

export type OrderStatus =
  | "created"
  | "awaiting_payment"
  /** @deprecated Legacy alias of awaiting_payment — normalize on read. */
  | "pending_payment"
  | "paid"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentType = "fiat" | "crypto";

/** Rail de liquidación. Ausente en pedidos viejos de Mercado Pago. */
export type PaymentRail = "mercadopago" | "virtual";

export type Order = {
  id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  listingTitle: string;
  listingSlug: string;
  quantity: number;
  /** Unit price in charged currency. */
  amountFiat: number;
  currencyFiat: FiatCurrency;
  /** Original listing unit price (canonical, usually EUR). */
  amountFiatCanonical?: number;
  currencyFiatCanonical?: FiatCurrency;
  fxRateAtCheckout?: number;
  checkoutCurrency?: FiatCurrency;
  amountCrypto?: number;
  cryptoSymbol?: CryptoSymbol;
  paymentType: PaymentType;
  paymentMethod: PaymentMethod;
  paymentRail?: PaymentRail;
  status: OrderStatus;
  /** True when payment succeeded but inventory could not be decremented. */
  stockConflict?: boolean;
  stockConflictReason?: string;
  disputeId?: string;
  shippedAt?: string;
  holdUntil?: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateOrderInput = {
  listingId: string;
  listingTitle: string;
  listingSlug: string;
  sellerId: string;
  quantity: number;
  /** Optional client hint; server always locks from listing + FX. */
  amountFiat?: number;
  currencyFiat?: FiatCurrency;
  amountFiatCanonical?: number;
  currencyFiatCanonical?: FiatCurrency;
  fxRateAtCheckout?: number;
  checkoutCurrency?: FiatCurrency;
  amountCrypto?: number;
  cryptoSymbol?: CryptoSymbol;
  paymentType: PaymentType;
  paymentMethod: PaymentMethod;
};

export type DraftListing = {
  title: string;
  description: string;
  categoryId: string;
  priceFiat: number;
  priceCrypto?: number;
  cryptoSymbol?: CryptoSymbol;
  paymentMethods: PaymentMethod[];
  stock: number;
  status?: "draft" | "pending" | "active";
};
