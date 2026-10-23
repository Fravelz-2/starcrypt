import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mockFinalize = vi.fn();
const mockRevalidate = vi.fn();
const mockPaymentGet = vi.fn();
const mockPaymentCreate = vi.fn();
const mockOrderGet = vi.fn();
const mockEventsAdd = vi.fn();
const mockEmitOpsAlert = vi.fn();

vi.mock("@/lib/marketplace/finalize-paid-order", () => ({
  finalizePaidOrder: (...args: unknown[]) => mockFinalize(...args),
}));

vi.mock("@/lib/admin/metrics", () => ({
  revalidateAdminMetrics: () => mockRevalidate(),
}));

vi.mock("@/lib/ops/alert", () => ({
  emitOpsAlert: (...args: unknown[]) => mockEmitOpsAlert(...args),
}));

vi.mock("@/lib/firebase/admin", () => ({
  getAdminDb: () => ({
    collection: (name: string) => {
      if (name === "payments") {
        return {
          doc: () => ({
            get: mockPaymentGet,
            create: mockPaymentCreate,
          }),
        };
      }
      if (name === "orders") {
        return {
          doc: () => ({ get: mockOrderGet }),
        };
      }
      if (name === "webhook_events") {
        return { add: mockEventsAdd };
      }
      return { doc: () => ({}), add: vi.fn() };
    },
  }),
}));

import { processApprovedMercadoPagoPayment } from "@/lib/mercadopago/process-approved-payment";
import { getAdminDb } from "@/lib/firebase/admin";

describe("processApprovedMercadoPagoPayment", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockEventsAdd.mockResolvedValue(undefined);
    mockFinalize.mockResolvedValue({ ok: true, stockConflict: false });
    mockPaymentCreate.mockResolvedValue(undefined);
    mockEmitOpsAlert.mockResolvedValue(undefined);
  });

  it("marks awaiting_payment order paid and logs event", async () => {
    mockOrderGet.mockResolvedValue({
      exists: true,
      data: () => ({
        status: "awaiting_payment",
        amountFiat: 100,
        quantity: 1,
        currencyFiat: "MXN",
        buyerId: "buyer-1",
        sellerId: "seller-1",
        listingId: "listing-1",
      }),
    });
    mockPaymentGet.mockResolvedValue({ exists: false });

    const result = await processApprovedMercadoPagoPayment(
      {
        id: "pay-1",
        status: "approved",
        external_reference: "ord-1",
        transaction_amount: 100,
      },
      getAdminDb(),
    );

    expect(result).toEqual({
      outcome: "paid",
      paymentId: "mp-pay-1",
      orderId: "ord-1",
      stockConflict: false,
    });
    expect(mockFinalize).toHaveBeenCalledWith({
      orderId: "ord-1",
      listingId: "listing-1",
      quantity: 1,
    });
    expect(mockEventsAdd).toHaveBeenCalledWith(
      expect.objectContaining({ outcome: "paid", orderId: "ord-1" }),
    );
    expect(mockEmitOpsAlert).not.toHaveBeenCalled();
  });

  it("is idempotent when payment doc already exists and order is paid", async () => {
    mockOrderGet.mockResolvedValue({
      exists: true,
      data: () => ({
        status: "paid",
        amountFiat: 100,
        quantity: 1,
        currencyFiat: "MXN",
        buyerId: "buyer-1",
        sellerId: "seller-1",
        listingId: "listing-1",
      }),
    });
    mockPaymentGet.mockResolvedValue({ exists: true });

    const result = await processApprovedMercadoPagoPayment(
      {
        id: "pay-1",
        status: "approved",
        external_reference: "ord-1",
        transaction_amount: 100,
      },
      getAdminDb(),
    );

    expect(result.outcome).toBe("duplicate");
    expect(mockFinalize).not.toHaveBeenCalled();
    expect(mockEventsAdd).toHaveBeenCalledWith(
      expect.objectContaining({ outcome: "duplicate" }),
    );
  });

  it("accepts legacy pending_payment status", async () => {
    mockOrderGet.mockResolvedValue({
      exists: true,
      data: () => ({
        status: "pending_payment",
        amountFiat: 50,
        quantity: 2,
        currencyFiat: "MXN",
        buyerId: "buyer-1",
        sellerId: "seller-1",
        listingId: "listing-1",
      }),
    });
    mockPaymentGet.mockResolvedValue({ exists: false });

    const result = await processApprovedMercadoPagoPayment(
      {
        id: "pay-2",
        status: "approved",
        external_reference: "ord-2",
        transaction_amount: 100,
      },
      getAdminDb(),
    );

    expect(result.outcome).toBe("paid");
  });

  it("alerts when payment is locked but order finalize fails", async () => {
    mockOrderGet.mockResolvedValue({
      exists: true,
      data: () => ({
        status: "awaiting_payment",
        amountFiat: 100,
        quantity: 1,
        currencyFiat: "MXN",
        buyerId: "buyer-1",
        sellerId: "seller-1",
        listingId: "listing-1",
      }),
    });
    mockPaymentGet.mockResolvedValue({ exists: false });
    mockFinalize.mockRejectedValue(new Error("firestore unavailable"));

    const result = await processApprovedMercadoPagoPayment(
      {
        id: "pay-3",
        status: "approved",
        external_reference: "ord-3",
        transaction_amount: 100,
      },
      getAdminDb(),
    );

    expect(result).toEqual({
      outcome: "paid_without_order_update",
      paymentId: "mp-pay-3",
      orderId: "ord-3",
      error: "firestore unavailable",
    });
    expect(mockEmitOpsAlert).toHaveBeenCalledWith(
      expect.objectContaining({ code: "paid_without_order_update" }),
    );
    expect(mockEventsAdd).toHaveBeenCalledWith(
      expect.objectContaining({ outcome: "paid_without_order_update" }),
    );
  });

  it("alerts and heals when payment exists and order still awaiting", async () => {
    mockOrderGet.mockResolvedValue({
      exists: true,
      data: () => ({
        status: "awaiting_payment",
        amountFiat: 100,
        quantity: 1,
        currencyFiat: "MXN",
        buyerId: "buyer-1",
        sellerId: "seller-1",
        listingId: "listing-1",
      }),
    });
    mockPaymentGet.mockResolvedValue({ exists: true });

    const result = await processApprovedMercadoPagoPayment(
      {
        id: "pay-4",
        status: "approved",
        external_reference: "ord-4",
        transaction_amount: 100,
      },
      getAdminDb(),
    );

    expect(result.outcome).toBe("paid");
    expect(mockFinalize).toHaveBeenCalled();
    expect(mockEmitOpsAlert).toHaveBeenCalledWith(
      expect.objectContaining({ code: "healed_paid", severity: "warning" }),
    );
  });
});
