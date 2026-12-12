"use client";
import { useState } from "react";
import type { Book } from "../lib/supabase";
import CoverCard from "./CoverCard";
import BookModal from "./BookModal";

interface Props { books: Book[]; }

export default function NewRow({ books }: Props) {
  const [selected, setSelected] = useState<Book | null>(null);
  if (books.length === 0) return null;

  return (
    <section id="new" style={{ paddingBottom: 48 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <h2 style={{ fontFamily: "'Inter',sans-serif", fontWeight: 600, fontSize: 15, color: "#F5EAE0", margin: 0 }}>New</h2>
        <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: "rgba(245,234,224,0.25)" }}>Latest additions</span>
      </div>
      {/* Fixed column grid matching BooksGrid — no Tailwind */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))",
        gap: 12,
      }}>
        {books.slice(0, 7).map(book => (
          <CoverCard key={book.id} book={book} onClick={() => setSelected(book)} />
        ))}
      </div>
      {selected && <BookModal book={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
