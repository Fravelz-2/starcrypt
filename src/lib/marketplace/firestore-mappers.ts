import type { Category, CategoryIconName, Listing, Seller } from "@/types/marketplace";

const CATEGORY_ICONS = new Set<CategoryIconName>([
  "laptop",
  "shirt",
  "layers",
  "wrench",
  "gamepad-2",
  "palette",
  "layout-grid",
]);

export function categoryFromDoc(id: string, data: Record<string, unknown>): Category {
  const icon = data.icon;
  return {
    id,
    slug: String(data.slug ?? id),
    name: String(data.name ?? ""),
    icon: CATEGORY_ICONS.has(icon as CategoryIconName)
      ? (icon as CategoryIconName)
      : "layers",
  };
}

export function listingFromDoc(id: string, data: Record<string, unknown>): Listing {
  const listing = { id, ...(data as Omit<Listing, "id">) } as Listing;
  if (typeof data.updatedAt === "string") {
    listing.updatedAt = data.updatedAt;
  }
  return listing;
}

export function sellerFromDoc(id: string, data: Record<string, unknown>): Seller {
  return {
    id,
    slug: String(data.slug ?? id),
    name: String(data.name ?? ""),
    avatar: String(data.avatar ?? ""),
    rating: Number(data.rating ?? 0),
    reviewCount: data.reviewCount != null ? Number(data.reviewCount) : undefined,
    salesCount: Number(data.salesCount ?? 0),
    verified: Boolean(data.verified),
    bio: String(data.bio ?? ""),
  };
}
