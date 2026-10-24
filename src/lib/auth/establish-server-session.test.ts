import { describe, expect, it, vi } from "vitest";

import { establishServerSession } from "@/lib/auth/establish-server-session";
import type { SessionTokenUser } from "@/lib/auth/establish-server-session";

function userWithTokens(...tokens: string[]): SessionTokenUser {
  const queue = [...tokens];
  return {
    getIdTokenResult: vi.fn(async () => ({
      token: "cached-token",
      issuedAtTime: "2026-10-24T14:50:00.000Z",
    })),
    getIdToken: vi.fn(async () => queue.shift() ?? tokens[tokens.length - 1] ?? ""),
  };
}

describe("establishServerSession", () => {
  it("creates the cookie from a force-refreshed ID token", async () => {
    const user = userWithTokens("fresh-token");
    const syncSessionCookie = vi.fn(async () => true);

    await expect(establishServerSession(user, syncSessionCookie)).resolves.toBe(true);

    expect(user.getIdToken).toHaveBeenCalledWith(true);
    expect(syncSessionCookie).toHaveBeenCalledTimes(1);
    expect(syncSessionCookie).toHaveBeenCalledWith("fresh-token");
  });

  it("retries once when the first fresh token is rejected", async () => {
    const user = userWithTokens("first-token", "retried-token");
    const syncSessionCookie = vi
      .fn<(token: string) => Promise<boolean>>()
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true);

    await expect(establishServerSession(user, syncSessionCookie)).resolves.toBe(true);

    expect(syncSessionCookie.mock.calls).toEqual([["first-token"], ["retried-token"]]);
  });

  it("does not send the same token twice", async () => {
    const user = userWithTokens("same-token", "same-token");
    const syncSessionCookie = vi.fn(async () => false);

    await expect(establishServerSession(user, syncSessionCookie)).resolves.toBe(false);

    expect(syncSessionCookie).toHaveBeenCalledTimes(1);
  });

  it("returns false when the retried token still cannot create a cookie", async () => {
    const user = userWithTokens("first-token", "second-token");
    const syncSessionCookie = vi.fn(async () => false);

    await expect(establishServerSession(user, syncSessionCookie)).resolves.toBe(false);

    expect(syncSessionCookie).toHaveBeenCalledTimes(2);
  });
});
