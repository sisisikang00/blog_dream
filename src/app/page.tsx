import Link from "next/link";
import { PostCard } from "@/components/PostCard";
import { CATEGORIES } from "@/lib/categories";
import { getPublishedPosts } from "@/lib/posts";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const revalidate = 60;

export default async function HomePage() {
  const posts = await getPublishedPosts();

  return (
    <div className="space-y-12">
      <section className="border border-line bg-soft px-6 py-10 sm:px-10">
        <h1 className="text-3xl font-black leading-tight text-ink sm:text-4xl">{SITE_NAME}</h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-sub">
          {SITE_TAGLINE}. 꿈은 장면별로 비교하고, 띠와 별자리는 바뀌는 시각을 계산해서 보여 드립니다.
        </p>
        <Link
          href="/tools"
          className="mt-5 inline-block bg-accent px-5 py-2.5 text-sm font-bold text-white hover:bg-night"
        >
          내 띠·별자리 계산하기
        </Link>
      </section>

      <section aria-labelledby="home-categories">
        <h2 id="home-categories" className="mb-4 text-xl font-extrabold text-ink">
          카테고리별로 찾기
        </h2>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => (
            <li key={cat.slug}>
              <Link
                href={`/category/${cat.slug}`}
                className="block h-full border border-line p-4 hover:border-accent"
              >
                <span className="font-extrabold text-ink">{cat.name}</span>
                <span className="mt-1 block text-sm leading-6 text-sub">{cat.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="home-latest">
        <h2 id="home-latest" className="mb-4 text-xl font-extrabold text-ink">
          최신 글
        </h2>
        {posts.length === 0 ? (
          <p className="border border-line p-6 text-sm text-sub">
            아직 등록된 글이 없습니다. 곧 첫 글이 올라옵니다.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
