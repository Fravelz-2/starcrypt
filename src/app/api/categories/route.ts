import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";
import { slugify } from "@/lib/firestore/utils";
import { revalidateCategories } from "@/lib/marketplace/revalidate-catalog";
import type { CategoryIconName } from "@/types/marketplace";

const categoryIconSchema = z.enum([
  "laptop",
  "shirt",
  "layers",
  "wrench",
  "gamepad-2",
  "palette",
  "layout-grid",
]);

const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  icon: categoryIconSchema.default("layers"),
});

export async function POST(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    requirePermissionUser(await getRequestUser(request), "listings.create");

    const parsed = createCategorySchema.safeParse(await request.json());
    if (!parsed.success) return jsonError("Datos de categoría inválidos", 400);

    const { name, icon } = parsed.data;
    const slug = slugify(name);
    if (!slug) return jsonError("Nombre de categoría inválido", 400);

    const db = getAdminDb();
    const duplicate = await db
      .collection("categories")
      .where("slug", "==", slug)
      .limit(1)
      .get();
    if (!duplicate.empty) {
      const existing = duplicate.docs[0];
      return jsonOk({
        category: {
          id: existing.id,
          slug: String(existing.data().slug ?? slug),
          name: String(existing.data().name ?? name),
          icon: (existing.data().icon as CategoryIconName) ?? icon,
        },
      });
    }

    const id = `cat-${slug}-${Date.now().toString(36)}`;
    const category = {
      id,
      slug,
      name,
      icon,
      createdAt: new Date().toISOString(),
    };

    await db.collection("categories").doc(id).set(category);
    revalidateCategories();
    return jsonOk({ category });
  } catch (error) {
    return handleApiError(error);
  }
}
