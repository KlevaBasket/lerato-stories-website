// app/book/BookShareClient.tsx
// The client-side interactive part of the book share page.
// Imported by app/book/page.tsx

'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const PLAY_STORE =
  'https://play.google.com/store/apps/details?id=com.mycompany.leratobooks&pcampaignid=web_share';

interface Book {
  id: string;
  title: string;
  subtitle: string;
  author_name: string;
  description: string;
  cover_image_url: string;
  price_zar: number | null;
  free_chapter_count: number;
  rating: number | null;
  requires_subscription: boolean;
}

function BookSharePage() {
  const params = useSearchParams();
  const bookId = params.get('bookId');
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!bookId) {
      setError(true);
      setLoading(false);
      return;
    }

    // try deep link immediately — opens app if installed
    window.location.href = `leratostories://book?bookId=${bookId}`;

    // fetch book details in parallel
    supabase
      .from('books')
      .select(
        'id,title,subtitle,author_name,description,cover_image_url,price_zar,free_chapter_count,rating,requires_subscription'
      )
      .eq('id', bookId)
      .eq('is_published', true)
      .single()
      .then(({ data, error: err }) => {
        if (err || !data) setError(true);
        else setBook(data as Book);
        setLoading(false);
      });
  }, [bookId]);

  const isFree =
    book && book.price_zar === null && !book.requires_subscription;
  const priceDisplay = book?.price_zar ? `R${book.price_zar}` : 'Free';

  const s = {
    page: { minHeight: '100vh', background: '#1a0a0f', color: '#f2e6d8', fontFamily: 'Georgia, serif', display: 'flex' as const, flexDirection: 'column' as const, alignItems: 'center' as const },
    header: { width: '100%', background: '#2a0a18', borderBottom: '1px solid #3d1525', padding: '16px 20px', display: 'flex' as const, alignItems: 'center' as const, gap: 12 },
    logo: { width: 36, height: 36, borderRadius: '50%', border: '2px solid #e8a838' },
    brand: { color: '#f2e6d8', fontSize: 18, fontWeight: 700, margin: 0, fontFamily: 'sans-serif' },
    container: { maxWidth: 480, width: '100%', padding: '32px 20px 48px' },
    cover: { width: '100%', maxHeight: 420, objectFit: 'cover' as const, borderRadius: 16, marginBottom: 24, boxShadow: '0 20px 60px rgba(0,0,0,0.6)', display: 'block' },
    coverPlaceholder: { width: '100%', height: 300, background: '#2a0a18', borderRadius: 16, marginBottom: 24, display: 'flex' as const, alignItems: 'center' as const, justifyContent: 'center' as const, fontSize: 48 },
    badge: { display: 'inline-block', background: '#e8a838', color: '#1a0a0f', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, marginBottom: 12, fontFamily: 'sans-serif' },
    freeBadge: { display: 'inline-block', background: 'transparent', color: '#4ac87a', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, border: '1px solid #4ac87a', marginBottom: 12, marginLeft: 6, fontFamily: 'sans-serif' },
    title: { fontSize: 28, fontWeight: 700, color: '#f2e6d8', margin: '0 0 6px', lineHeight: 1.2 },
    subtitle: { fontSize: 14, color: 'rgba(242,230,216,0.6)', margin: '0 0 4px', fontStyle: 'italic' as const },
    author: { fontSize: 15, color: 'rgba(242,230,216,0.7)', margin: '0 0 20px', fontFamily: 'sans-serif' },
    divider: { border: 'none', borderTop: '1px solid #3d1525', margin: '20px 0' },
    description: { fontSize: 15, lineHeight: 1.7, color: 'rgba(242,230,216,0.85)', margin: '0 0 24px' },
    infoRow: { display: 'flex' as const, gap: 10, marginBottom: 28, fontFamily: 'sans-serif', flexWrap: 'wrap' as const },
    infoChip: { background: '#2a0a18', border: '1px solid #3d1525', borderRadius: 20, padding: '6px 14px', fontSize: 12, color: '#e8a838', fontWeight: 600 },
    ctaSection: { background: '#2a0a18', borderRadius: 16, padding: 20, border: '1px solid #3d1525', marginBottom: 16 },
    ctaTitle: { fontSize: 15, fontWeight: 700, color: '#f2e6d8', margin: '0 0 6px', fontFamily: 'sans-serif' },
    ctaSubtitle: { fontSize: 13, color: 'rgba(242,230,216,0.55)', margin: '0 0 16px', fontFamily: 'sans-serif' },
    primaryBtn: { display: 'block', width: '100%', background: '#e8a838', color: '#1a0a0f', fontSize: 15, fontWeight: 700, padding: '14px 20px', borderRadius: 12, textDecoration: 'none', textAlign: 'center' as const, marginBottom: 10, fontFamily: 'sans-serif', boxSizing: 'border-box' as const },
    secondaryBtn: { display: 'block', width: '100%', background: 'transparent', color: '#e8a838', fontSize: 14, fontWeight: 600, padding: '12px 20px', borderRadius: 12, textDecoration: 'none', textAlign: 'center' as const, border: '1.5px solid rgba(232,168,56,0.4)', fontFamily: 'sans-serif', boxSizing: 'border-box' as const },
    loader: { display: 'flex' as const, alignItems: 'center' as const, justifyContent: 'center' as const, minHeight: '60vh', flexDirection: 'column' as const, gap: 16, color: 'rgba(242,230,216,0.5)', fontFamily: 'sans-serif' },
    spinner: { width: 36, height: 36, border: '3px solid rgba(232,168,56,0.2)', borderTop: '3px solid #e8a838', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
    footer: { marginTop: 32, textAlign: 'center' as const, fontFamily: 'sans-serif' },
    footerText: { fontSize: 12, color: 'rgba(242,230,216,0.3)' },
    footerLink: { color: '#e8a838', textDecoration: 'none', fontSize: 12 },
  };

  return (
    <div style={s.page}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } * { box-sizing: border-box; }`}</style>

      <div style={s.header}>
        <img src={`${BASE}/logo.png`} alt="Lerato Stories" style={s.logo} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
        <p style={s.brand}>Lerato Stories</p>
      </div>

      <div style={s.container}>
        {loading && (
          <div style={s.loader}>
            <div style={s.spinner} />
            <span>Loading story...</span>
          </div>
        )}

        {!loading && error && (
          <div style={s.loader}>
            <span style={{ fontSize: 48 }}>📚</span>
            <p>Story not found.</p>
            <a href={`${BASE}/`} style={s.primaryBtn}>Browse Lerato Stories</a>
          </div>
        )}

        {!loading && book && (
          <>
            {book.cover_image_url ? (
              <img src={book.cover_image_url} alt={book.title} style={s.cover} />
            ) : (
              <div style={s.coverPlaceholder}>📖</div>
            )}

            <div>
              <span style={s.badge}>African Romance</span>
              {isFree && <span style={s.freeBadge}>Free to read</span>}
            </div>

            <h1 style={s.title}>{book.title}</h1>
            {book.subtitle && <p style={s.subtitle}>{book.subtitle}</p>}
            <p style={s.author}>by {book.author_name}</p>

            <hr style={s.divider} />

            {book.description && <p style={s.description}>{book.description}</p>}

            <div style={s.infoRow}>
              {book.free_chapter_count > 0 && (
                <span style={s.infoChip}>📖 {book.free_chapter_count} free chapters</span>
              )}
              {!isFree && <span style={s.infoChip}>💳 {priceDisplay}</span>}
              {book.rating && <span style={s.infoChip}>⭐ {book.rating.toFixed(1)}</span>}
            </div>

            <div style={s.ctaSection}>
              <p style={s.ctaTitle}>Read this story on Lerato Stories</p>
              <p style={s.ctaSubtitle}>
                {isFree
                  ? 'This book is free — download the app and start reading instantly.'
                  : `Start with ${book.free_chapter_count} free chapters. No credit card needed.`}
              </p>
              <a href={PLAY_STORE} style={s.primaryBtn} target="_blank" rel="noopener noreferrer">
                📱 Download on Google Play
              </a>
              <a href={`${BASE}/`} style={s.secondaryBtn}>
                Browse more stories
              </a>
            </div>

            <div style={s.footer}>
              <p style={s.footerText}>
                Already have the app?{' '}
                <a href={`leratostories://book?bookId=${book.id}`} style={s.footerLink}>
                  Open in app
                </a>
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function BookShareClient() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', background: '#1a0a0f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'rgba(242,230,216,0.5)', fontFamily: 'sans-serif' }}>Loading...</div>
      </div>
    }>
      <BookSharePage />
    </Suspense>
  );
}
