import { z } from "zod";

import { CRYPTO_SYMBOLS } from "@/data/crypto-currencies";
import { checkoutFiatCurrencySchema } from "@/lib/marketplace/fiat-currency-schema";

export const createOrderBodySchema = z.object({
  listingId: z.string(),
  listingTitle: z.string(),
  listingSlug: z.string(),
  sellerId: z.string(),
  quantity: z.number().int().positive(),
  /** Client hint only — server locks price from listing. */
  amountFiat: z.number().positive().optional(),
  currencyFiat: checkoutFiatCurrencySchema.optional(),
  checkoutCurrency: checkoutFiatCurrencySchema.optional(),
  amountCrypto: z.number().optional(),
  cryptoSymbol: z.enum(CRYPTO_SYMBOLS).optional(),
  paymentType: z.enum(["fiat", "crypto"]),
  paymentMethod: z.enum(["fiat", "crypto", "both"]),
});

export const checkoutOrderRequestSchema = z.object({
  order: createOrderBodySchema,
  checkoutCurrency: checkoutFiatCurrencySchema.optional(),
});
