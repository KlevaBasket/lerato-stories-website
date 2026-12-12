import { supabase } from "./supabase";
import type { Book, Author } from "./supabase";

// ─── Books ───────────────────────────────────────────────────────────────────
// author_name is a direct column on the books table — no join needed.
// Filter: is_published = true (the actual boolean column)

export async function getPublishedBooks(story?: string): Promise<Book[]> {
  let query = supabase
    .from("books")
    .select("id, title, subtitle, author_name, description, cover_image_url, story, rating, total_pages, price_zar, is_published, review_status, featured, requires_subscription, google_play_product_id, apple_store_product_id, created_at")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (story && story !== "All") {
    query = query.ilike("story", story);
  }

  const { data, error } = await query;
  if (error) { console.error("getPublishedBooks:", JSON.stringify(error)); return []; }
  return (data ?? []) as Book[];
}

export async function getNewBooks(limit = 8): Promise<Book[]> {
  const { data, error } = await supabase
    .from("books")
    .select("id, title, subtitle, author_name, description, cover_image_url, story, rating, total_pages, price_zar, is_published, review_status, featured, created_at")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) { console.error("getNewBooks:", JSON.stringify(error)); return []; }
  return (data ?? []) as Book[];
}

export async function getFeaturedBooks(limit = 6): Promise<Book[]> {
  const { data, error } = await supabase
    .from("books")
    .select("id, title, subtitle, author_name, description, cover_image_url, story, rating, total_pages, price_zar, is_published, featured, created_at")
    .eq("is_published", true)
    .eq("featured", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) { console.error("getFeaturedBooks:", JSON.stringify(error)); return []; }
  return (data ?? []) as Book[];
}

export async function getBookById(id: string): Promise<Book | null> {
  const { data, error } = await supabase
    .from("books")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) return null;
  return data as Book;
}

export async function getDistinctStories(): Promise<string[]> {
  const { data, error } = await supabase
    .from("books")
    .select("story")
    .eq("is_published", true)
    .not("story", "is", null);

  if (error) { console.error("getDistinctStories:", JSON.stringify(error)); return []; }
  const unique = [...new Set((data ?? []).map((r: { story: string }) => r.story).filter(Boolean))];
  return unique.sort();
}

// ─── Authors ─────────────────────────────────────────────────────────────────

export async function getAuthors(): Promise<Author[]> {
  const { data, error } = await supabase
    .from("author_profiles")
    .select("id, user_id, display_name, first_name, surname, bio, city, country, publishing_house, email, phone")
    .order("display_name");

  if (error) { console.error("getAuthors:", JSON.stringify(error)); return []; }

  const authorNames = (data ?? []).map((a: { display_name: string }) => a.display_name).filter(Boolean);
  if (authorNames.length === 0) return (data ?? []) as Author[];

  // Count published books per author using the author_name column
  const { data: counts, error: countError } = await supabase
    .from("books")
    .select("author_name")
    .eq("is_published", true)
    .in("author_name", authorNames);

  if (countError) console.error("getAuthors (counts):", JSON.stringify(countError));

  const countMap: Record<string, number> = {};
  (counts ?? []).forEach((r: { author_name: string }) => {
    countMap[r.author_name] = (countMap[r.author_name] ?? 0) + 1;
  });

  return (data ?? []).map((a: Record<string, unknown>) => ({
    ...a,
    book_count: countMap[a.display_name as string] ?? 0,
  })) as Author[];
}

// ─── Cover URL helper ─────────────────────────────────────────────────────────

export function getCoverUrl(cover_image_url: string | null): string | null {
  if (!cover_image_url) return null;
  if (cover_image_url.startsWith("http")) return cover_image_url;
  const { data } = supabase.storage.from("Covers").getPublicUrl(cover_image_url);
  return data?.publicUrl ?? null;
}
