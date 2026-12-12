import { supabase } from "./supabase";
import type { Book, Author, ShortVideo } from "./supabase";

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

// ─── Short videos (microdramas) ──────────────────────────────────────────────
// Table: short_videos   Storage bucket: videos (public)
// If the table doesn't exist yet this quietly returns [] and the site shows "Coming Soon".

export async function getPublishedVideos(limit = 12): Promise<ShortVideo[]> {
  const { data, error } = await supabase
    .from("short_videos")
    .select("id, title, description, author_name, video_url, poster_url, is_published, sort_order, created_at")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    if (error.code !== "PGRST205" && error.code !== "42P01") console.error("getPublishedVideos:", JSON.stringify(error));
    return [];
  }
  return (data ?? []) as ShortVideo[];
}

export function getVideoStorageUrl(pathOrUrl: string | null): string | null {
  if (!pathOrUrl) return null;
  if (pathOrUrl.startsWith("http")) return pathOrUrl;
  const { data } = supabase.storage.from("videos").getPublicUrl(pathOrUrl);
  return data?.publicUrl ?? null;
}

// ─── Genres ──────────────────────────────────────────────────────────────────
// Fetched separately so the site keeps working before the "genre" column exists.
export const GENRES = ["Romance", "Drama", "Royalty", "Mystery", "Contemporary", "Children's", "Educational"];

export async function getBookGenres(): Promise<Record<string, string>> {
  const { data, error } = await supabase
    .from("books")
    .select("id, genre")
    .eq("is_published", true)
    .not("genre", "is", null);

  if (error) {
    // 42703 = column does not exist yet; PostgREST reports it as code 42703 or a "column ... does not exist" message
    if (error.code !== "42703" && !/genre/i.test(error.message ?? "")) console.error("getBookGenres:", JSON.stringify(error));
    return {};
  }
  const map: Record<string, string> = {};
  (data ?? []).forEach((r: { id: string; genre: string | null }) => { if (r.genre) map[r.id] = r.genre; });
  return map;
}

export function withGenres(books: Book[], genres: Record<string, string>): Book[] {
  return books.map(b => ({ ...b, genre: genres[b.id] ?? null }));
}

// Genre names in the order set in the "genres" table (sort_order). Returns [] if unreadable.
export async function getGenreOrder(): Promise<string[]> {
  const { data, error } = await supabase
    .from("genres")
    .select("name, sort_order")
    .order("sort_order", { ascending: true });

  if (error) { console.error("getGenreOrder:", JSON.stringify(error)); return []; }
  return (data ?? []).map((g: { name: string }) => (g.name ?? "").trim()).filter(Boolean);
}

// Pills: genres that at least one book uses, in the "genres" table order (others A–Z after)
export function distinctGenres(books: Book[], order: string[] = []): string[] {
  const seen = new Map<string, string>();
  books.forEach(b => {
    const g = (b.genre ?? "").trim();
    if (g && g.length <= 30 && !seen.has(g.toLowerCase())) seen.set(g.toLowerCase(), g);
  });
  const ranked = (order.length ? order : GENRES).map(g => g.toLowerCase());
  const pretty = new Map(order.map(g => [g.toLowerCase(), g]));
  return [...seen.entries()]
    .sort(([a], [b]) => {
      const ia = ranked.indexOf(a), ib = ranked.indexOf(b);
      if (ia !== -1 || ib !== -1) return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
      return a.localeCompare(b);
    })
    .map(([k, v]) => pretty.get(k) ?? v);
}
