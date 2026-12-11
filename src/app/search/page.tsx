import type { Metadata } from "next";
import { PostCard } from "@/components/PostCard";
import { searchPublishedPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "검색",
  robots: { index: false, follow: true },
};

interface PageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: PageProps) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const posts = query ? await searchPublishedPosts(query) : [];

  return (
    <div className="space-y-8">
      <header className="border-b border-line pb-5">
        <h1 className="text-3xl font-black text-ink">검색</h1>
        <p className="mt-2 text-sm text-sub">
          {query ? `"${query}" 검색 결과 ${posts.length}건` : "검색어를 입력해 주세요."}
        </p>
      </header>

      {query && posts.length === 0 ? (
        <p className="border border-line p-6 text-sm text-sub">일치하는 글이 없습니다.</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
