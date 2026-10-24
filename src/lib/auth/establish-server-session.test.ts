import { describe, expect, it, vi } from "vitest";

import { establishServerSession } from "@/lib/auth/establish-server-session";
import type { SessionTokenUser } from "@/lib/auth/establish-server-session";

const NOW = Date.parse("2026-10-24T15:00:00.000Z");

function userWithToken(
  issuedAtTime: string,
  freshToken = "fresh-token",
): SessionTokenUser {
  return {
    getIdTokenResult: vi.fn(async () => ({
      token: "cached-token",
      issuedAtTime,
    })),
    getIdToken: vi.fn(async () => freshToken),
  };
}

describe("establishServerSession", () => {
  it("reuses an ID token issued less than 4 minutes ago", async () => {
    const user = userWithToken("2026-10-24T14:57:30.000Z");
    const syncSessionCookie = vi.fn(async () => true);

    await expect(
      establishServerSession(user, syncSessionCookie, () => NOW),
    ).resolves.toBe(true);

    expect(syncSessionCookie).toHaveBeenCalledTimes(1);
    expect(syncSessionCookie).toHaveBeenCalledWith("cached-token");
    expect(user.getIdToken).not.toHaveBeenCalled();
  });

  it("refreshes a token older than 4 minutes before creating the cookie", async () => {
    const user = userWithToken("2026-10-24T14:50:00.000Z");
    const syncSessionCookie = vi.fn(async () => true);

    await expect(
      establishServerSession(user, syncSessionCookie, () => NOW),
    ).resolves.toBe(true);

    expect(user.getIdToken).toHaveBeenCalledWith(true);
    expect(syncSessionCookie).toHaveBeenCalledTimes(1);
    expect(syncSessionCookie).toHaveBeenCalledWith("fresh-token");
  });

  it("retries with a forced refresh when the cached token is rejected", async () => {
    const user = userWithToken("2026-10-24T14:59:00.000Z", "retried-token");
    const syncSessionCookie = vi
      .fn<(token: string) => Promise<boolean>>()
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true);

    await expect(
      establishServerSession(user, syncSessionCookie, () => NOW),
    ).resolves.toBe(true);

    expect(syncSessionCookie.mock.calls).toEqual([["cached-token"], ["retried-token"]]);
  });

  it("returns false when the refreshed token still cannot create a cookie", async () => {
    const user = userWithToken("2026-10-24T14:40:00.000Z");
    const syncSessionCookie = vi.fn(async () => false);

    await expect(
      establishServerSession(user, syncSessionCookie, () => NOW),
    ).resolves.toBe(false);

    expect(syncSessionCookie).toHaveBeenCalledTimes(1);
  });
});
