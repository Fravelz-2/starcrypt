import { describe, expect, it } from "vitest";

import {
  ASSIGNED_VIRTUAL_BALANCE_EUR,
  openAssignedWallet,
  planVirtualRefund,
  planVirtualSpend,
  planVirtualTopUp,
  roundEur,
  VIRTUAL_TOP_UP_MAX,
} from "@/lib/payments/virtual-balance";

describe("virtual balance", () => {
  it("assigns a backup balance instead of a purchase", () => {
    const { wallet, entry } = openAssignedWallet("2026-10-23T00:00:00.000Z");
    expect(wallet.balanceEur).toBe(ASSIGNED_VIRTUAL_BALANCE_EUR);
    expect(wallet.assignedEur).toBe(ASSIGNED_VIRTUAL_BALANCE_EUR);
    expect(entry.state).toBe("assigned");
    expect(entry.amountEur).toBe(ASSIGNED_VIRTUAL_BALANCE_EUR);
  });

  it("spends assigned money and records the spent state", () => {
    const { wallet } = openAssignedWallet("2026-10-23T00:00:00.000Z");
    const spent = planVirtualSpend({
      wallet,
      amountEur: 40.005,
      orderId: "ord-1",
      now: "2026-10-23T00:01:00.000Z",
      entryId: "vl-1",
    });

    expect(spent.ok).toBe(true);
    if (!spent.ok) return;
    expect(spent.wallet.balanceEur).toBe(
      roundEur(ASSIGNED_VIRTUAL_BALANCE_EUR - 40.01),
    );
    expect(spent.wallet.assignedEur).toBe(ASSIGNED_VIRTUAL_BALANCE_EUR);
    expect(spent.entry.state).toBe("spent");
    expect(spent.entry.amountEur).toBe(-40.01);
    expect(spent.entry.orderId).toBe("ord-1");
    expect(wallet.balanceEur).toBe(ASSIGNED_VIRTUAL_BALANCE_EUR);
  });

  it("rejects a spend above the assigned balance", () => {
    const { wallet } = openAssignedWallet("2026-10-23T00:00:00.000Z");
    const spent = planVirtualSpend({
      wallet,
      amountEur: ASSIGNED_VIRTUAL_BALANCE_EUR + 1,
      orderId: "ord-2",
      now: "2026-10-23T00:01:00.000Z",
      entryId: "vl-2",
    });
    expect(spent).toEqual({
      ok: false,
      code: "insufficient",
      balanceEur: ASSIGNED_VIRTUAL_BALANCE_EUR,
    });
  });

  it("refunds a spend and records the refunded state", () => {
    const opened = openAssignedWallet("2026-10-23T00:00:00.000Z");
    const spent = planVirtualSpend({
      wallet: opened.wallet,
      amountEur: 25,
      orderId: "ord-3",
      now: "2026-10-23T00:01:00.000Z",
      entryId: "vl-3",
    });
    if (!spent.ok) throw new Error("expected spend");

    const refunded = planVirtualRefund({
      wallet: spent.wallet,
      amountEur: 25,
      orderId: "ord-3",
      now: "2026-10-23T00:02:00.000Z",
      entryId: "vl-4",
    });
    expect(refunded.ok).toBe(true);
    if (!refunded.ok) return;
    expect(refunded.wallet.balanceEur).toBe(ASSIGNED_VIRTUAL_BALANCE_EUR);
    expect(refunded.entry.state).toBe("refunded");
    expect(refunded.entry.amountEur).toBe(25);
  });

  it("adds a figure in any currency up to one million", () => {
    const { wallet } = openAssignedWallet("2026-10-24T00:00:00.000Z");
    const added = planVirtualTopUp({
      wallet,
      sourceAmount: VIRTUAL_TOP_UP_MAX,
      sourceCurrency: "COP",
      amountEur: 238.1,
      now: "2026-10-24T00:01:00.000Z",
      entryId: "add-1",
    });

    expect(added.ok).toBe(true);
    if (!added.ok) return;
    expect(added.wallet.balanceEur).toBe(
      roundEur(ASSIGNED_VIRTUAL_BALANCE_EUR + 238.1),
    );
    expect(added.wallet.assignedEur).toBe(ASSIGNED_VIRTUAL_BALANCE_EUR);
    expect(added.entry.state).toBe("added");
    expect(added.entry.sourceAmount).toBe(VIRTUAL_TOP_UP_MAX);
    expect(added.entry.sourceCurrency).toBe("COP");
    expect(wallet.balanceEur).toBe(ASSIGNED_VIRTUAL_BALANCE_EUR);
  });

  it("rejects a top-up of zero or above one million", () => {
    const { wallet } = openAssignedWallet("2026-10-24T00:00:00.000Z");
    expect(
      planVirtualTopUp({
        wallet,
        sourceAmount: 0,
        sourceCurrency: "USD",
        amountEur: 0,
        now: "2026-10-24T00:01:00.000Z",
        entryId: "add-0",
      }).ok,
    ).toBe(false);
    expect(
      planVirtualTopUp({
        wallet,
        sourceAmount: VIRTUAL_TOP_UP_MAX + 0.01,
        sourceCurrency: "EUR",
        amountEur: VIRTUAL_TOP_UP_MAX + 0.01,
        now: "2026-10-24T00:01:00.000Z",
        entryId: "add-over",
      }),
    ).toMatchObject({ ok: false, code: "above_limit" });
  });
});
