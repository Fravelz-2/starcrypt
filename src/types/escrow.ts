import type { CryptoSymbol } from "@/types/marketplace";

export type EscrowStatus =
  | "awaiting_deposit"
  | "funds_locked"
  | "shipped"
  | "released"
  | "disputed"
  | "refunded";

export type EscrowTransaction = {
  id: string;
  orderId: string;
  buyerId: string;
  sellerId: string;
  amount: number;
  symbol: CryptoSymbol;
  network: string;
  depositAddress: string;
  txHash?: string;
  status: EscrowStatus;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
};

export const ESCROW_TIMEOUT_MINUTES = 30;
