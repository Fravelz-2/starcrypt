import { sellerIdFromUid } from "@/lib/firestore/utils";

export function resolveUserSellerId(user: {
  sellerId?: string;
  firebaseUid?: string;
  id: string;
}): string {
  return user.sellerId ?? sellerIdFromUid(user.firebaseUid ?? user.id);
}
