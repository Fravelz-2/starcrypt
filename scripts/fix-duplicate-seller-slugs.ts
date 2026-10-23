/**
 * One-shot migration: rename duplicate seller slugs in Firestore.
 *
 * Usage (requires FIREBASE_SERVICE_ACCOUNT in env):
 *   pnpm exec tsx scripts/fix-duplicate-seller-slugs.ts
 *   pnpm exec tsx scripts/fix-duplicate-seller-slugs.ts --dry-run
 */

import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

type SellerRecord = {
  id: string;
  slug: string;
  ownerId?: string;
  createdAt?: string;
};

function getServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT is required");
  }
  return JSON.parse(raw) as {
    project_id: string;
    client_email: string;
    private_key: string;
  };
}

function getDb() {
  if (getApps().length === 0) {
    const serviceAccount = getServiceAccount();
    initializeApp({
      credential: cert({
        projectId: serviceAccount.project_id,
        clientEmail: serviceAccount.client_email,
        privateKey: serviceAccount.private_key.replace(/\\n/g, "\n"),
      }),
    });
  }
  return getFirestore();
}

function pickKeeper(sellers: SellerRecord[]): SellerRecord {
  return [...sellers].sort((a, b) => {
    const aTime = a.createdAt ?? "";
    const bTime = b.createdAt ?? "";
    if (aTime && bTime && aTime !== bTime) return aTime.localeCompare(bTime);
    return a.id.localeCompare(b.id);
  })[0]!;
}

function uniqueSlugForSeller(baseSlug: string, ownerId: string): string {
  const uid = ownerId.replace(/-/g, "");
  return `${baseSlug}-${uid.slice(0, 8)}`;
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const db = getDb();
  const snapshot = await db.collection("sellers").get();

  const bySlug = new Map<string, SellerRecord[]>();
  for (const doc of snapshot.docs) {
    const data = doc.data();
    const slug = String(data.slug ?? "").trim();
    if (!slug) continue;
    const record: SellerRecord = {
      id: doc.id,
      slug,
      ownerId: typeof data.ownerId === "string" ? data.ownerId : undefined,
      createdAt: typeof data.createdAt === "string" ? data.createdAt : undefined,
    };
    const group = bySlug.get(slug) ?? [];
    group.push(record);
    bySlug.set(slug, group);
  }

  const duplicates = [...bySlug.entries()].filter(([, sellers]) => sellers.length > 1);
  if (duplicates.length === 0) {
    console.log("No duplicate seller slugs found.");
    return;
  }

  console.log(
    `Found ${duplicates.length} slug(s) with duplicates${dryRun ? " (dry run)" : ""}:`,
  );

  const revalidatePaths = new Set<string>();

  for (const [slug, sellers] of duplicates) {
    const keeper = pickKeeper(sellers);
    const toRename = sellers.filter((seller) => seller.id !== keeper.id);

    console.log(
      `\nSlug "${slug}": keep ${keeper.id}, rename ${toRename.length} seller(s)`,
    );

    for (const seller of toRename) {
      if (!seller.ownerId) {
        console.warn(`  SKIP ${seller.id}: missing ownerId`);
        continue;
      }

      const newSlug = uniqueSlugForSeller(slug, seller.ownerId);
      console.log(`  ${seller.id}: ${slug} -> ${newSlug}`);

      if (!dryRun) {
        await db.collection("sellers").doc(seller.id).update({ slug: newSlug });
      }

      revalidatePaths.add(`/vendedor/${slug}`);
      revalidatePaths.add(`/vendedor/${newSlug}`);
    }
  }

  if (revalidatePaths.size > 0) {
    console.log("\nRevalidate these paths after deploy (or trigger ISR revalidation):");
    for (const path of revalidatePaths) {
      console.log(`  ${path}`);
    }
  }

  if (dryRun) {
    console.log("\nDry run complete. Re-run without --dry-run to apply changes.");
  } else {
    console.log("\nMigration complete.");
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
