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
  {
    slug: "newyear",
    name: "신년운세",
    description: "2027 정미년처럼 해마다 바뀌는 간지와, 그해와 띠의 전통적인 관계",
  },
  {
    slug: "tti",
    name: "띠",
    description: "띠가 바뀌는 날(입춘), 1·2월생 띠 확인표, 띠 사이의 전통 관계",
  },
  {
    slug: "star",
    name: "별자리",
    description: "해마다 조금씩 달라지는 별자리 경계 날짜·시각과 별자리 기본 정보",
  },
  {
    slug: "saju",
    name: "사주·만세력",
    description: "절기, 월주, 일주처럼 사주를 세울 때 쓰는 기준과 계산법",
  },
];

export function getCategoryLabel(slug: string): string {
  return CATEGORIES.find((c) => c.slug === slug)?.name || slug;
}

export function getCategory(slug: string): CategoryItem | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}
