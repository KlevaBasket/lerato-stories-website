"use client";
import { useState } from "react";
import type { Book } from "../lib/supabase";
import CoverCard from "./CoverCard";
import BookModal from "./BookModal";
import GenrePills from "./GenrePills";
import { distinctGenres } from "../lib/data";

interface Props {
  initialBooks: Book[];
  stories: string[];
  title?: string;
  sectionId?: string;
  genreOrder?: string[];
}

export default function BooksGrid({ initialBooks, title = "All Books", sectionId = "books", genreOrder = [] }: Props) {
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [genre, setGenre] = useState("All Stories");
  const used = distinctGenres(initialBooks, genreOrder);
  const books = genre === "All Stories" ? initialBooks : initialBooks.filter(b => (b.genre ?? "").toLowerCase() === genre.toLowerCase());

  return (
    <section id={sectionId} style={{ paddingBottom: 48 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <h2 style={{ fontFamily: "'Playfair Display',Georgia,serif", fontWeight: 700, fontSize: "clamp(24px,4vw,32px)", color: "#F5E3C8", margin: 0 }}>{title}</h2>
        <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: "rgba(245,234,224,0.45)" }}>{books.length} books</span>
      </div>

      {used.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <GenrePills genres={used} active={genre} onChange={setGenre} />
        </div>
      )}

      {books.length === 0 ? (
        <div style={{ padding: "80px 0", textAlign: "center", fontFamily: "'Inter',sans-serif", fontSize: 14, color: "rgba(245,234,224,0.25)" }}>
          No published books yet.
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: 12 }}>
          {books.map(book => (
            <CoverCard key={book.id} book={book} onClick={() => setSelectedBook(book)} />
          ))}
        </div>
      )}

      {selectedBook && <BookModal book={selectedBook} onClose={() => setSelectedBook(null)} />}
    </section>
  );
}
