import { z } from "zod";

import { CHECKOUT_FIAT_CURRENCY_CODES } from "@/data/fiat-currencies";

export const checkoutFiatCurrencySchema = z.enum(CHECKOUT_FIAT_CURRENCY_CODES);
