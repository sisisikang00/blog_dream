import type { Metadata } from "next";
import Link from "next/link";
import { OPERATOR, SITE_NAME, SITE_NAME_TOPIC } from "@/lib/site";

export const metadata: Metadata = { title: "개인정보처리방침" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-7 py-4 leading-7 text-ink">
      <h1 className="text-3xl font-black">개인정보처리방침</h1>
      <p>
        {OPERATOR}은 {SITE_NAME} 방문자의 개인정보를 존중합니다. 이 페이지는 사이트에서
        처리되는 정보와 광고·분석 서비스 이용에 관한 내용을 안내합니다.
      </p>

      <section className="space-y-2">
        <h2 className="text-xl font-extrabold">수집하는 정보</h2>
        <p>
          {SITE_NAME_TOPIC} 회원가입과 댓글 기능이 없으며, 이름·연락처 같은 개인정보를 직접
          수집하지 않습니다. 검색창에 입력한 검색어는 검색 결과를 보여 주는 데에만 쓰이고
          별도로 저장하지 않습니다.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-extrabold">쿠키와 광고</h2>
        <p>
          이 사이트는 Google AdSense 등 제3자 광고 서비스를 사용할 수 있습니다. Google을
          비롯한 제3자 광고 업체는 쿠키를 사용해 방문자가 이전에 이 사이트 또는 다른
          사이트를 방문한 기록을 바탕으로 광고를 게재할 수 있습니다.
        </p>
        <p>
          방문자는 Google 광고 설정(
          <a
            href="https://adssettings.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent underline"
          >
            adssettings.google.com
          </a>
          )에서 맞춤 광고를 해제할 수 있으며, 브라우저 설정에서 쿠키 저장을 거부할 수도
          있습니다.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-extrabold">외부 서비스</h2>
        <p>
          게시글과 이미지는 호스팅 서비스와 외부 저장소에서 제공됩니다. 사이트를 방문하면 접속
          기록(IP 주소, 브라우저 정보 등)이 해당 서비스에 일반적인 웹 요청 정보로 전달될 수
          있습니다.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-extrabold">문의</h2>
        <p>
          개인정보 관련 문의는{" "}
          <Link href="/contact" className="text-accent underline">
            문의하기
          </Link>{" "}
          페이지를 확인해 주세요.
        </p>
      </section>
    </article>
  );
}
