import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/PostCard";
import { PostContent } from "@/components/PostContent";
import { TitleCard } from "@/components/TitleCard";
import { getCategoryLabel } from "@/lib/categories";
import {
  formatDotDate,
  getPostBySlug,
  getPublishedPosts,
  getRelatedPosts,
} from "@/lib/posts";
import { DISCLAIMER, OPERATOR, SITE_NAME, getSiteUrl } from "@/lib/site";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(decodeURIComponent(slug));
  if (!post) return { title: "글을 찾을 수 없습니다" };

  const canonicalUrl = `${getSiteUrl()}/blog/${encodeURIComponent(post.slug)}`;
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: "article",
      locale: "ko_KR",
      title: post.title,
      description: post.excerpt,
      url: canonicalUrl,
      publishedTime: post.created_at,
      modifiedTime: post.updated_at,
      images: post.thumbnail ? [{ url: post.thumbnail, alt: post.title }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: post.thumbnail ? [post.thumbnail] : [],
    },
  };
}

export default async function BlogDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(decodeURIComponent(slug));
  if (!post) notFound();

  const related = await getRelatedPosts(post.slug, post.category, 3);
  const categoryLabel = getCategoryLabel(post.category);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: post.thumbnail ? [post.thumbnail] : [],
    datePublished: post.created_at,
    dateModified: post.updated_at,
    author: { "@type": "Organization", name: OPERATOR },
    publisher: { "@type": "Organization", name: SITE_NAME },
    mainEntityOfPage: `${getSiteUrl()}/blog/${encodeURIComponent(post.slug)}`,
  };

  return (
    <div className="space-y-12">
      <article className="mx-auto max-w-3xl">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />

        <nav aria-label="현재 위치" className="mb-4 flex items-center gap-2 text-xs font-bold text-sub">
          <Link href="/" className="hover:text-accent">HOME</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/category/${post.category}`} className="text-accent hover:underline">
            {categoryLabel}
          </Link>
        </nav>

        <header className="border-b border-line pb-6">
          <h1 className="text-2xl font-black leading-snug tracking-tight text-ink sm:text-3xl">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="mt-3 text-sm leading-6 text-sub sm:text-base">{post.excerpt}</p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-sub">
            <time dateTime={post.created_at}>작성일 {formatDotDate(post.created_at)}</time>
            {post.updated_at !== post.created_at && (
              <time dateTime={post.updated_at}>수정일 {formatDotDate(post.updated_at)}</time>
            )}
          </div>
        </header>

        {post.thumbnail && (
          <figure className="relative my-7 aspect-video w-full overflow-hidden border border-line bg-soft">
            <Image
              src={post.thumbnail}
              alt={`${post.title} 대표 이미지`}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 768px"
            />
          </figure>
        )}

        {!post.thumbnail && (
          <div className="my-7 border border-line">
            <TitleCard title={post.title} category={post.category} size="hero" />
          </div>
        )}

        <div className="mt-7">
          <PostContent content={post.content} hideImageUrl={post.thumbnail} />
        </div>

        <p className="mt-10 border-t border-line pt-5 text-xs leading-5 text-sub">{DISCLAIMER}</p>

        {post.tags && post.tags.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/search?q=${encodeURIComponent(tag)}`}
                className="border border-line bg-soft px-3 py-1.5 text-sm font-bold text-ink hover:border-accent hover:text-accent"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mx-auto max-w-5xl">
          <h2 id="related-title" className="mb-4 text-xl font-extrabold text-ink">
            {categoryLabel} 더 보기
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
