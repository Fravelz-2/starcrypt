import {
  createPublicClient,
  decodeEventLog,
  http,
  isAddress,
  parseAbiItem,
  type Hash,
} from "viem";
import { polygon } from "viem/chains";

import { isPolygonUsdcDeposit } from "@/lib/escrow/deposit-addresses";
import type { CryptoSymbol } from "@/types/marketplace";

/** USDC nativo en Polygon PoS */
const POLYGON_USDC_CONTRACT = "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359";

const TRANSFER_EVENT = parseAbiItem(
  "event Transfer(address indexed from, address indexed to, uint256 value)",
);

const STABLECOIN_DECIMALS = 6;

export type VerifyEscrowDepositInput = {
  txHash: string;
  depositAddress: string;
  amount: number;
  symbol: CryptoSymbol;
};

export type VerifyEscrowDepositResult = { ok: true } | { ok: false; reason: string };

function stablecoinUnits(amount: number): bigint {
  return BigInt(Math.round(amount * STABLECOIN_DECIMALS));
}

function verifyNonEvmTxHash(txHash: string): VerifyEscrowDepositResult {
  const normalized = txHash.trim();
  if (normalized.length < 16) {
    return { ok: false, reason: "Hash o ID de transacción inválido" };
  }
  return { ok: true };
}

async function verifyPolygonUsdcDeposit(
  input: VerifyEscrowDepositInput,
): Promise<VerifyEscrowDepositResult> {
  const txHash = input.txHash.trim();
  if (!/^0x[0-9a-fA-F]{64}$/.test(txHash)) {
    return { ok: false, reason: "Hash de transacción inválido" };
  }

  if (!isAddress(input.depositAddress)) {
    return { ok: false, reason: "Dirección de escrow inválida" };
  }

  if (!process.env.POLYGON_RPC_URL) {
    return {
      ok: false,
      reason: "RPC de Polygon no configurado para verificación on-chain",
    };
  }

  const client = createPublicClient({
    chain: polygon,
    transport: http(process.env.POLYGON_RPC_URL),
  });

  let receipt;
  try {
    receipt = await client.getTransactionReceipt({ hash: txHash as Hash });
  } catch {
    return { ok: false, reason: "No se encontró la transacción on-chain" };
  }

  if (receipt.status !== "success") {
    return { ok: false, reason: "La transacción on-chain no fue exitosa" };
  }

  const depositAddress = input.depositAddress.toLowerCase();
  const expectedUnits = stablecoinUnits(input.amount);
  let receivedUnits = BigInt(0);

  for (const log of receipt.logs) {
    if (log.address.toLowerCase() !== POLYGON_USDC_CONTRACT.toLowerCase()) continue;

    try {
      const decoded = decodeEventLog({
        abi: [TRANSFER_EVENT],
        data: log.data,
        topics: log.topics,
      });
      if (decoded.eventName !== "Transfer") continue;

      const { to, value } = decoded.args;
      if (to.toLowerCase() === depositAddress) {
        receivedUnits += value;
      }
    } catch {
      continue;
    }
  }

  if (receivedUnits < expectedUnits) {
    return { ok: false, reason: "Monto transferido insuficiente para este escrow" };
  }

  return { ok: true };
}

export async function verifyEscrowDepositTx(
  input: VerifyEscrowDepositInput,
): Promise<VerifyEscrowDepositResult> {
  if (input.symbol === "USDC" && isPolygonUsdcDeposit(input.symbol)) {
    return verifyPolygonUsdcDeposit(input);
  }

  if (input.symbol === "SOL") {
    return verifyNonEvmTxHash(input.txHash);
  }

  return { ok: false, reason: "Criptomoneda no soportada para escrow" };
}
