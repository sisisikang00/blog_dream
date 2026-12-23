import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { DISCLAIMER, OPERATOR, SITE_NAME, SITE_NAME_TOPIC } from "@/lib/site";

export const metadata: Metadata = { title: "소개" };

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 py-4 leading-7 text-ink">
      <h1 className="text-3xl font-black">{SITE_NAME} 소개</h1>
      <p>
        {SITE_NAME_TOPIC} 자주 꾸는 꿈을 장면별로 나누어, 전통 해몽에서 전해지는 풀이와 심리학적
        관점의 해석을 함께 정리합니다. 띠·별자리·사주는 운세를 점치기보다 입춘과 절기처럼 기준이
        되는 날짜와 시각을 계산해 정리합니다.
      </p>

      <section className="space-y-2">
        <h2 className="text-xl font-extrabold">글을 쓰는 방식</h2>
        <p>
          같은 소재의 꿈이라도 장면이 달라지면 풀이가 달라집니다. 그래서 한 가지 의미로
          단정하지 않고, 전통 해몽과 심리적 해석을 나란히 보여 드리며 장면별 차이를 표로
          비교해 정리합니다.
        </p>
        <p>
          해몽은 정답이 정해진 정보가 아닙니다. 글에서는 &quot;전통적으로 이렇게 풀이한다&quot;와
          &quot;심리학에서는 이렇게 본다&quot;를 구분해서 적고, 미래나 결과를 장담하는 표현은
          쓰지 않습니다.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-extrabold">다루는 주제</h2>
        <ul className="list-disc space-y-1 pl-6">
          {CATEGORIES.map((cat) => (
            <li key={cat.slug}>
              <Link href={`/category/${cat.slug}`} className="font-semibold text-accent underline">
                {cat.name}
              </Link>
              : {cat.description}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-extrabold">안내</h2>
        <p>{DISCLAIMER}</p>
        <p>
          꿈 때문에 일상생활이 힘들 만큼 불안하거나 수면에 어려움이 계속된다면, 해몽 글보다
          전문가 상담을 먼저 받아 보시길 권합니다.
        </p>
      </section>

      <p className="text-sm text-sub">운영: {OPERATOR}</p>
    </article>
  );
}
