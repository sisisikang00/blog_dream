import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { DISCLAIMER, OPERATOR, SITE_NAME } from "@/lib/site";
import { SITE } from "@/lib/sites";

export const metadata: Metadata = { title: "소개" };

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 py-4 leading-7 text-ink">
      <h1 className="text-3xl font-black">{SITE_NAME} 소개</h1>
      {SITE.about.map((p) => (
        <p key={p}>{p}</p>
      ))}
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
      </section>
      <p className="text-sm text-sub">운영: {OPERATOR}</p>
    </article>
  );
}
