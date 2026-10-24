import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser } from "@/lib/firebase/server-auth";
import { readVirtualWallet } from "@/lib/payments/virtual-wallet-server";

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
