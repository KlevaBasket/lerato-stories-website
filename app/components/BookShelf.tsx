"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Book } from "../lib/supabase";
import { getCoverUrl } from "../lib/data";
import BookModal from "./BookModal";
import GenrePills from "./GenrePills";
import { distinctGenres } from "../lib/data";

export default function BookShelf({ books, genreOrder = [] }: { books: Book[]; genreOrder?: string[] }) {
  const [selected, setSelected] = useState<Book | null>(null);
  const [genre, setGenre] = useState("All Stories");
  if (books.length === 0) return null;

  // Only show pills for genres that at least one book actually uses
  const used = distinctGenres(books, genreOrder);
  const shown = genre === "All Stories" ? books : books.filter(b => (b.genre ?? "").toLowerCase() === genre.toLowerCase());

  return (
    <section id="new" style={{ padding: "28px 0 24px" }}>
      {used.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <GenrePills genres={used} active={genre} onChange={setGenre} />
        </div>
      )}
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 20, gap: 12 }}>
        <h2 style={{ fontFamily: "'Playfair Display',Georgia,serif", fontWeight: 700, fontSize: "clamp(24px,4vw,32px)", color: "#F5E3C8", margin: 0 }}>New on the Bookshelf</h2>
        <Link href="/books" className="link-muted" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontFamily: "'Inter',sans-serif", fontSize: 14, color: "#D4A043", textDecoration: "none", whiteSpace: "nowrap" }}>
          View All Books <ArrowRight size={16} />
        </Link>
      </div>

      <div className="shelf-grid">
        {shown.slice(0, 6).map(b => {
          const url = getCoverUrl(b.cover_image_url);
          return (
            <button key={b.id} onClick={() => setSelected(b)} className="cover-card" style={{ width: "100%", textAlign: "left", background: "none", border: "none", padding: 0, cursor: "pointer" }}>
              <div style={{ width: "100%", aspectRatio: "2 / 3", borderRadius: 10, overflow: "hidden", background: "linear-gradient(155deg,#6B2737,#2D0F1E)", border: "1px solid rgba(212,160,67,0.18)" }}>
                {url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={url} alt={b.title} draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                )}
              </div>
              <p style={{ fontFamily: "'Inter',sans-serif", fontWeight: 700, fontSize: 14, color: "#fff", margin: "10px 0 2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{b.title}</p>
              <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: "rgba(245,234,224,0.5)", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{b.author_name}</p>
            </button>
          );
        })}
      </div>

      {shown.length === 0 && (
        <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 14, color: "rgba(245,234,224,0.45)", padding: "24px 0" }}>No books in this category yet.</p>
      )}

      {selected && <BookModal book={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
