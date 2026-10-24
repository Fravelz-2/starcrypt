/** Saldo de respaldo que se asigna al abrir la cuenta. No se compra. */
export const ASSIGNED_VIRTUAL_BALANCE_EUR = 500;

/** Cifra máxima que se puede agregar de una vez, en cualquier moneda. */
export const VIRTUAL_TOP_UP_MAX = 1_000_000;

export type VirtualLedgerState = "assigned" | "added" | "spent" | "refunded";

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
  /** Cifra agregada en la moneda elegida, antes de pasarla a euros. */
  sourceAmount?: number;
  sourceCurrency?: string;
  note: string;
  createdAt: string;
};

export type VirtualSpendResult =
  | { ok: true; wallet: VirtualWallet; entry: VirtualLedgerEntry }
  | { ok: false; code: "invalid_amount" | "insufficient"; balanceEur: number };

export type VirtualTopUpResult =
  | { ok: true; wallet: VirtualWallet; entry: VirtualLedgerEntry }
  | {
      ok: false;
      code: "invalid_amount" | "above_limit" | "zero_credit";
      balanceEur: number;
    };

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

export function planVirtualTopUp(input: {
  wallet: VirtualWallet;
  /** Cifra ya redondeada en la moneda elegida. El tope es esta cifra, no su valor en euros. */
  sourceAmount: number;
  sourceCurrency: string;
  /** Contravalor en euros, ya redondeado. */
  amountEur: number;
  now: string;
  entryId: string;
}): VirtualTopUpResult {
  const balance = roundEur(input.wallet.balanceEur);
  if (!Number.isFinite(input.sourceAmount) || input.sourceAmount <= 0) {
    return { ok: false, code: "invalid_amount", balanceEur: balance };
  }
  if (input.sourceAmount > VIRTUAL_TOP_UP_MAX) {
    return { ok: false, code: "above_limit", balanceEur: balance };
  }

  const credit = roundEur(input.amountEur);
  if (!Number.isFinite(credit) || credit <= 0) {
    return { ok: false, code: "zero_credit", balanceEur: balance };
  }

  const balanceAfter = roundEur(balance + credit);
  return {
    ok: true,
    wallet: {
      ...input.wallet,
      balanceEur: balanceAfter,
      updatedAt: input.now,
    },
    entry: {
      id: input.entryId,
      state: "added",
      amountEur: credit,
      balanceAfterEur: balanceAfter,
      sourceAmount: input.sourceAmount,
      sourceCurrency: input.sourceCurrency,
      note: "Saldo virtual agregado. No es una compra.",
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
