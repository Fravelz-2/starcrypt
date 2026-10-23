import { z } from "zod";

import { CRYPTO_SYMBOLS } from "@/data/crypto-currencies";
import { FIAT_CURRENCY_CODES } from "@/data/fiat-currencies";

export const displayPreferencesSchema = z.object({
  fiatCurrency: z.enum(FIAT_CURRENCY_CODES).optional(),
  cryptoSymbol: z.enum(CRYPTO_SYMBOLS).optional(),
});

export type DisplayPreferencesInput = z.infer<typeof displayPreferencesSchema>;
