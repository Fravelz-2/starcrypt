import { describe, expect, it } from "vitest";

import {
  findProhibitedContent,
  validateListingContent,
} from "@/lib/legal/prohibited-content";

describe("prohibited-content", () => {
  it("flags hacked account listings", () => {
    expect(findProhibitedContent("Vendo cuenta hackeada de Steam")).toMatchObject({
      label: "cuentas hackeadas",
    });
  });

  it("allows normal product titles", () => {
    expect(findProhibitedContent("Ledger Nano X — Nuevo sellado")).toBeNull();
  });

  it("validates title and description together", () => {
    expect(
      validateListingContent("MacBook Air M2", "Incluye combo list de Netflix"),
    ).toContain("contenido no permitido");
  });
});
