-- Short videos / microdramas for the Lerato Stories website
-- Run in Supabase -> SQL Editor

create table if not exists public.short_videos (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  description  text,
  author_name  text,
  video_url    text not null,   -- path inside the "videos" bucket (e.g. ep1/episode1.mp4) or a full URL
  poster_url   text,            -- path inside the "videos" bucket (e.g. ep1/poster.jpg) or a full URL
  is_published boolean not null default false,
  sort_order   int not null default 0,
  created_at   timestamptz not null default now()
);

alter table public.short_videos enable row level security;

-- Anyone can read PUBLISHED videos (the website uses the anon key)
create policy "Public can read published videos"
  on public.short_videos for select
  to anon, authenticated
  using (is_published = true);

-- Storage: create a PUBLIC bucket called  videos  in Supabase -> Storage -> New bucket.
-- Public buckets serve files without any extra policy.
