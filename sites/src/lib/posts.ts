import data from "@/generated/posts.json";
import { SITE_ID } from "@/lib/site";

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  thumbnail: string | null;
  category: string;
  tags: string[];
  published: boolean;
  created_at: string;
  updated_at: string;
  site_id?: string;
}

const ALL = (data as Post[])
  .filter((p) => p.site_id === SITE_ID && p.published)
  .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));

export async function getPublishedPosts(): Promise<Post[]> {
  return ALL;
}

export async function getPostsByCategory(category: string): Promise<Post[]> {
  return ALL.filter((p) => p.category === category);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  return ALL.find((p) => p.slug === slug) ?? null;
}

/** 같은 카테고리의 다른 글 */
export async function getRelatedPosts(
  currentSlug: string,
  category: string,
  limit = 4
): Promise<Post[]> {
  const posts = await getPostsByCategory(category);
  return posts.filter((p) => p.slug !== currentSlug).slice(0, limit);
}

export async function searchPublishedPosts(query: string): Promise<Post[]> {
  const posts = await getPublishedPosts();
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return posts;

  return posts.filter((post) => {
    const haystack = [post.title, post.excerpt, post.content, ...(post.tags || [])]
      .join(" ")
      .toLowerCase();
    return haystack.includes(trimmed);
  });
}

export function formatDotDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const parts = new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Seoul",
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}.${get("month")}.${get("day")}`;
}
