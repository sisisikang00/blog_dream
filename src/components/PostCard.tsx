import Image from "next/image";
import Link from "next/link";
import { getCategoryLabel } from "@/lib/categories";
import { TitleCard } from "@/components/TitleCard";
import { formatDotDate, type Post } from "@/lib/posts";

/** 글 목록 카드. 대표 이미지가 없으면 제목 카드로 대신합니다. */
export function PostCard({ post }: { post: Post }) {
  return (
    <article className="group flex flex-col border border-line bg-white transition-colors hover:border-accent">
      <Link href={`/blog/${encodeURIComponent(post.slug)}`} className="flex flex-1 flex-col">
        {post.thumbnail ? (
          <div className="relative aspect-video w-full overflow-hidden bg-soft">
            <Image
              src={post.thumbnail}
              alt={`${post.title} 대표 이미지`}
              fill
              sizes="(max-width: 768px) 100vw, 360px"
              className="object-cover"
            />
          </div>
        ) : (
          <TitleCard title={post.title} category={post.category} />
        )}
        <div className="flex flex-1 flex-col gap-2 p-4">
          <span className="text-xs font-bold text-accent">{getCategoryLabel(post.category)}</span>
          <h3 className="text-base font-extrabold leading-snug text-ink group-hover:text-accent">
            {post.title}
          </h3>
          <p className="line-clamp-2 text-sm leading-6 text-sub">{post.excerpt}</p>
          <time dateTime={post.created_at} className="mt-auto pt-2 text-xs text-sub">
            {formatDotDate(post.created_at)}
          </time>
        </div>
      </Link>
    </article>
  );
}
