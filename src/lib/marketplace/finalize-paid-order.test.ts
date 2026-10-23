import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mockOrderUpdate = vi.fn();
const mockOrderRef = { update: mockOrderUpdate };
const mockOrderDoc = vi.fn(() => mockOrderRef);

vi.mock("@/lib/marketplace/decrement-listing-stock", () => ({
  decrementListingStock: vi.fn(),
  StockDepletionError: class StockDepletionError extends Error {
    name = "StockDepletionError";
  },
}));

vi.mock("@/lib/firebase/admin", () => ({
  getAdminDb: () => ({
    collection: (name: string) => ({
      doc: name === "orders" ? mockOrderDoc : vi.fn(),
    }),
  }),
}));

import {
  decrementListingStock,
  StockDepletionError,
} from "@/lib/marketplace/decrement-listing-stock";
import { finalizePaidOrder } from "@/lib/marketplace/finalize-paid-order";

describe("finalizePaidOrder", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("decrements stock before marking order paid", async () => {
    vi.mocked(decrementListingStock).mockResolvedValueOnce(undefined);

    const result = await finalizePaidOrder({
      orderId: "ord-1",
      listingId: "listing-1",
      quantity: 2,
    });

    expect(decrementListingStock).toHaveBeenCalledWith("listing-1", 2);
    expect(mockOrderUpdate).toHaveBeenCalledWith({
      status: "paid",
      stockConflict: false,
      updatedAt: expect.any(String),
    });
    expect(result).toEqual({ ok: true, stockConflict: false });
  });

  it("flags stockConflict when inventory is insufficient", async () => {
    vi.mocked(decrementListingStock).mockRejectedValueOnce(
      new StockDepletionError("sin stock"),
    );

    const result = await finalizePaidOrder({
      orderId: "ord-2",
      listingId: "listing-2",
      quantity: 1,
    });

    expect(mockOrderUpdate).toHaveBeenCalledWith({
      status: "paid",
      stockConflict: true,
      stockConflictReason: "sin stock",
      updatedAt: expect.any(String),
    });
    expect(result).toEqual({ ok: true, stockConflict: true, reason: "sin stock" });
  });
});
