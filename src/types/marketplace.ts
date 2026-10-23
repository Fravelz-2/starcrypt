export type PaymentMethod = "fiat" | "crypto" | "both";

export type { FiatCurrency } from "@/data/fiat-currencies";
export type { CryptoSymbol } from "@/data/crypto-currencies";

import type { FiatCurrency } from "@/data/fiat-currencies";
import type { CryptoSymbol } from "@/data/crypto-currencies";

export type ListingStatus = "active" | "sold" | "draft" | "pending";

export type PriceFiat = {
  amount: number;
  currency: FiatCurrency;
};

export type PriceCrypto = {
  amount: number;
  symbol: CryptoSymbol;
};

export type CategoryIconName =
  "laptop" | "shirt" | "layers" | "wrench" | "gamepad-2" | "palette" | "layout-grid";

export type Category = {
  id: string;
  slug: string;
  name: string;
  icon: CategoryIconName;
};

export type Seller = {
  id: string;
  slug: string;
  name: string;
  avatar: string;
  rating: number;
  reviewCount?: number;
  salesCount: number;
  verified: boolean;
  bio: string;
  ownerId?: string;
};

export type Listing = {
  id: string;
  slug: string;
  title: string;
  description: string;
  images: string[];
  categoryId: string;
  sellerId: string;
  priceFiat: PriceFiat;
  priceCrypto?: PriceCrypto;
  paymentMethods: PaymentMethod[];
  status: ListingStatus;
  /** Unidades restantes; undefined = publicación legacy sin límite. */
  stock?: number;
  featured?: boolean;
  priceChange24h?: number;
  updatedAt?: string;
};

export type CartItem = {
  listingId: string;
  quantity: number;
};
