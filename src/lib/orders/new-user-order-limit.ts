/** Account age (days) under which daily order caps apply. */
export const NEW_USER_WINDOW_DAYS = 7;

/** Max orders a new buyer may create per UTC day. */
export const NEW_USER_MAX_ORDERS_PER_DAY = 5;

export class NewUserOrderLimitError extends Error {
  readonly code = "NEW_USER_DAILY_ORDER_LIMIT" as const;

  constructor(
    message = "Límite diario de órdenes para cuenta nueva alcanzado",
    readonly limit = NEW_USER_MAX_ORDERS_PER_DAY,
    readonly count = 0,
  ) {
    super(message);
    this.name = "NewUserOrderLimitError";
  }
}

export function isNewUserAccount(
  createdAt: string | undefined | null,
  now: Date = new Date(),
  windowDays = NEW_USER_WINDOW_DAYS,
): boolean {
  if (!createdAt) return true;
  const created = new Date(createdAt);
  if (Number.isNaN(created.getTime())) return true;
  const ageMs = now.getTime() - created.getTime();
  return ageMs < windowDays * 24 * 60 * 60 * 1000;
}

/** Start of the UTC calendar day for `now`. */
export function utcDayStartIso(now: Date = new Date()): string {
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  ).toISOString();
}

export function assertUnderNewUserDailyOrderLimit(
  orderCountToday: number,
  limit = NEW_USER_MAX_ORDERS_PER_DAY,
): void {
  if (orderCountToday >= limit) {
    throw new NewUserOrderLimitError(
      `Límite diario de órdenes para cuenta nueva alcanzado (${limit}/día)`,
      limit,
      orderCountToday,
    );
  }
}
