import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/PostCard";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { getPostsByCategory } from "@/lib/posts";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return { title: "카테고리를 찾을 수 없습니다" };
  return { title: category.name, description: category.description };
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const posts = await getPostsByCategory(category.slug);

  return (
    <div className="space-y-8">
      <header className="border-b border-line pb-5">
        <h1 className="text-3xl font-black text-ink">{category.name}</h1>
        <p className="mt-2 text-sm leading-6 text-sub">{category.description}</p>
      </header>

      {posts.length === 0 ? (
        <p className="border border-line p-6 text-sm text-sub">
          이 카테고리에는 아직 글이 없습니다.
        </p>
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
