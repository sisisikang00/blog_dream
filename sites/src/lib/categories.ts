import { SITE, type CategoryItem } from "@/lib/sites";

export type { CategoryItem };
export const CATEGORIES: CategoryItem[] = SITE.categories;

export function getCategoryLabel(slug: string): string {
  return CATEGORIES.find((c) => c.slug === slug)?.name || slug;
}

export function getCategory(slug: string): CategoryItem | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}
