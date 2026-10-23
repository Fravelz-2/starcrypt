import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mockTransaction = {
  get: vi.fn(),
  update: vi.fn(),
};

const mockRunTransaction = vi.fn(
  async (callback: (tx: typeof mockTransaction) => Promise<void>) => {
    await callback(mockTransaction);
  },
);

const mockListingRef = { id: "listing-1" };
const mockCollection = {
  doc: vi.fn(() => mockListingRef),
};

vi.mock("@/lib/firebase/admin", () => ({
  getAdminDb: () => ({
    collection: () => mockCollection,
    runTransaction: mockRunTransaction,
  }),
}));

vi.mock("@/lib/marketplace/revalidate-catalog", () => ({
  revalidateListingChange: vi.fn(),
}));

import {
  decrementListingStock,
  StockDepletionError,
} from "@/lib/marketplace/decrement-listing-stock";
import { revalidateListingChange } from "@/lib/marketplace/revalidate-catalog";

function mockListingDoc(data: Record<string, unknown> | null) {
  mockTransaction.get.mockResolvedValueOnce({
    exists: data !== null,
    data: () => data,
  });
}

describe("decrementListingStock", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("no-ops for legacy listings without stock", async () => {
    mockListingDoc({ slug: "demo", sellerId: "seller-1" });

    await decrementListingStock("listing-1", 2);

    expect(mockTransaction.update).not.toHaveBeenCalled();
    expect(revalidateListingChange).not.toHaveBeenCalled();
  });

  it("decrements stock and marks sold when reaching zero", async () => {
    mockListingDoc({
      slug: "demo",
      sellerId: "seller-1",
      stock: 2,
      status: "active",
    });

    await decrementListingStock("listing-1", 2);

    expect(mockTransaction.update).toHaveBeenCalledWith(mockListingRef, {
      stock: 0,
      status: "sold",
      updatedAt: expect.any(String),
    });
    expect(revalidateListingChange).toHaveBeenCalledWith({
      id: "listing-1",
      slug: "demo",
      sellerId: "seller-1",
    });
  });

  it("throws when stock is insufficient", async () => {
    mockListingDoc({
      slug: "demo",
      sellerId: "seller-1",
      stock: 1,
      status: "active",
    });

    await expect(decrementListingStock("listing-1", 3)).rejects.toBeInstanceOf(
      StockDepletionError,
    );
    expect(mockTransaction.update).not.toHaveBeenCalled();
  });
});
