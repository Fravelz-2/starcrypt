import type { FiatCurrency } from "@/data/fiat-currencies";

export type FiatPaymentProvider = "mercadopago";

export type FiatPaymentStatus = "pending" | "processing" | "succeeded" | "failed";

export type FiatPayment = {
  id: string;
  orderId: string;
  buyerId: string;
  sellerId: string;
  provider: FiatPaymentProvider;
  amount: number;
  currency: FiatCurrency;
  platformFee: number;
  sellerAmount: number;
  status: FiatPaymentStatus;
  createdAt: string;
};

export type SellerPayout = {
  id: string;
  sellerId: string;
  amount: number;
  currency: FiatCurrency;
  method: "bank_transfer" | "mercadopago";
  status: "pending" | "completed";
  createdAt: string;
};

const PLATFORM_FEE_RATE = 0.02;
export const PLATFORM_FEE_PERCENT = Math.round(PLATFORM_FEE_RATE * 100);

export function calculatePlatformFee(amount: number): number {
  return Math.round(amount * PLATFORM_FEE_RATE * 100) / 100;
}

export function calculateSellerAmount(amount: number): number {
  return Math.round((amount - calculatePlatformFee(amount)) * 100) / 100;
}
