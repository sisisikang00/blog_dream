export interface CategoryItem {
  slug: string;
  name: string;
  description: string;
}

export const CATEGORIES: CategoryItem[] = [
  {
    slug: "animals",
    name: "동물 꿈",
    description: "뱀, 돼지, 호랑이, 개처럼 동물이 나오는 꿈의 전통 해몽과 심리 해석",
  },
  {
    slug: "people",
    name: "사람 꿈",
    description: "가족, 연인, 전 애인, 돌아가신 분이 나오는 꿈을 장면별로 정리",
  },
  {
    slug: "nature",
    name: "자연·날씨 꿈",
    description: "물, 불, 바다, 비, 눈, 지진처럼 자연 현상이 나오는 꿈 풀이",
  },
  {
    slug: "places-things",
    name: "장소·물건 꿈",
    description: "집, 차, 돈, 계단처럼 장소와 물건이 중심이 되는 꿈 해석",
  },
  {
    slug: "body",
    name: "신체·옷 꿈",
    description: "이빨, 머리카락, 피, 옷 등 몸과 관련된 꿈의 상징 정리",
  },
  {
    slug: "situations",
    name: "상황·행동 꿈",
    description: "쫓기는 꿈, 떨어지는 꿈, 시험 꿈처럼 반복되는 상황별 해석",
  },
  {
    slug: "taemong",
    name: "태몽·길몽",
    description: "태몽과 길몽으로 자주 풀이되는 꿈의 전통 해석 모음",
  },
];

export function getCategoryLabel(slug: string): string {
  return CATEGORIES.find((c) => c.slug === slug)?.name || slug;
}

export function getCategory(slug: string): CategoryItem | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}
