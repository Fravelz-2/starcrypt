import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

const PROJECT_ID = "starcrypt-rules-test";
const rules = readFileSync(resolve(process.cwd(), "firestore.rules"), "utf8");

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: "127.0.0.1",
      port: 8080,
    },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

describe("firestore.rules", () => {
  it("allows anyone to read active listings", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, "listings/l1"), {
        status: "active",
        sellerId: "seller-1",
        title: "Item",
      });
    });

    const anon = testEnv.unauthenticatedContext().firestore();
    await assertSucceeds(getDoc(doc(anon, "listings/l1")));
  });

  it("denies anon read of draft listings", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, "listings/l2"), {
        status: "draft",
        sellerId: "seller-1",
        title: "Hidden",
      });
    });

    const anon = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(anon, "listings/l2")));
  });

  it("allows moderator to update listing status (hide → draft)", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, "listings/l3"), {
        status: "active",
        sellerId: "seller-1",
        title: "Live",
      });
    });

    const mod = testEnv
      .authenticatedContext("mod-1", { roleIds: ["moderator"] })
      .firestore();
    await assertSucceeds(updateDoc(doc(mod, "listings/l3"), { status: "draft" }));
  });

  it("denies seller changing listing status on client update", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, "users/seller-uid"), {
        sellerId: "seller-1",
        assignedRoleIds: ["seller"],
        roles: ["seller"],
        banned: false,
      });
      await setDoc(doc(db, "listings/l4"), {
        status: "active",
        sellerId: "seller-1",
        title: "Owned",
      });
    });

    const seller = testEnv.authenticatedContext("seller-uid").firestore();
    await assertFails(updateDoc(doc(seller, "listings/l4"), { status: "draft" }));
  });

  it("allows buyer to read own order; denies stranger", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, "users/buyer-1"), {
        banned: false,
        assignedRoleIds: ["buyer"],
        roles: ["buyer"],
      });
      await setDoc(doc(db, "users/other"), {
        banned: false,
        assignedRoleIds: ["buyer"],
        roles: ["buyer"],
      });
      await setDoc(doc(db, "orders/o1"), {
        buyerId: "buyer-1",
        sellerId: "seller-1",
        status: "awaiting_payment",
      });
    });

    const buyer = testEnv.authenticatedContext("buyer-1").firestore();
    await assertSucceeds(getDoc(doc(buyer, "orders/o1")));

    const stranger = testEnv.authenticatedContext("other").firestore();
    await assertFails(getDoc(doc(stranger, "orders/o1")));
  });

  it("denies client writes to orders and payments", async () => {
    const buyer = testEnv.authenticatedContext("buyer-1").firestore();
    await assertFails(
      setDoc(doc(buyer, "orders/o-new"), {
        buyerId: "buyer-1",
        status: "paid",
      }),
    );
    await assertFails(
      setDoc(doc(buyer, "payments/mp-1"), {
        orderId: "o1",
        status: "succeeded",
      }),
    );
  });
});
