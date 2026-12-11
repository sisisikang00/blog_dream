/**
 * 사이트 전체 설정 파일입니다.
 * 이름·문구는 여기서, 색상은 src/app/globals.css 의 @theme 에서 바꾸면 사이트 전체에 반영됩니다.
 */

/** 같은 Supabase DB를 쓰는 다른 블로그(PickNote, SheetFix)와 글을 구분하는 값. 바꾸지 마세요. */
export const SITE_ID = "dream";

export const SITE_NAME = "꿈풀이 사전";
export const SITE_NAME_EN = "Dream Dictionary";
export const SITE_TAGLINE = "꿈 속 장면별로 전통 해몽과 심리 해석을 함께 정리합니다";
export const SITE_DESCRIPTION =
  "뱀·돼지·이빨 빠지는 꿈처럼 자주 꾸는 꿈을 장면별로 나눠, 전통 해몽과 심리학적 관점을 함께 정리한 꿈 해석 사전입니다.";

export const OPERATOR = "SISIDETAIL";
export const DEFAULT_SITE_URL = "https://dream.sisidetail.space";
/** 문의 메일 주소. 코드에 직접 적지 말고 환경변수 NEXT_PUBLIC_CONTACT_EMAIL 로 넣습니다. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

/** 모든 글 아래와 푸터에 들어가는 안내 문구 */
export const DISCLAIMER =
  "꿈 해석은 전통적으로 전해지는 풀이와 심리학적 관점을 정리한 참고 자료이며, 앞날이나 결과를 보장하지 않습니다.";

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "");
}
