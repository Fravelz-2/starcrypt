import { describe, expect, it } from "vitest";

import {
  assertUnderNewUserDailyOrderLimit,
  isNewUserAccount,
  NEW_USER_MAX_ORDERS_PER_DAY,
  NEW_USER_WINDOW_DAYS,
  NewUserOrderLimitError,
  utcDayStartIso,
} from "@/lib/orders/new-user-order-limit";

describe("new-user daily order limit", () => {
  const now = new Date("2026-07-15T15:00:00.000Z");

  it("treats missing createdAt as new user", () => {
    expect(isNewUserAccount(undefined, now)).toBe(true);
    expect(isNewUserAccount(null, now)).toBe(true);
    expect(isNewUserAccount("", now)).toBe(true);
  });

  it("flags accounts younger than the window", () => {
    const threeDaysAgo = new Date(
      now.getTime() - 3 * 24 * 60 * 60 * 1000,
    ).toISOString();
    expect(isNewUserAccount(threeDaysAgo, now)).toBe(true);
  });

  it("skips accounts older than the window", () => {
    const old = new Date(
      now.getTime() - (NEW_USER_WINDOW_DAYS + 1) * 24 * 60 * 60 * 1000,
    ).toISOString();
    expect(isNewUserAccount(old, now)).toBe(false);
  });

  it("allows orders under the daily cap", () => {
    expect(() =>
      assertUnderNewUserDailyOrderLimit(NEW_USER_MAX_ORDERS_PER_DAY - 1),
    ).not.toThrow();
  });

  it("rejects at or above the daily cap", () => {
    expect(() =>
      assertUnderNewUserDailyOrderLimit(NEW_USER_MAX_ORDERS_PER_DAY),
    ).toThrow(NewUserOrderLimitError);
    try {
      assertUnderNewUserDailyOrderLimit(NEW_USER_MAX_ORDERS_PER_DAY);
    } catch (error) {
      expect(error).toBeInstanceOf(NewUserOrderLimitError);
      expect((error as NewUserOrderLimitError).code).toBe("NEW_USER_DAILY_ORDER_LIMIT");
    }
  });

  it("computes UTC day start", () => {
    expect(utcDayStartIso(now)).toBe("2026-07-15T00:00:00.000Z");
  });
});
