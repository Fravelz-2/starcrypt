import "server-only";

import type { Firestore } from "firebase-admin/firestore";

import { isFiatCurrency } from "@/data/fiat-currencies";
import { getAdminDb } from "@/lib/firebase/admin";
import { getFxRates, roundFiatAmount, toEurAmount } from "@/lib/fx/rates";
import {
  openAssignedWallet,
  planVirtualRefund,
  planVirtualSpend,
  planVirtualTopUp,
  roundEur,
  type VirtualLedgerEntry,
  type VirtualWallet,
} from "@/lib/payments/virtual-balance";

export class VirtualTopUpError extends Error {
  readonly code: "invalid_amount" | "above_limit" | "zero_credit" | "unknown_currency";

  constructor(code: VirtualTopUpError["code"]) {
    super(code);
    this.name = "VirtualTopUpError";
    this.code = code;
  }
}

export class InsufficientVirtualBalanceError extends Error {
  readonly code = "INSUFFICIENT_VIRTUAL_BALANCE" as const;

  constructor(
    readonly balanceEur: number,
    readonly requiredEur: number,
  ) {
    super("Saldo virtual insuficiente. Este dinero se asigna, no se compra.");
    this.name = "InsufficientVirtualBalanceError";
  }
}

type ChargeDoc = {
  uid: string;
  amountEur: number;
  entryId: string;
  state: "spent" | "refunded";
  createdAt: string;
};

function isWallet(value: unknown): value is VirtualWallet {
  if (!value || typeof value !== "object") return false;
  const wallet = value as VirtualWallet;
  return (
    typeof wallet.balanceEur === "number" &&
    typeof wallet.assignedEur === "number" &&
    typeof wallet.updatedAt === "string"
  );
}

function entryId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function readVirtualWallet(
  uid: string,
  db: Firestore = getAdminDb(),
): Promise<{ wallet: VirtualWallet; ledger: VirtualLedgerEntry[] }> {
  const userRef = db.collection("users").doc(uid);
  const now = new Date().toISOString();
  const snap = await userRef.get();
  const current = snap.exists ? snap.data()?.virtualWallet : undefined;

  if (!isWallet(current)) {
    const opened = openAssignedWallet(now, entryId("assign"));
    await userRef.set({ virtualWallet: opened.wallet }, { merge: true });
    await userRef.collection("virtual_ledger").doc(opened.entry.id).set(opened.entry);
    return { wallet: opened.wallet, ledger: [opened.entry] };
  }

  const ledgerSnap = await userRef
    .collection("virtual_ledger")
    .orderBy("createdAt", "desc")
    .limit(8)
    .get();
  const ledger = ledgerSnap.docs.map(
    (doc) => ({ id: doc.id, ...doc.data() }) as VirtualLedgerEntry,
  );
  return { wallet: current, ledger };
}

export async function creditVirtualBalance(
  input: { uid: string; amount: number; currency: string },
  db: Firestore = getAdminDb(),
): Promise<{ wallet: VirtualWallet; ledger: VirtualLedgerEntry[] }> {
  if (!isFiatCurrency(input.currency)) {
    throw new VirtualTopUpError("unknown_currency");
  }

  const sourceAmount = roundFiatAmount(input.amount, input.currency);
  const rates = await getFxRates();
  const amountEur = roundEur(toEurAmount(sourceAmount, input.currency, rates));
  const userRef = db.collection("users").doc(input.uid);
  const now = new Date().toISOString();

  await db.runTransaction(async (transaction) => {
    const userSnap = await transaction.get(userRef);
    let wallet = isWallet(userSnap.data()?.virtualWallet)
      ? userSnap.data()?.virtualWallet
      : null;
    if (!wallet) {
      const opened = openAssignedWallet(now, entryId("assign"));
      wallet = opened.wallet;
      transaction.set(userRef, { virtualWallet: opened.wallet }, { merge: true });
      transaction.set(
        userRef.collection("virtual_ledger").doc(opened.entry.id),
        opened.entry,
      );
    }

    const topped = planVirtualTopUp({
      wallet,
      sourceAmount,
      sourceCurrency: input.currency,
      amountEur,
      now,
      entryId: entryId("add"),
    });
    if (!topped.ok) {
      throw new VirtualTopUpError(topped.code);
    }

    transaction.set(userRef, { virtualWallet: topped.wallet }, { merge: true });
    transaction.set(
      userRef.collection("virtual_ledger").doc(topped.entry.id),
      topped.entry,
    );
  });

  return readVirtualWallet(input.uid, db);
}

export async function chargeVirtualBalance(
  input: { uid: string; orderId: string; amountEur: number },
  db: Firestore = getAdminDb(),
): Promise<{ balanceEur: number; entryId: string; duplicate: boolean }> {
  const amountEur = roundEur(input.amountEur);
  const userRef = db.collection("users").doc(input.uid);
  const chargeRef = db.collection("virtual_charges").doc(input.orderId);
  const now = new Date().toISOString();

  return db.runTransaction(async (transaction) => {
    const [userSnap, chargeSnap] = await Promise.all([
      transaction.get(userRef),
      transaction.get(chargeRef),
    ]);

    const existing = chargeSnap.exists ? (chargeSnap.data() as ChargeDoc) : null;
    if (existing?.state === "spent" || existing?.state === "refunded") {
      const wallet = userSnap.data()?.virtualWallet as VirtualWallet | undefined;
      return {
        balanceEur: roundEur(wallet?.balanceEur ?? 0),
        entryId: existing.entryId,
        duplicate: true,
      };
    }

    let wallet = isWallet(userSnap.data()?.virtualWallet)
      ? userSnap.data()?.virtualWallet
      : null;
    if (!wallet) {
      const opened = openAssignedWallet(now, entryId("assign"));
      wallet = opened.wallet;
      transaction.set(userRef, { virtualWallet: opened.wallet }, { merge: true });
      transaction.set(
        userRef.collection("virtual_ledger").doc(opened.entry.id),
        opened.entry,
      );
    }

    const spent = planVirtualSpend({
      wallet,
      amountEur,
      orderId: input.orderId,
      now,
      entryId: entryId("spend"),
    });
    if (!spent.ok) {
      throw new InsufficientVirtualBalanceError(spent.balanceEur, amountEur);
    }

    transaction.set(userRef, { virtualWallet: spent.wallet }, { merge: true });
    transaction.set(
      userRef.collection("virtual_ledger").doc(spent.entry.id),
      spent.entry,
    );
    transaction.set(chargeRef, {
      uid: input.uid,
      amountEur,
      entryId: spent.entry.id,
      state: "spent",
      createdAt: now,
    } satisfies ChargeDoc);

    return {
      balanceEur: spent.wallet.balanceEur,
      entryId: spent.entry.id,
      duplicate: false,
    };
  });
}

export async function refundVirtualBalance(
  input: { uid: string; orderId: string; note?: string },
  db: Firestore = getAdminDb(),
): Promise<void> {
  const userRef = db.collection("users").doc(input.uid);
  const chargeRef = db.collection("virtual_charges").doc(input.orderId);
  const now = new Date().toISOString();

  await db.runTransaction(async (transaction) => {
    const [userSnap, chargeSnap] = await Promise.all([
      transaction.get(userRef),
      transaction.get(chargeRef),
    ]);
    if (!chargeSnap.exists) return;
    const charge = chargeSnap.data() as ChargeDoc;
    if (charge.state === "refunded") return;
    if (!isWallet(userSnap.data()?.virtualWallet)) return;

    const refunded = planVirtualRefund({
      wallet: userSnap.data()!.virtualWallet as VirtualWallet,
      amountEur: charge.amountEur,
      orderId: input.orderId,
      now,
      entryId: entryId("refund"),
      note: input.note,
    });
    if (!refunded.ok) return;

    transaction.set(userRef, { virtualWallet: refunded.wallet }, { merge: true });
    transaction.set(
      userRef.collection("virtual_ledger").doc(refunded.entry.id),
      refunded.entry,
    );
    transaction.update(chargeRef, { state: "refunded" });
  });
}
