import { createClient } from "@supabase/supabase-js";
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

function getPublicSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createClient(url, anonKey);
}

export async function getPublishedPosts(): Promise<Post[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("site_id", SITE_ID)
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as Post[];
}

export async function getPostsByCategory(category: string): Promise<Post[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("site_id", SITE_ID)
    .eq("published", true)
    .eq("category", category)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as Post[];
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const supabase = getPublicSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("site_id", SITE_ID)
    .eq("published", true)
    .maybeSingle();

  if (error || !data) return null;
  return data as Post;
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
