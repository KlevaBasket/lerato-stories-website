"use client";
import { useState, useEffect } from "react";
import type { Book } from "../lib/supabase";
import { getCoverUrl } from "../lib/data";
import Logo from "./Logo";

interface Props { books: Book[]; }

export default function Hero({ books }: Props) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (books.length <= 1) return;
    const t = setInterval(() => setActive(i => (i + 1) % books.length), 5000);
    return () => clearInterval(t);
  }, [books.length]);

  if (books.length === 0) return (
    <section style={{ minHeight: "55vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16, padding: "100px 20px 40px", textAlign: "center" }}>
      <Logo size={100} />
      <p style={{ fontFamily: "'Playfair Display',Georgia,serif", fontSize: "clamp(24px,6vw,32px)", color: "#F5EAE0", margin: 0 }}>Lerato Stories</p>
      <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, color: "rgba(212,160,67,0.7)", letterSpacing: "0.3em", textTransform: "uppercase", margin: 0 }}>Stories of the Heart</p>
    </section>
  );

  const book = books[active];
  const coverUrl = getCoverUrl(book.cover_image_url);

  return (
    <section id="home" style={{
      position: "relative", width: "100%", overflow: "hidden",
      minHeight: 520,
    }}>
      {/* Blurred bg */}
      <div style={{ position: "absolute", inset: 0 }}>
        {coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={coverUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(10px)", transform: "scale(1.12)", opacity: 0.22 }} />
        )}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, #100408 38%, rgba(16,4,8,0.55) 65%, rgba(16,4,8,0.2) 100%)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, #100408 8%, transparent 45%)" }} />
      </div>

      {/* Content */}
      <div style={{
        position: "relative", maxWidth: 1280, margin: "0 auto",
        padding: "84px 20px 40px",
        display: "flex", alignItems: "center", minHeight: "inherit",
      }}>
        <div style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 40,
          width: "100%",
          flexWrap: "wrap",
        }}>

          {/* Left: text */}
          <div style={{ maxWidth: 560, flex: "1 1 300px" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 999, background: "rgba(212,160,67,0.08)", border: "1px solid rgba(212,160,67,0.3)", marginBottom: 14 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#D4A043", display: "inline-block" }} />
              <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 10, color: "#D4A043", letterSpacing: "0.22em", textTransform: "uppercase" }}>Featured</span>
            </div>

            <h1 style={{ fontFamily: "'Playfair Display',Georgia,serif", fontSize: "clamp(28px,5vw,58px)", fontWeight: 700, color: "#fff", margin: "0 0 8px", lineHeight: 1.1 }}>
              {book.title}
            </h1>

            {book.subtitle && (
              <p style={{ fontFamily: "'Playfair Display',Georgia,serif", fontStyle: "italic", color: "rgba(245,234,224,0.45)", fontSize: "clamp(14px,2vw,17px)", margin: "0 0 10px" }}>{book.subtitle}</p>
            )}

            <p style={{ fontFamily: "'Inter',sans-serif", color: "rgba(245,234,224,0.45)", fontSize: 13, margin: "0 0 14px" }}>
              by <span style={{ color: "rgba(245,234,224,0.85)" }}>{book.author_name}</span>
            </p>

            {book.description && (
              <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 14, lineHeight: 1.7, color: "rgba(245,234,224,0.55)", margin: "0 0 24px", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                {book.description}
              </p>
            )}

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <a href="/lerato/#app" style={{ fontFamily: "'Inter',sans-serif", fontSize: 14, fontWeight: 600, color: "#100408", background: "#D4A043", padding: "11px 24px", borderRadius: 999, textDecoration: "none" }}>
                Read Now
              </a>
              <a href="/lerato/#books" style={{ fontFamily: "'Inter',sans-serif", fontSize: 14, color: "rgba(245,234,224,0.65)", padding: "11px 24px", borderRadius: 999, textDecoration: "none", border: "1px solid rgba(255,255,255,0.15)" }}>
                Browse All Books
              </a>
            </div>
          </div>

          {/* Right: cover stack — hidden on small screens via flex wrap */}
          <div style={{
            display: "flex", alignItems: "center", gap: 10, flexShrink: 0,
            // On mobile this wraps below and we hide it with zero height trick
            maxWidth: "100%",
          }} className="hero-covers">
            {books.map((b, i) => {
              const url = getCoverUrl(b.cover_image_url);
              const isActive = i === active;
              return (
                <button key={b.id} onClick={() => setActive(i)} style={{
                  width: isActive ? 150 : 68, height: isActive ? 225 : 102,
                  borderRadius: 12, overflow: "hidden", flexShrink: 0, cursor: "pointer",
                  border: "none", padding: 0,
                  opacity: isActive ? 1 : 0.38,
                  boxShadow: isActive ? "0 20px 50px rgba(0,0,0,0.7), 0 0 0 2px rgba(212,160,67,0.5)" : "none",
                  transform: isActive ? "translateY(-6px)" : "none",
                  transition: "all 0.4s ease",
                }}>
                  {url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={url} alt={b.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <div style={{ width: "100%", height: "100%", background: "linear-gradient(155deg,#6B2737,#D4A04333)" }} />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Dots */}
      {books.length > 1 && (
        <div style={{ position: "absolute", bottom: 14, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 6 }}>
          {books.map((_, i) => (
            <button key={i} onClick={() => setActive(i)} style={{
              height: 6, width: i === active ? 20 : 6, borderRadius: 999,
              background: i === active ? "#D4A043" : "rgba(212,160,67,0.3)",
              border: "none", cursor: "pointer", padding: 0, transition: "all 0.3s",
            }} />
          ))}
        </div>
      )}
    </section>
  );
}
