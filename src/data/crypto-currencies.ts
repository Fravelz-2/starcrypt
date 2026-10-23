export type CryptoCurrencyMeta = {
  symbol: string;
  name: string;
  coingeckoId: string;
};

export const CRYPTO_CURRENCIES: CryptoCurrencyMeta[] = [
  { symbol: "USDT", name: "Tether", coingeckoId: "tether" },
  { symbol: "USDC", name: "USD Coin", coingeckoId: "usd-coin" },
  { symbol: "BTC", name: "Bitcoin", coingeckoId: "bitcoin" },
  { symbol: "LTC", name: "Litecoin", coingeckoId: "litecoin" },
  { symbol: "ETH", name: "Ethereum", coingeckoId: "ethereum" },
  { symbol: "BNB", name: "BNB", coingeckoId: "binancecoin" },
  { symbol: "SOL", name: "Solana", coingeckoId: "solana" },
  { symbol: "XRP", name: "XRP", coingeckoId: "ripple" },
  { symbol: "DOGE", name: "Dogecoin", coingeckoId: "dogecoin" },
  { symbol: "TRX", name: "TRON", coingeckoId: "tron" },
  { symbol: "MATIC", name: "Polygon (POL)", coingeckoId: "matic-network" },
];

export const CRYPTO_SYMBOLS = CRYPTO_CURRENCIES.map((c) => c.symbol) as [
  string,
  ...string[],
];

export type CryptoSymbol = (typeof CRYPTO_CURRENCIES)[number]["symbol"];

const cryptoBySymbol = new Map(CRYPTO_CURRENCIES.map((c) => [c.symbol, c]));

export function isCryptoSymbol(symbol: string): symbol is CryptoSymbol {
  return cryptoBySymbol.has(symbol);
}

export const COINGECKO_ID_BY_SYMBOL = Object.fromEntries(
  CRYPTO_CURRENCIES.map((c) => [c.symbol, c.coingeckoId]),
) as Record<CryptoSymbol, string>;
