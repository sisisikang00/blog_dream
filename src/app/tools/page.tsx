import type { Metadata } from "next";
import Link from "next/link";
import { TtiStarCalculator } from "@/components/TtiStarCalculator";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = {
  title: "띠·별자리 계산기 (입춘 시각·별자리 경계 기준)",
  description:
    "생년월일과 태어난 시각을 넣으면 그해 입춘 시각과 실제 별자리 경계 시각을 비교해 띠와 별자리를 알려 주는 계산기입니다. 1931~2040년.",
  ...pageMeta(
    "/tools",
    "띠·별자리 계산기",
    "생년월일과 태어난 시각을 넣으면 그해 입춘 시각과 실제 별자리 경계 시각을 비교해 띠와 별자리를 알려 주는 계산기입니다.",
  ),
};

export default function ToolsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-black text-ink">띠·별자리 계산기</h1>
        <p className="leading-7 text-sub">
          1월이나 2월 초에 태어났다면 띠가 헷갈리고, 별자리가 바뀌는 날 근처에 태어났다면
          별자리가 헷갈립니다. 이 계산기는 태어난 해의 <strong>입춘 시각</strong>과{" "}
          <strong>태양이 별자리를 옮기는 시각</strong>을 직접 비교합니다.
        </p>
      </header>

      <TtiStarCalculator />

      <section className="space-y-3 leading-7 text-ink">
        <h2 className="pt-4 text-xl font-extrabold">계산 기준</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>띠:</strong> 사주와 만세력은 음력 설날이 아니라 입춘(태양 황경 315도)을 한
            해의 시작으로 봅니다. 그래서 입춘 시각 전에 태어났으면 전년도 띠입니다.
          </li>
          <li>
            <strong>별자리:</strong> 태양의 겉보기 황경이 30도씩 바뀌는 시각을 별자리 경계로
            썼습니다. 흔히 쓰는 서양 점성술의 별자리(회귀황도 기준)입니다.
          </li>
          <li>
            <strong>시각:</strong> 모두 한국 시각이며 분 단위로 반올림했습니다. 2027년 값은
            한국천문연구원 월력요항의 절기 시각과 1분 안쪽으로 일치합니다. 경계와 몇 분 차이라면
            한 번 더 확인해 주세요.
          </li>
        </ul>
        <p className="text-sm text-sub">
          자세한 설명은{" "}
          <Link href="/category/tti" className="text-accent underline">
            띠
          </Link>
          ,{" "}
          <Link href="/category/star" className="text-accent underline">
            별자리
          </Link>{" "}
          글에 정리해 두었습니다.
        </p>
      </section>
    </article>
  );
}
