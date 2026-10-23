import {
  eurToCrypto,
  fromEurAmount,
  roundFiatAmount,
  toEurAmount,
} from "@/lib/fx/rates";
import type { FxRates } from "@/lib/fx/rates";
import type {
  CryptoSymbol,
  Listing,
  PaymentMethod,
  PriceCrypto,
  PriceFiat,
} from "@/types/marketplace";
import type { UserDisplayPreferences } from "@/types/user";

export type DisplayPrice = {
  primaryFiat: PriceFiat;
  secondaryCrypto?: PriceCrypto;
  cryptoIsEstimate: boolean;
  canonicalFiat: PriceFiat;
};

function listingAcceptsCrypto(paymentMethods: PaymentMethod[]): boolean {
  return paymentMethods.includes("crypto") || paymentMethods.includes("both");
}

export function convertListingPrice(
  listing: Pick<Listing, "priceFiat" | "priceCrypto" | "paymentMethods">,
  preferences: UserDisplayPreferences,
  rates: FxRates,
): DisplayPrice {
  const amountEur = toEurAmount(
    listing.priceFiat.amount,
    listing.priceFiat.currency,
    rates,
  );
  const primaryAmount = fromEurAmount(amountEur, preferences.fiatCurrency, rates);

  const canonicalFiat: PriceFiat = {
    amount: listing.priceFiat.amount,
    currency: listing.priceFiat.currency,
  };

  const primaryFiat: PriceFiat = {
    amount: roundFiatAmount(primaryAmount, preferences.fiatCurrency),
    currency: preferences.fiatCurrency,
  };

  const acceptsCrypto = listingAcceptsCrypto(listing.paymentMethods);
  if (!acceptsCrypto) {
    return {
      primaryFiat,
      canonicalFiat,
      cryptoIsEstimate: false,
    };
  }

  const sellerCrypto = listing.priceCrypto;
  const prefersSellerSymbol =
    sellerCrypto && sellerCrypto.symbol === preferences.cryptoSymbol;

  if (prefersSellerSymbol && sellerCrypto) {
    return {
      primaryFiat,
      secondaryCrypto: sellerCrypto,
      cryptoIsEstimate: false,
      canonicalFiat,
    };
  }

  const estimatedAmount = eurToCrypto(amountEur, preferences.cryptoSymbol, rates);
  return {
    primaryFiat,
    secondaryCrypto: {
      amount: roundCrypto(estimatedAmount, preferences.cryptoSymbol),
      symbol: preferences.cryptoSymbol,
    },
    cryptoIsEstimate: true,
    canonicalFiat,
  };
}

function roundCrypto(amount: number, symbol: CryptoSymbol): number {
  const decimals =
    symbol === "BTC"
      ? 6
      : symbol === "ETH"
        ? 4
        : symbol === "USDT" || symbol === "USDC"
          ? 2
          : 4;
  const factor = 10 ** decimals;
  return Math.round(amount * factor) / factor;
}

export function convertFiatTotal(
  listings: Array<{ priceFiat: PriceFiat; quantity: number }>,
  targetCurrency: UserDisplayPreferences["fiatCurrency"],
  rates: FxRates,
): PriceFiat {
  const totalEur = listings.reduce(
    (sum, item) =>
      sum +
      toEurAmount(item.priceFiat.amount, item.priceFiat.currency, rates) *
        item.quantity,
    0,
  );
  return {
    amount: roundFiatAmount(
      fromEurAmount(totalEur, targetCurrency, rates),
      targetCurrency,
    ),
    currency: targetCurrency,
  };
}

export function convertUnitPriceToCurrency(
  unitPriceEur: number,
  targetCurrency: UserDisplayPreferences["fiatCurrency"],
  rates: FxRates,
): number {
  return roundFiatAmount(
    fromEurAmount(unitPriceEur, targetCurrency, rates),
    targetCurrency,
  );
}
