import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Book {
  id: string;
  title: string;
  subtitle: string | null;
  author_name: string;
  description: string | null;
  cover_image_url: string | null;
  book_text: string | null;        // full text — we slice first 200 chars for preview
  story: string | null;
  rating: string | null;
  total_pages: number | null;
  price_zar: number | null;
  free_chapter_count: number | null;
  preview_chapters: number | null;
  is_published: boolean;
  review_status: string | null;
  featured: boolean | null;
  requires_subscription: boolean | null;
  google_play_product_id: string | null;
  apple_store_product_id: string | null;
  created_at: string;
}

export interface Author {
  id: string;
  user_id: string;
  display_name: string;
  first_name: string | null;
  surname: string | null;
  bio: string | null;
  city: string | null;
  country: string | null;
  publishing_house: string | null;
  email?: string | null;
  phone?: string | null;
  book_count?: number;
}
