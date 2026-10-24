/** Saldo de respaldo que se asigna al abrir la cuenta. No se compra. */
export const ASSIGNED_VIRTUAL_BALANCE_EUR = 500;

export type VirtualLedgerState = "assigned" | "spent" | "refunded";

export type VirtualWallet = {
  balanceEur: number;
  assignedEur: number;
  updatedAt: string;
};

export type VirtualLedgerEntry = {
  id: string;
  state: VirtualLedgerState;
  /** Positivo acredita; negativo descuenta. */
  amountEur: number;
  balanceAfterEur: number;
  orderId?: string;
  note: string;
  createdAt: string;
};

export type VirtualSpendResult =
  | { ok: true; wallet: VirtualWallet; entry: VirtualLedgerEntry }
  | { ok: false; code: "invalid_amount" | "insufficient"; balanceEur: number };

export function roundEur(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function openAssignedWallet(
  now: string,
  entryId = "assign-opening",
): { wallet: VirtualWallet; entry: VirtualLedgerEntry } {
  const amount = ASSIGNED_VIRTUAL_BALANCE_EUR;
  return {
    wallet: {
      balanceEur: amount,
      assignedEur: amount,
      updatedAt: now,
    },
    entry: {
      id: entryId,
      state: "assigned",
      amountEur: amount,
      balanceAfterEur: amount,
      note: "Saldo asignado de respaldo. No es una compra.",
      createdAt: now,
    },
  };
}

export function planVirtualSpend(input: {
  wallet: VirtualWallet;
  amountEur: number;
  orderId: string;
  now: string;
  entryId: string;
}): VirtualSpendResult {
  const amount = roundEur(input.amountEur);
  const balance = roundEur(input.wallet.balanceEur);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, code: "invalid_amount", balanceEur: balance };
  }
  if (amount > balance) {
    return { ok: false, code: "insufficient", balanceEur: balance };
  }

  const balanceAfter = roundEur(balance - amount);
  return {
    ok: true,
    wallet: {
      ...input.wallet,
      balanceEur: balanceAfter,
      updatedAt: input.now,
    },
    entry: {
      id: input.entryId,
      state: "spent",
      amountEur: -amount,
      balanceAfterEur: balanceAfter,
      orderId: input.orderId,
      note: "Pago con dinero virtual asignado.",
      createdAt: input.now,
    },
  };
}

export function planVirtualRefund(input: {
  wallet: VirtualWallet;
  amountEur: number;
  orderId: string;
  now: string;
  entryId: string;
  note?: string;
}): VirtualSpendResult {
  const amount = roundEur(input.amountEur);
  const balance = roundEur(input.wallet.balanceEur);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, code: "invalid_amount", balanceEur: balance };
  }

  const balanceAfter = roundEur(balance + amount);
  return {
    ok: true,
    wallet: {
      ...input.wallet,
      balanceEur: balanceAfter,
      updatedAt: input.now,
    },
    entry: {
      id: input.entryId,
      state: "refunded",
      amountEur: amount,
      balanceAfterEur: balanceAfter,
      orderId: input.orderId,
      note: input.note ?? "Devolución del dinero virtual asignado.",
      createdAt: input.now,
    },
  };
}
