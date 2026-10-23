import type { CartItem } from "@/types/marketplace";

export function normalizeCartItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is CartItem =>
      typeof item === "object" &&
      item !== null &&
      typeof (item as CartItem).listingId === "string" &&
      typeof (item as CartItem).quantity === "number" &&
      (item as CartItem).quantity > 0,
  );
}

export function mergeCartItems(local: CartItem[], remote: CartItem[]): CartItem[] {
  const merged = new Map<string, CartItem>();
  for (const item of [...remote, ...local]) {
    const existing = merged.get(item.listingId);
    merged.set(item.listingId, {
      listingId: item.listingId,
      quantity: existing ? Math.max(existing.quantity, item.quantity) : item.quantity,
    });
  }
  return Array.from(merged.values());
}
