import type { VerifiedUser } from "@/lib/firebase/server-auth";
import type { EscrowStatus, EscrowTransaction } from "@/types/escrow";

export class EscrowTransitionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EscrowTransitionError";
  }
}

export async function assertEscrowStatusTransition(
  user: VerifiedUser,
  escrow: EscrowTransaction,
  sellerId: string | null,
  nextStatus: EscrowStatus,
): Promise<void> {
  const isBuyer = escrow.buyerId === user.uid;
  const isSeller = sellerId !== null && escrow.sellerId === sellerId;

  if (nextStatus === "shipped") {
    if (!isSeller) throw new EscrowTransitionError("No autorizado");
    if (escrow.status !== "funds_locked") {
      throw new EscrowTransitionError("Estado de escrow inválido");
    }
    return;
  }

  if (nextStatus === "released") {
    if (!isBuyer) throw new EscrowTransitionError("No autorizado");
    if (escrow.status !== "shipped") {
      throw new EscrowTransitionError("El envío debe estar confirmado por el vendedor");
    }
    return;
  }

  throw new EscrowTransitionError("Transición de escrow no permitida");
}
