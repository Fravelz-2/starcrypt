import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGet = vi.fn();

vi.mock("@/lib/firebase/admin", () => ({
  getAdminDb: () => ({
    collection: () => ({
      doc: () => ({ get: mockGet }),
    }),
  }),
}));

vi.mock("@/lib/fx/rates", () => ({
  getFxRates: vi.fn(async () => ({
    base: "EUR",
    rates: { EUR: 1, MXN: 20, USD: 1.08 },
    fetchedAt: new Date().toISOString(),
  })),
  getEurToFiatRate: () => 20,
  roundFiatAmount: (amount: number) => Math.round(amount * 100) / 100,
  toEurAmount: (amount: number) => amount,
}));

vi.mock("@/lib/fx/convert-price", () => ({
  convertUnitPriceToCurrency: (amount: number) => amount * 20,
}));

import {
  OrderValidationError,
  validateCreateOrderInput,
} from "@/lib/checkout/validate-order";
import type { CreateOrderInput } from "@/types/order";

const baseOrder: CreateOrderInput = {
  listingId: "listing-1",
  listingTitle: "Demo",
  listingSlug: "demo-listing",
  sellerId: "seller-1",
  quantity: 1,
  amountFiat: 2000,
  currencyFiat: "MXN",
  paymentType: "fiat",
  paymentMethod: "fiat",
};

function mockListing(data: Record<string, unknown>) {
  mockGet.mockResolvedValueOnce({
    exists: true,
    id: "listing-1",
    data: () => data,
  });
}

const activeListing = {
  slug: "demo-listing",
  sellerId: "seller-1",
  status: "active",
  stock: 5,
  title: "Demo",
  priceFiat: { amount: 100, currency: "EUR" },
  paymentMethods: ["fiat"],
};

describe("validateCreateOrderInput stock", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("accepts orders within available stock", async () => {
    mockListing(activeListing);

    const result = await validateCreateOrderInput(
      { ...baseOrder, quantity: 3 },
      { checkoutCurrency: "MXN" },
    );
    expect(result.order.quantity).toBe(3);
  });

  it("rejects orders above stock", async () => {
    mockListing({ ...activeListing, stock: 2 });

    await expect(
      validateCreateOrderInput(
        { ...baseOrder, quantity: 3 },
        { checkoutCurrency: "MXN" },
      ),
    ).rejects.toMatchObject({
      code: "INSUFFICIENT_STOCK",
    } satisfies Partial<OrderValidationError>);
  });

  it("rejects purchases when stock is zero", async () => {
    mockListing({ ...activeListing, stock: 0 });

    await expect(
      validateCreateOrderInput(baseOrder, { checkoutCurrency: "MXN" }),
    ).rejects.toMatchObject({
      code: "LISTING_UNAVAILABLE",
    });
  });

  it("allows legacy listings without stock field", async () => {
    const { stock: _stock, ...legacy } = activeListing;
    mockListing(legacy);

    const result = await validateCreateOrderInput(
      { ...baseOrder, quantity: 10 },
      { checkoutCurrency: "MXN" },
    );
    expect(result.order.quantity).toBe(10);
  });
});

describe("validateCreateOrderInput price lock and self-purchase", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("locks amountFiat from listing even when client omits price", async () => {
    mockListing(activeListing);

    const { amountFiat: _a, currencyFiat: _c, ...withoutPrice } = baseOrder;
    const result = await validateCreateOrderInput(withoutPrice, {
      checkoutCurrency: "MXN",
    });

    expect(result.order.amountFiat).toBe(2000);
    expect(result.order.currencyFiat).toBe("MXN");
    expect(result.total).toBe(2000);
  });

  it("rejects client price that does not match locked catalog price", async () => {
    mockListing(activeListing);

    await expect(
      validateCreateOrderInput(
        { ...baseOrder, amountFiat: 1 },
        { checkoutCurrency: "MXN" },
      ),
    ).rejects.toMatchObject({ code: "PRICE_MISMATCH" });
  });

  it("rejects buyer purchasing own listing via buyerSellerId", async () => {
    mockListing(activeListing);

    await expect(
      validateCreateOrderInput(baseOrder, {
        checkoutCurrency: "MXN",
        buyerSellerId: "seller-1",
      }),
    ).rejects.toMatchObject({ code: "SELF_PURCHASE" });
  });

  it("rejects buyer purchasing own listing via buyerUid mapping", async () => {
    mockListing({ ...activeListing, sellerId: "seller-uid-abc" });

    await expect(
      validateCreateOrderInput(
        { ...baseOrder, sellerId: "seller-uid-abc" },
        { checkoutCurrency: "MXN", buyerUid: "uid-abc" },
      ),
    ).rejects.toMatchObject({ code: "SELF_PURCHASE" });
  });

  it("allows a different buyer to purchase", async () => {
    mockListing(activeListing);

    const result = await validateCreateOrderInput(baseOrder, {
      checkoutCurrency: "MXN",
      buyerUid: "other-buyer",
      buyerSellerId: "seller-other",
    });
    expect(result.order.sellerId).toBe("seller-1");
  });
});
