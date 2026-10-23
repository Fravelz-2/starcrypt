import { hasPermission } from "@/lib/auth/authorize";
import type { UserAuthorization } from "@/types/permissions";

type WithSellerId = { sellerId: string };
type WithBuyerId = { buyerId: string };
type OrderLike = WithBuyerId & WithSellerId;

function isListingOwner(auth: UserAuthorization, listing: WithSellerId): boolean {
  return Boolean(auth.sellerId && auth.sellerId === listing.sellerId);
}

function isOrderParticipant(auth: UserAuthorization, order: OrderLike): boolean {
  return (
    auth.uid === order.buyerId ||
    Boolean(auth.sellerId && auth.sellerId === order.sellerId)
  );
}

export function canEditListing(
  auth: UserAuthorization,
  listing: WithSellerId,
): boolean {
  return (
    hasPermission(auth, "listings.edit.any") ||
    (hasPermission(auth, "listings.edit.own") && isListingOwner(auth, listing))
  );
}

export function canUpdateOrderStatus(
  auth: UserAuthorization,
  order: OrderLike,
): boolean {
  if (!hasPermission(auth, "orders.update.status")) return false;
  return hasPermission(auth, "orders.view.any") || isOrderParticipant(auth, order);
}
