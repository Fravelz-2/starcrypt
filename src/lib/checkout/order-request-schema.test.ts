import { describe, expect, it } from "vitest";

import { checkoutOrderRequestSchema } from "@/lib/checkout/order-request-schema";

describe("checkoutOrderRequestSchema", () => {
  it("accepts a valid fiat checkout payload", () => {
    const parsed = checkoutOrderRequestSchema.safeParse({
      order: {
        listingId: "listing-1",
        listingTitle: "Demo listing",
        listingSlug: "demo-listing",
        sellerId: "seller-1",
        quantity: 1,
        amountFiat: 49.99,
        currencyFiat: "MXN",
        paymentType: "fiat",
        paymentMethod: "fiat",
      },
    });

    expect(parsed.success).toBe(true);
  });

  it("rejects unsupported checkout currencies", () => {
    const parsed = checkoutOrderRequestSchema.safeParse({
      order: {
        listingId: "listing-1",
        listingTitle: "Demo listing",
        listingSlug: "demo-listing",
        sellerId: "seller-1",
        quantity: 1,
        amountFiat: 49.99,
        currencyFiat: "JPY",
        paymentType: "fiat",
        paymentMethod: "fiat",
      },
    });

    expect(parsed.success).toBe(false);
  });

  it("rejects EUR for fiat checkout (display-only currency)", () => {
    const parsed = checkoutOrderRequestSchema.safeParse({
      order: {
        listingId: "listing-1",
        listingTitle: "Demo listing",
        listingSlug: "demo-listing",
        sellerId: "seller-1",
        quantity: 1,
        amountFiat: 49.99,
        currencyFiat: "EUR",
        paymentType: "fiat",
        paymentMethod: "fiat",
      },
    });

    expect(parsed.success).toBe(false);
  });

  it("accepts checkout payload without client amount (server locks price)", () => {
    const parsed = checkoutOrderRequestSchema.safeParse({
      order: {
        listingId: "listing-1",
        listingTitle: "Demo listing",
        listingSlug: "demo-listing",
        sellerId: "seller-1",
        quantity: 1,
        paymentType: "fiat",
        paymentMethod: "fiat",
      },
      checkoutCurrency: "MXN",
    });

    expect(parsed.success).toBe(true);
  });
});
