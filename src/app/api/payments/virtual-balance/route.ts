import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser } from "@/lib/firebase/server-auth";
import { VIRTUAL_TOP_UP_MAX } from "@/lib/payments/virtual-balance";
import {
  creditVirtualBalance,
  readVirtualWallet,
  VirtualTopUpError,
} from "@/lib/payments/virtual-wallet-server";

const TOP_UP_ERROR: Record<VirtualTopUpError["code"], string> = {
  invalid_amount: "Indica una cantidad mayor que 0.",
  above_limit: `El máximo por vez es ${VIRTUAL_TOP_UP_MAX.toLocaleString("es-ES")} en la moneda elegida.`,
  zero_credit: "Esa cantidad no llega a 0,01 €. Prueba con una cifra mayor.",
  unknown_currency: "Esa moneda no está disponible.",
};

export async function GET(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const user = await getRequestUser(request);
    if (!user) return jsonError("No autorizado", 401);

    const { wallet, ledger } = await readVirtualWallet(user.uid, getAdminDb());
    return jsonOk({
      balanceEur: wallet.balanceEur,
      assignedEur: wallet.assignedEur,
      ledger,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const user = await getRequestUser(request);
    if (!user) return jsonError("No autorizado", 401);

    const body = (await request.json().catch(() => null)) as {
      amount?: unknown;
      currency?: unknown;
    } | null;
    if (!body || typeof body.amount !== "number" || typeof body.currency !== "string") {
      return jsonError("Indica una cantidad y una moneda.", 400);
    }

    const { wallet, ledger } = await creditVirtualBalance(
      { uid: user.uid, amount: body.amount, currency: body.currency },
      getAdminDb(),
    );
    return jsonOk({
      balanceEur: wallet.balanceEur,
      assignedEur: wallet.assignedEur,
      ledger,
    });
  } catch (error) {
    if (error instanceof VirtualTopUpError) {
      return jsonError(TOP_UP_ERROR[error.code], 400);
    }
    return handleApiError(error);
  }
}
