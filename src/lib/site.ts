/**
 * 사이트 전체 설정 파일입니다.
 * 이름·문구는 여기서, 색상은 src/app/globals.css 의 @theme 에서 바꾸면 사이트 전체에 반영됩니다.
 */

/** 같은 Supabase DB를 쓰는 다른 블로그(PickNote, SheetFix, 꿈풀이 사전)와 글을 구분하는 값. 바꾸지 마세요. */
export const SITE_ID = "dream";

export const SITE_NAME = "문노트";

/** 이름 끝 받침에 맞춰 "은/는"을 붙입니다. */
export const SITE_NAME_TOPIC = SITE_NAME + ((SITE_NAME.charCodeAt(SITE_NAME.length - 1) - 0xac00) % 28 ? "은" : "는");
export const SITE_NAME_EN = "MoonNote";
export const SITE_TAGLINE = "태몽·길몽·흉몽 풀이와 띠·별자리·사주의 기준 날짜를 정리합니다";
export const SITE_DESCRIPTION =
  "태몽·길몽·흉몽을 전통 해몽과 심리학 관점으로 나눠 정리하고, 입춘과 절기 시각을 계산해 띠·별자리·사주의 기준 날짜를 알려 주는 사전입니다.";

export const OPERATOR = "SISIDETAIL";
export const DEFAULT_SITE_URL = "https://dream.sisidetail.space";
/** 문의 메일 주소. 코드에 직접 적지 말고 환경변수 NEXT_PUBLIC_CONTACT_EMAIL 로 넣습니다. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

/** 모든 글 아래와 푸터에 들어가는 안내 문구 */
export const DISCLAIMER =
  "꿈 풀이와 운세는 전통적으로 전해지는 해석을 정리한 참고 자료이며, 앞날이나 결과, 아이의 성별을 알려 주지 않습니다.";

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "");
}

export function pageMeta(path: string, title?: string, description?: string) {
  const url = `${getSiteUrl()}${path === "/" ? "" : path}`;
  return {
    alternates: { canonical: url },
    openGraph: {
      type: "website" as const,
      locale: "ko_KR",
      url,
      siteName: SITE_NAME,
      title: title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} (${SITE_NAME_EN})`,
      description: description || SITE_DESCRIPTION,
    },
  };
}
