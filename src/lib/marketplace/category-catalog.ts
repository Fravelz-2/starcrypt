import { categories as defaultCategories } from "@/data/categories";
import type { Category } from "@/types/marketplace";

export function mergeCategories(firestoreCategories: Category[]): Category[] {
  const byId = new Map<string, Category>();
  for (const category of defaultCategories) {
    byId.set(category.id, category);
  }
  for (const category of firestoreCategories) {
    byId.set(category.id, category);
  }
  return Array.from(byId.values()).toSorted((a, b) =>
    a.name.localeCompare(b.name, "es"),
  );
}

export function findCategoryById(
  categories: Category[],
  id: string,
): Category | undefined {
  return categories.find((category) => category.id === id);
}
