import type { CryptoSymbol } from "@/data/crypto-currencies";
import type { FiatCurrency } from "@/data/fiat-currencies";
import type { Permission } from "@/types/permissions";

/** @deprecated Use assignedRoleIds — kept during migration */
export type UserRole = "buyer" | "seller" | "both" | "admin";

export type UserDisplayPreferences = {
  fiatCurrency: FiatCurrency;
  cryptoSymbol: CryptoSymbol;
};

export type User = {
  id: string;
  firebaseUid?: string;
  email: string;
  name: string;
  avatarUrl?: string;
  /** @deprecated Use assignedRoleIds */
  roles: UserRole[];
  assignedRoleIds?: string[];
  directPermissions?: Permission[];
  permissionVersion?: number;
  sellerId?: string;
  walletAddress?: string;
  banned?: boolean;
  preferences?: UserDisplayPreferences;
  acceptedTermsAt?: string;
  termsVersion?: string;
  createdAt: string;
};

export type AuthSession = {
  user: User;
  token: string;
};
