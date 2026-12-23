import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { CATEGORIES } from "@/lib/categories";
import {
  DISCLAIMER,
  OPERATOR,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_NAME_EN,
  getSiteUrl,
} from "@/lib/site";
import { SITE } from "@/lib/sites";
import "./globals.css";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE_NAME} (${SITE_NAME_EN}) | ${SITE.headline}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": `${siteUrl}/rss.xml` },
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: siteUrl,
    siteName: SITE_NAME,
    title: `${SITE_NAME} (${SITE_NAME_EN})`,
    description: SITE_DESCRIPTION,
  },
  icons: {
    icon: `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="${SITE.colors.night}"/><path transform="translate(9 9) scale(.72)" fill-rule="evenodd" fill="${SITE.colors.gold}" d="${SITE.icon}"/></svg>`
    )}`,
  },
  twitter: { card: "summary_large_image" },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NAVER_SITE_VERIFICATION
      ? { "naver-site-verification": process.env.NAVER_SITE_VERIFICATION }
      : undefined,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  return (
    <html
      lang="ko"
      style={Object.fromEntries(Object.entries(SITE.colors).map(([k, v]) => [`--color-${k}`, v]))}
    >
      <head>
        {adsenseClient ? (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
          />
        ) : null}
      </head>
      <body className="flex min-h-screen flex-col bg-white text-ink antialiased">
        <SiteHeader />

        <main className="mx-auto w-full max-w-[1100px] flex-1 px-4 py-8 sm:px-6">{children}</main>

        <footer className="mt-14 bg-night text-white/80">
          <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6">
            <p className="text-lg font-black text-white">{SITE_NAME}</p>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/category/${cat.slug}`} className="hover:text-gold">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
            <nav
              aria-label="사이트 안내"
              className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/10 pt-5 text-sm"
            >
              <Link href="/about" className="hover:text-gold">소개</Link>
              <span aria-hidden="true">|</span>
              <Link href="/privacy" className="hover:text-gold">개인정보처리방침</Link>
              <span aria-hidden="true">|</span>
              <Link href="/terms" className="hover:text-gold">이용약관</Link>
              <span aria-hidden="true">|</span>
              <Link href="/contact" className="hover:text-gold">문의하기</Link>
              <span aria-hidden="true">|</span>
              <a href="/rss.xml" className="hover:text-gold">RSS</a>
              <span aria-hidden="true">|</span>
              <a href="/sitemap.xml" className="hover:text-gold">Sitemap</a>
            </nav>
            <p className="mt-4 text-xs leading-5 text-white/60">{DISCLAIMER}</p>
            <p className="mt-2 text-xs text-white/60">
              © {new Date().getFullYear()} {OPERATOR}. All rights reserved.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
