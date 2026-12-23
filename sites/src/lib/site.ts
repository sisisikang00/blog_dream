import { SITE } from "@/lib/sites";

export const SITE_ID = SITE.id;
export const SITE_NAME = SITE.name;
export const SITE_NAME_EN = SITE.nameEn;
export const SITE_TAGLINE = SITE.tagline;
export const SITE_DESCRIPTION = SITE.description;
export const DISCLAIMER = SITE.disclaimer;
export const OPERATOR = "SISIDETAIL";
/** 문의 메일 주소. 코드에 직접 적지 말고 환경변수 NEXT_PUBLIC_CONTACT_EMAIL 로 넣습니다. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || SITE.url).replace(/\/+$/, "");
}
