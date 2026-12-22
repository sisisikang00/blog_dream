export interface CategoryItem {
  slug: string;
  name: string;
  description: string;
}

export const CATEGORIES: CategoryItem[] = [
  {
    slug: "taemong",
    name: "태몽",
    description: "용, 호랑이, 과일, 꽃처럼 태몽으로 전해지는 꿈의 전통 풀이와 의미",
  },
  {
    slug: "gilmong",
    name: "길몽",
    description: "해, 맑은 물, 재물, 열매처럼 좋은 일의 징조로 풀이되는 꿈 정리",
  },
  {
    slug: "hyungmong",
    name: "흉몽",
    description: "흉몽으로 알려진 꿈이 전통에서 어떻게 풀이되는지, 심리적으로는 어떻게 보는지 정리",
  },
];

export function getCategoryLabel(slug: string): string {
  return CATEGORIES.find((c) => c.slug === slug)?.name || slug;
}

export function getCategory(slug: string): CategoryItem | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}
