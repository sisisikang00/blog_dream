import type { Metadata } from "next";
import { CONTACT_EMAIL, OPERATOR, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "문의하기" };

export default function ContactPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 py-4 leading-7 text-ink">
      <h1 className="text-3xl font-black">문의하기</h1>
      <p>
        {SITE_NAME}의 콘텐츠 오류 제보, 수정 요청, 개인정보 관련 문의는 {OPERATOR}에 보내 주세요.
        메일을 확인하는 대로 답변드립니다.
      </p>
      {CONTACT_EMAIL ? (
        <a
          className="inline-block font-semibold text-accent underline"
          href={`mailto:${CONTACT_EMAIL}`}
        >
          {CONTACT_EMAIL}
        </a>
      ) : (
        <p className="text-sub">문의 메일 주소는 곧 안내해 드리겠습니다.</p>
      )}
    </article>
  );
}
