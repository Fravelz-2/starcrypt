import type { CryptoSymbol } from "@/types/marketplace";
import type { EscrowTransaction } from "@/types/escrow";
import type { FxRates } from "@/lib/fx/rates";
import { eurToCrypto, toEurAmount } from "@/lib/fx/rates";
import {
  getEscrowDepositAddress,
  getEscrowNetwork,
} from "@/lib/escrow/deposit-addresses";
import { ESCROW_TIMEOUT_MINUTES } from "@/types/escrow";

function generateEscrowId() {
  return `esc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export type CreateEscrowInput = {
  orderId: string;
  buyerId: string;
  sellerId: string;
  amount: number;
  symbol: CryptoSymbol;
  depositAddress?: string;
};

export async function createEscrowDeposit(
  input: CreateEscrowInput,
): Promise<EscrowTransaction> {
  await new Promise((resolve) => setTimeout(resolve, 600));

  const now = new Date();
  const expires = new Date(now.getTime() + ESCROW_TIMEOUT_MINUTES * 60 * 1000);

  return {
    id: generateEscrowId(),
    orderId: input.orderId,
    buyerId: input.buyerId,
    sellerId: input.sellerId,
    amount: input.amount,
    symbol: input.symbol,
    network: getEscrowNetwork(input.symbol),
    depositAddress: input.depositAddress ?? getEscrowDepositAddress(input.symbol),
    status: "awaiting_deposit",
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    expiresAt: expires.toISOString(),
  };
}

function convertEurToCrypto(
  eurAmount: number,
  symbol: CryptoSymbol,
  rates: FxRates,
): number {
  const amount = eurToCrypto(eurAmount, symbol, rates);
  const decimals =
    symbol === "SOL"
      ? 4
      : symbol === "USDC" || symbol === "USDT"
        ? 2
        : symbol === "BTC" || symbol === "LTC"
          ? 6
          : 4;
  const factor = 10 ** decimals;
  return Math.round(amount * factor) / factor;
}

export function computeCryptoAmountFromListing(
  listing: {
    priceFiat: { amount: number; currency: string };
    priceCrypto?: { amount: number; symbol: CryptoSymbol };
  },
  quantity: number,
  symbol: CryptoSymbol,
  rates: FxRates,
): number {
  if (listing.priceCrypto?.symbol === symbol) {
    return listing.priceCrypto.amount * quantity;
  }

  const unitEur = toEurAmount(
    listing.priceFiat.amount,
    listing.priceFiat.currency,
    rates,
  );
  return convertEurToCrypto(unitEur * quantity, symbol, rates);
}
