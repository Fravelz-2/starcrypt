import { describe, expect, it } from "vitest";

import {
  resolveSellerSlugForCreation,
  resolveUniqueSellerSlug,
  sellerSlugBase,
} from "@/lib/firestore/seller-slug";

const UID = "a1b2c3d4e5f6789012345678";
const SELLER_ID = `seller-${UID}`;
const OTHER_SELLER_ID = "seller-other-uid";

type MockDoc = {
  id: string;
  data: () => Record<string, unknown>;
};

function mockSnapshot(docs: MockDoc[]) {
  return {
    empty: docs.length === 0,
    docs,
  };
}

function mockDoc(id: string, data: Record<string, unknown> = {}) {
  return {
    id,
    data: () => data,
  };
}

function createMockDb(options: {
  slugLookup?: Record<string, MockDoc[]>;
  sellerDocs?: Record<string, { exists: boolean; data?: Record<string, unknown> }>;
}) {
  const { slugLookup = {}, sellerDocs = {} } = options;

  return {
    collection(name: string) {
      if (name !== "sellers") throw new Error(`Unexpected collection: ${name}`);
      return {
        where(field: string, _op: string, value: string) {
          if (field !== "slug") throw new Error(`Unexpected field: ${field}`);
          return {
            limit: () => ({
              get: async () => mockSnapshot(slugLookup[value] ?? []),
            }),
          };
        },
        doc(id: string) {
          return {
            get: async () => {
              const doc = sellerDocs[id];
              return {
                exists: doc?.exists ?? false,
                data: () => doc?.data ?? {},
              };
            },
          };
        },
      };
    },
  };
}

describe("sellerSlugBase", () => {
  it("slugifies a normal name", () => {
    expect(sellerSlugBase("Francisco Vélez", UID)).toBe("francisco-velez");
  });

  it("falls back to seller-uid8 when name slugifies to empty", () => {
    expect(sellerSlugBase("!!!", UID)).toBe(`seller-${UID.slice(0, 8)}`);
  });
});

describe("resolveUniqueSellerSlug", () => {
  it("returns base slug when no collision exists", async () => {
    const db = createMockDb({ slugLookup: { "francisco-velez": [] } });
    const slug = await resolveUniqueSellerSlug(
      db as never,
      "Francisco Vélez",
      UID,
      SELLER_ID,
    );
    expect(slug).toBe("francisco-velez");
  });

  it("returns base slug when collision is the same seller", async () => {
    const db = createMockDb({
      slugLookup: { "francisco-velez": [mockDoc(SELLER_ID)] },
    });
    const slug = await resolveUniqueSellerSlug(
      db as never,
      "Francisco Vélez",
      UID,
      SELLER_ID,
    );
    expect(slug).toBe("francisco-velez");
  });

  it("appends uid suffix on collision with another seller", async () => {
    const db = createMockDb({
      slugLookup: {
        "francisco-velez": [mockDoc(OTHER_SELLER_ID)],
        [`francisco-velez-${UID.slice(0, 8)}`]: [],
      },
    });
    const slug = await resolveUniqueSellerSlug(
      db as never,
      "Francisco Vélez",
      UID,
      SELLER_ID,
    );
    expect(slug).toBe(`francisco-velez-${UID.slice(0, 8)}`);
  });

  it("uses uid tail when both base and suffix are taken", async () => {
    const suffix = `francisco-velez-${UID.slice(0, 8)}`;
    const db = createMockDb({
      slugLookup: {
        "francisco-velez": [mockDoc(OTHER_SELLER_ID)],
        [suffix]: [mockDoc("seller-third")],
      },
    });
    const slug = await resolveUniqueSellerSlug(
      db as never,
      "Francisco Vélez",
      UID,
      SELLER_ID,
    );
    expect(slug).toBe(`francisco-velez-${UID.slice(-8)}`);
  });
});

describe("resolveSellerSlugForCreation", () => {
  it("preserves existing slug when seller doc already exists", async () => {
    const db = createMockDb({
      sellerDocs: {
        [SELLER_ID]: { exists: true, data: { slug: "my-custom-slug" } },
      },
    });
    const slug = await resolveSellerSlugForCreation(
      db as never,
      "New Name",
      UID,
      SELLER_ID,
    );
    expect(slug).toBe("my-custom-slug");
  });

  it("resolves unique slug for new seller", async () => {
    const db = createMockDb({
      slugLookup: { "francisco-velez": [] },
      sellerDocs: { [SELLER_ID]: { exists: false } },
    });
    const slug = await resolveSellerSlugForCreation(
      db as never,
      "Francisco Vélez",
      UID,
      SELLER_ID,
    );
    expect(slug).toBe("francisco-velez");
  });
});
