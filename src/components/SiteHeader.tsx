import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { SITE_NAME, SITE_NAME_EN } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="bg-night text-white">
      <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-xl font-black tracking-tight">{SITE_NAME}</span>
          <span className="hidden text-xs font-semibold tracking-widest text-gold sm:inline">
            {SITE_NAME_EN.toUpperCase()}
          </span>
        </Link>
        <form action="/search" method="get" className="flex items-center gap-2">
          <input
            type="search"
            name="q"
            placeholder="검색 (예: 용, 입춘)"
            aria-label="글 검색"
            className="w-36 border border-white/30 bg-transparent px-3 py-1.5 text-sm text-white placeholder:text-white/50 focus:border-gold focus:outline-none sm:w-56"
          />
          <button
            type="submit"
            className="border border-gold bg-gold px-3 py-1.5 text-sm font-bold text-night hover:bg-transparent hover:text-gold"
          >
            검색
          </button>
        </form>
      </div>
      <nav aria-label="카테고리" className="border-t border-white/10">
        <ul className="mx-auto flex max-w-[1100px] gap-1 overflow-x-auto px-4 sm:px-6">
          {CATEGORIES.map((cat) => (
            <li key={cat.slug} className="shrink-0">
              <Link
                href={`/category/${cat.slug}`}
                className="block px-3 py-2.5 text-sm font-semibold text-white/80 hover:text-gold"
              >
                {cat.name}
              </Link>
            </li>
          ))}
          <li className="shrink-0">
            <Link href="/tools" className="block px-3 py-2.5 text-sm font-semibold text-gold hover:text-white">
              띠·별자리 계산기
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
