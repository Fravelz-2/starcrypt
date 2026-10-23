export type FiatCurrencyMeta = {
  code: string;
  name: string;
  symbol: string;
  region: "es" | "global";
  checkoutSupported: boolean;
  provider?: "mercadopago";
  /** ISO 4217 minor units (0 = CLP/COP style, 2 = EUR/MXN). */
  decimals: number;
};

export const FIAT_CURRENCIES: FiatCurrencyMeta[] = [
  {
    code: "EUR",
    name: "Euro",
    symbol: "€",
    region: "es",
    checkoutSupported: false,
    decimals: 2,
  },
  {
    code: "USD",
    name: "Dólar estadounidense",
    symbol: "$",
    region: "global",
    checkoutSupported: false,
    decimals: 2,
  },
  {
    code: "MXN",
    name: "Peso mexicano",
    symbol: "$",
    region: "es",
    checkoutSupported: true,
    provider: "mercadopago",
    decimals: 2,
  },
  {
    code: "ARS",
    name: "Peso argentino",
    symbol: "$",
    region: "es",
    checkoutSupported: true,
    provider: "mercadopago",
    decimals: 2,
  },
  {
    code: "COP",
    name: "Peso colombiano",
    symbol: "$",
    region: "es",
    checkoutSupported: true,
    provider: "mercadopago",
    decimals: 0,
  },
  {
    code: "CLP",
    name: "Peso chileno",
    symbol: "$",
    region: "es",
    checkoutSupported: true,
    provider: "mercadopago",
    decimals: 0,
  },
  {
    code: "PEN",
    name: "Sol peruano",
    symbol: "S/",
    region: "es",
    checkoutSupported: true,
    provider: "mercadopago",
    decimals: 2,
  },
  {
    code: "BRL",
    name: "Real brasileño",
    symbol: "R$",
    region: "es",
    checkoutSupported: true,
    provider: "mercadopago",
    decimals: 2,
  },
  {
    code: "UYU",
    name: "Peso uruguayo",
    symbol: "$",
    region: "es",
    checkoutSupported: true,
    provider: "mercadopago",
    decimals: 2,
  },
  {
    code: "BOB",
    name: "Boliviano",
    symbol: "Bs.",
    region: "es",
    checkoutSupported: false,
    decimals: 2,
  },
  {
    code: "PYG",
    name: "Guaraní paraguayo",
    symbol: "₲",
    region: "es",
    checkoutSupported: false,
    decimals: 0,
  },
  {
    code: "CRC",
    name: "Colón costarricense",
    symbol: "₡",
    region: "es",
    checkoutSupported: false,
    decimals: 2,
  },
  {
    code: "GTQ",
    name: "Quetzal guatemalteco",
    symbol: "Q",
    region: "es",
    checkoutSupported: false,
    decimals: 2,
  },
  {
    code: "DOP",
    name: "Peso dominicano",
    symbol: "RD$",
    region: "es",
    checkoutSupported: false,
    decimals: 2,
  },
  {
    code: "HNL",
    name: "Lempira hondureño",
    symbol: "L",
    region: "es",
    checkoutSupported: false,
    decimals: 2,
  },
  {
    code: "NIO",
    name: "Córdoba nicaragüense",
    symbol: "C$",
    region: "es",
    checkoutSupported: false,
    decimals: 2,
  },
  {
    code: "PAB",
    name: "Balboa panameño",
    symbol: "B/.",
    region: "es",
    checkoutSupported: false,
    decimals: 2,
  },
  {
    code: "VES",
    name: "Bolívar venezolano",
    symbol: "Bs.",
    region: "es",
    checkoutSupported: false,
    decimals: 2,
  },
  {
    code: "CUP",
    name: "Peso cubano",
    symbol: "$",
    region: "es",
    checkoutSupported: false,
    decimals: 2,
  },
];

export const FIAT_CURRENCY_CODES = FIAT_CURRENCIES.map((c) => c.code) as [
  string,
  ...string[],
];

export type FiatCurrency = (typeof FIAT_CURRENCIES)[number]["code"];

export const CHECKOUT_FIAT_CURRENCY_CODES = [
  "MXN",
  "ARS",
  "COP",
  "CLP",
  "PEN",
  "BRL",
  "UYU",
] as const;

export type CheckoutFiatCurrency = (typeof CHECKOUT_FIAT_CURRENCY_CODES)[number];

const fiatByCode = new Map(FIAT_CURRENCIES.map((c) => [c.code, c]));

export function getFiatCurrencyMeta(code: string): FiatCurrencyMeta | undefined {
  return fiatByCode.get(code);
}

export function isFiatCurrency(code: string): code is FiatCurrency {
  return fiatByCode.has(code);
}

const checkoutSet = new Set<string>(CHECKOUT_FIAT_CURRENCY_CODES);

export function isCheckoutFiatCurrency(code: string): code is CheckoutFiatCurrency {
  return checkoutSet.has(code);
}
