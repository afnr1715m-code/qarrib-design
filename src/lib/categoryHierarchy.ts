import type { Category, CategoryId } from "../types/domain";

/** Top-level entries: main categories (no parent) and any parentless
 * standalone category (e.g. "مشاريع أخرى"). */
export function getMainCategories(categories: Category[]): Category[] {
  return categories.filter((c) => !c.parentId);
}

export function getSubcategories(categories: Category[], mainId: CategoryId): Category[] {
  return categories.filter((c) => c.parentId === mainId);
}

export function isMainCategory(categories: Category[], id: CategoryId): boolean {
  return categories.some((c) => c.parentId === id);
}

/** True if a product/project's leaf category id matches the selected filter
 * value, where the selection may itself be a main category (in which case
 * any of its subcategories' leaf ids also match) or a leaf id (exact match). */
export function categoryMatches(
  leafId: CategoryId,
  selectedId: CategoryId | "all",
  categoriesById: Map<CategoryId, Category>
): boolean {
  if (selectedId === "all") return true;
  if (leafId === selectedId) return true;
  const leaf = categoriesById.get(leafId);
  return leaf?.parentId === selectedId;
}
