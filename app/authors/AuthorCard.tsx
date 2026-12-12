"use client";
import type { Book, Author } from "../lib/supabase";
import { getCoverUrl } from "../lib/data";

const AVATAR_COLORS = ["#6B2737","#3D1020","#4A1A26","#5C2230","#2D0F1E","#1E0812"];
function hashCode(str: string) {
  let h = 0; for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export default function AuthorCard({ author, books }: { author: Author; books: Book[] }) {
  const color = AVATAR_COLORS[hashCode(author.id) % AVATAR_COLORS.length];
  const name = author.display_name || `${author.first_name ?? ""} ${author.surname ?? ""}`.trim();
  const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();
  const location = [author.city, author.country].filter(Boolean).join(", ");
  const authorBooks = books.filter(b => b.author_name === name);

  return (
    <div style={{
      background: "#1E0812", border: "1px solid rgba(212,160,67,0.12)",
      borderRadius: 20, overflow: "hidden",
      boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
    }}>
      {/* Top banner */}
      <div style={{ height: 80, background: `linear-gradient(135deg, ${color}, ${color}88)`, position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.15, backgroundImage: `radial-gradient(circle at 2px 2px, #D4A043 1px, transparent 0)`, backgroundSize: "20px 20px" }} />
      </div>

      <div style={{ padding: "0 24px 24px" }}>
        {/* Avatar */}
        <div style={{ marginTop: -36, marginBottom: 12 }}>
          <div style={{
            width: 72, height: 72, borderRadius: "50%",
            background: `linear-gradient(135deg, ${color}, ${color}99)`,
            border: "3px solid #1E0812",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "'Inter',sans-serif", fontWeight: 700, fontSize: 22, color: "#F5EAE0",
            boxShadow: "0 4px 16px rgba(0,0,0,0.5)",
          }}>
            {initials}
          </div>
        </div>

        <p style={{ fontFamily: "'Playfair Display',Georgia,serif", fontSize: 20, fontWeight: 700, color: "#F5EAE0", margin: "0 0 4px" }}>{name}</p>
        {author.publishing_house && (
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: "#D4A043", margin: "0 0 4px" }}>{author.publishing_house}</p>
        )}
        {location && (
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: "rgba(245,234,224,0.4)", margin: "0 0 14px", display: "flex", alignItems: "center", gap: 4 }}>
            <span>📍</span>{location}
          </p>
        )}

        {author.bio ? (
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, lineHeight: 1.7, color: "rgba(245,234,224,0.6)", margin: "0 0 18px" }}>{author.bio}</p>
        ) : (
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, color: "rgba(245,234,224,0.25)", fontStyle: "italic", margin: "0 0 18px" }}>No bio available yet.</p>
        )}

        {authorBooks.length > 0 && (
          <div style={{ marginBottom: 18 }}>
            <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 10, color: "rgba(212,160,67,0.6)", letterSpacing: "0.2em", textTransform: "uppercase", margin: "0 0 10px" }}>
              Published Books ({authorBooks.length})
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {authorBooks.map(book => {
                const coverUrl = getCoverUrl(book.cover_image_url);
                return (
                  <div key={book.id} title={book.title}>
                    <div style={{ width: 52, height: 78, borderRadius: 6, overflow: "hidden", border: "1px solid rgba(212,160,67,0.15)" }}>
                      {coverUrl
                        // eslint-disable-next-line @next/next/no-img-element
                        ? <img src={coverUrl} alt={book.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        : <div style={{ width: "100%", height: "100%", background: `linear-gradient(155deg,${color},${color}44)`, display: "flex", alignItems: "flex-end", padding: 4 }}>
                            <p style={{ fontFamily: "'Playfair Display',Georgia,serif", fontSize: 6, color: "#F5EAE0", margin: 0, lineHeight: 1.3 }}>{book.title}</p>
                          </div>
                      }
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div style={{ borderTop: "1px solid rgba(212,160,67,0.1)", paddingTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 10, color: "rgba(212,160,67,0.6)", letterSpacing: "0.2em", textTransform: "uppercase", margin: 0 }}>Contact</p>
          {author.email && (
            <a href={`mailto:${author.email}`} style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, color: "rgba(245,234,224,0.55)", textDecoration: "none", display: "flex", alignItems: "center", gap: 6 }}>
              <span>✉️</span> {author.email}
            </a>
          )}
          {author.phone && (
            <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, color: "rgba(245,234,224,0.55)", margin: 0, display: "flex", alignItems: "center", gap: 6 }}>
              <span>📞</span> {author.phone}
            </p>
          )}
          {!author.email && !author.phone && (
            <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: "rgba(245,234,224,0.2)", fontStyle: "italic", margin: 0 }}>No contact details available.</p>
          )}
        </div>
      </div>
    </div>
  );
}
