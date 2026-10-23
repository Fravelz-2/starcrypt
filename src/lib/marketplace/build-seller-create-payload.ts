type BuildSellerCreatePayloadInput = {
  sellerId: string;
  slug: string;
  name: string;
  ownerId: string;
};

export function buildSellerCreatePayload(input: BuildSellerCreatePayloadInput) {
  return {
    id: input.sellerId,
    slug: input.slug,
    name: input.name,
    avatar: `https://api.dicebear.com/9.x/identicon/svg?seed=${input.ownerId}`,
    rating: 0,
    reviewCount: 0,
    salesCount: 0,
    verified: false,
    bio: "",
    ownerId: input.ownerId,
  };
}
