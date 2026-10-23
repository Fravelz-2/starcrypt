import type { CheckoutFiatCurrency } from "@/data/fiat-currencies";
import type { UserDisplayPreferences } from "@/types/user";

import { resolveCheckoutCurrency as resolveFromPreference } from "@/lib/payments/currency-routing";

export function resolveCheckoutCurrency(
  preferences: Pick<UserDisplayPreferences, "fiatCurrency">,
): CheckoutFiatCurrency {
  return resolveFromPreference(preferences.fiatCurrency);
}
