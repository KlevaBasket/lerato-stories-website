// app/book/opengraph-image.tsx
//
// Next.js will call this to generate the og:image for any
// /book?bookId=xxx URL. WhatsApp, iMessage, Twitter etc
// will show the book cover image when the link is shared.
//
// Place this file at: app/book/opengraph-image.tsx

import { ImageResponse } from 'next/og';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'edge';
export const alt = 'Lerato Stories';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OGImage({
  searchParams,
}: {
  searchParams: { bookId?: string };
}) {
  const bookId = searchParams?.bookId;

  // fallback — no bookId
  if (!bookId) {
    return new ImageResponse(
      <div
        style={{
          width: 1200,
          height: 630,
          background: '#1a0a0f',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div style={{ fontSize: 64, color: '#e8a838', fontWeight: 700 }}>
          Lerato Stories
        </div>
        <div style={{ fontSize: 24, color: 'rgba(242,230,216,0.6)' }}>
          African Romance Books
        </div>
      </div>,
      { ...size }
    );
  }

  // fetch book from Supabase
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data: book } = await supabase
    .from('books')
    .select('title, author_name, cover_image_url, price_zar, free_chapter_count')
    .eq('id', bookId)
    .eq('is_published', true)
    .single();

  if (!book) {
    return new ImageResponse(
      <div
        style={{
          width: 1200,
          height: 630,
          background: '#1a0a0f',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ fontSize: 48, color: '#e8a838' }}>Lerato Stories</div>
      </div>,
      { ...size }
    );
  }

  const isFree = book.price_zar === null;
  const priceText = isFree
    ? 'Free to read'
    : `R${book.price_zar} · ${book.free_chapter_count} free chapters`;

  return new ImageResponse(
    <div
      style={{
        width: 1200,
        height: 630,
        background: '#1a0a0f',
        display: 'flex',
        position: 'relative',
      }}
    >
      {/* cover image — left half */}
      {book.cover_image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={book.cover_image_url}
          alt={book.title}
          style={{
            width: 420,
            height: 630,
            objectFit: 'cover',
          }}
        />
      )}

      {/* dark overlay on left */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 420,
          height: 630,
          background:
            'linear-gradient(to right, transparent 60%, #1a0a0f 100%)',
        }}
      />

      {/* right side content */}
      <div
        style={{
          flex: 1,
          padding: '60px 60px 60px 40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 0,
        }}
      >
        {/* brand */}
        <div
          style={{
            fontSize: 16,
            color: '#e8a838',
            fontWeight: 700,
            letterSpacing: 2,
            textTransform: 'uppercase',
            marginBottom: 24,
          }}
        >
          LERATO STORIES
        </div>

        {/* title */}
        <div
          style={{
            fontSize: book.title.length > 20 ? 48 : 60,
            fontWeight: 700,
            color: '#f2e6d8',
            lineHeight: 1.1,
            marginBottom: 16,
          }}
        >
          {book.title}
        </div>

        {/* author */}
        <div
          style={{
            fontSize: 22,
            color: 'rgba(242,230,216,0.6)',
            marginBottom: 32,
          }}
        >
          by {book.author_name}
        </div>

        {/* price chip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div
            style={{
              background: isFree ? '#4ac87a' : '#e8a838',
              color: '#1a0a0f',
              fontSize: 18,
              fontWeight: 700,
              padding: '8px 20px',
              borderRadius: 24,
            }}
          >
            {priceText}
          </div>
        </div>

        {/* bottom tagline */}
        <div
          style={{
            marginTop: 'auto',
            fontSize: 16,
            color: 'rgba(242,230,216,0.35)',
          }}
        >
          Download on Google Play
        </div>
      </div>
    </div>,
    { ...size }
  );
}
