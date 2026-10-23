import { describe, expect, it } from "vitest";

import { isCryptoEnabled } from "@/lib/crypto/enabled";

describe("isCryptoEnabled", () => {
  it("defaults to off so wagmi stays off the critical path", () => {
    expect(process.env.NEXT_PUBLIC_CRYPTO_ENABLED).not.toBe("true");
    expect(isCryptoEnabled()).toBe(false);
  });
});
