import type { Metadata } from "next";
import { DISCLAIMER, OPERATOR, SITE_NAME, SITE_NAME_TOPIC } from "@/lib/site";

export const metadata: Metadata = { title: "이용약관" };

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-7 py-4 leading-7 text-ink">
      <h1 className="text-3xl font-black">이용약관</h1>
      <p>{SITE_NAME_TOPIC} {OPERATOR}이 운영하는 정보 제공 웹사이트입니다.</p>

      <section className="space-y-2">
        <h2 className="text-xl font-extrabold">콘텐츠 이용</h2>
        <p>{DISCLAIMER} 글의 내용만으로 중요한 결정을 내리지 마시고, 참고 자료로만 활용해 주세요.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-extrabold">저작권</h2>
        <p>
          별도 표시가 없는 {SITE_NAME}의 글과 디자인에 대한 권리는 {OPERATOR}에 있습니다.
          허락 없이 글을 그대로 복제하거나 배포할 수 없습니다.
        </p>
      </section>
    </article>
  );
}
