import { describe, expect, it } from "vitest";

import {
  formatListingStockLabel,
  getMaxOrderQuantity,
  isListingPurchasable,
  MAX_LISTING_STOCK,
} from "@/lib/marketplace/listing-status";

describe("isListingPurchasable", () => {
  it("requires active status", () => {
    expect(isListingPurchasable({ status: "draft", stock: 5 })).toBe(false);
    expect(isListingPurchasable({ status: "sold", stock: 5 })).toBe(false);
  });

  it("allows active listings with stock or legacy unlimited", () => {
    expect(isListingPurchasable({ status: "active", stock: 3 })).toBe(true);
    expect(isListingPurchasable({ status: "active", stock: undefined })).toBe(true);
  });

  it("rejects active listings with zero stock", () => {
    expect(isListingPurchasable({ status: "active", stock: 0 })).toBe(false);
  });
});

describe("getMaxOrderQuantity", () => {
  it("caps by stock and global max", () => {
    expect(getMaxOrderQuantity({ stock: 5 })).toBe(5);
    expect(getMaxOrderQuantity({ stock: MAX_LISTING_STOCK })).toBe(99);
    expect(getMaxOrderQuantity({ stock: undefined })).toBe(99);
  });
});

describe("formatListingStockLabel", () => {
  it("returns null for legacy listings without stock", () => {
    expect(formatListingStockLabel(undefined)).toBeNull();
  });

  it("describes availability for buyers", () => {
    expect(formatListingStockLabel(10)).toBe("10 unidades disponibles (aprox.)");
    expect(formatListingStockLabel(3)).toBe("Solo quedan 3 unidades (aprox.)");
    expect(formatListingStockLabel(0)).toBe("Agotado");
  });
});
