"use client";
import { useState } from "react";
import type { Book } from "../lib/supabase";
import CoverCard from "./CoverCard";
import BookModal from "./BookModal";

interface Props {
  initialBooks: Book[];
  stories: string[];
  title?: string;
  sectionId?: string;
}

export default function BooksGrid({ initialBooks, title = "All Books", sectionId = "books" }: Props) {
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  return (
    <section id={sectionId} style={{ paddingBottom: 48 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <h2 style={{ fontFamily: "'Inter',sans-serif", fontWeight: 600, fontSize: 15, color: "#F5EAE0", margin: 0 }}>{title}</h2>
        <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: "rgba(245,234,224,0.25)" }}>{initialBooks.length} books</span>
      </div>

      {initialBooks.length === 0 ? (
        <div style={{ padding: "80px 0", textAlign: "center", fontFamily: "'Inter',sans-serif", fontSize: 14, color: "rgba(245,234,224,0.25)" }}>
          No published books yet.
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: 12 }}>
          {initialBooks.map(book => (
            <CoverCard key={book.id} book={book} onClick={() => setSelectedBook(book)} />
          ))}
        </div>
      )}

      {selectedBook && <BookModal book={selectedBook} onClose={() => setSelectedBook(null)} />}
    </section>
  );
}
