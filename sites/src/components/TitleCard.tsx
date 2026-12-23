import { SITE } from "@/lib/sites";
import { getCategoryLabel } from "@/lib/categories";

/** 대표 사진 대신 쓰는 제목 카드입니다. 색과 아이콘은 sites.ts 에서 바꿉니다. */
export function TitleCard({
  title,
  category,
  size = "card",
}: {
  title: string;
  category: string;
  size?: "card" | "hero";
}) {
  const isHero = size === "hero";
  return (
    <div
      className={`relative flex aspect-video w-full flex-col justify-between overflow-hidden bg-night text-white ${
        isHero ? "p-8 sm:p-12" : "p-4"
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 64 64"
        className={`absolute right-4 top-4 text-gold opacity-90 ${isHero ? "h-16 w-16" : "h-9 w-9"}`}
      >
        <path d={SITE.icon} fill="currentColor" fillRule="evenodd" />
      </svg>
      <span
        className={`font-bold tracking-widest text-gold ${isHero ? "text-sm" : "text-xs"}`}
      >
        {getCategoryLabel(category)}
      </span>
      <p
        className={`line-clamp-3 font-black leading-snug ${
          isHero ? "max-w-[85%] text-3xl sm:text-4xl" : "max-w-[80%] text-base"
        }`}
      >
        {title}
      </p>
    </div>
  );
}
