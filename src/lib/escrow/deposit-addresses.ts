import type { CryptoSymbol } from "@/types/marketplace";

/** Criptos aceptadas en checkout crypto / escrow. */
export const ESCROW_DEPOSIT_SYMBOLS = [
  "USDC",
  "SOL",
] as const satisfies readonly CryptoSymbol[];

export type EscrowDepositSymbol = (typeof ESCROW_DEPOSIT_SYMBOLS)[number];

const DEFAULT_USDC_ADDRESS = "0x2729825B00736Fa03BB4C9cd9c1C993FC2536Aeb";
const DEFAULT_SOL_ADDRESS = "4MFA9s257GmZZzibWNBSg4re4gXNzUgB7DA3kUoL9xcK";

export function isEscrowDepositSymbol(symbol: string): symbol is EscrowDepositSymbol {
  return (ESCROW_DEPOSIT_SYMBOLS as readonly string[]).includes(symbol);
}

export function getDefaultEscrowSymbol(): EscrowDepositSymbol {
  return "USDC";
}

export function getEscrowNetwork(symbol: CryptoSymbol): string {
  switch (symbol) {
    case "USDC":
      return "Polygon (USDC)";
    case "SOL":
      return "Solana";
    default:
      return "Mainnet";
  }
}

function readEnvAddress(key: string): string | undefined {
  const value = process.env[key]?.trim();
  return value || undefined;
}

function resolveUsdcDepositAddress(): string {
  return (
    readEnvAddress("NEXT_PUBLIC_ESCROW_DEPOSIT_ADDRESS_USDC") ??
    readEnvAddress("NEXT_PUBLIC_ESCROW_DEPOSIT_ADDRESS_POL") ??
    DEFAULT_USDC_ADDRESS
  );
}

function resolveSolDepositAddress(): string {
  return (
    readEnvAddress("NEXT_PUBLIC_ESCROW_DEPOSIT_ADDRESS_SOL") ?? DEFAULT_SOL_ADDRESS
  );
}

export function getEscrowDepositAddress(symbol: CryptoSymbol): string {
  if (symbol === "USDC") return resolveUsdcDepositAddress();
  if (symbol === "SOL") return resolveSolDepositAddress();
  return "";
}

export function hasEscrowDepositAddress(symbol: CryptoSymbol): boolean {
  return isEscrowDepositSymbol(symbol) && Boolean(getEscrowDepositAddress(symbol));
}

export function isPolygonUsdcDeposit(symbol: CryptoSymbol): boolean {
  return symbol === "USDC";
}
