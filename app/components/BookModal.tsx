"use client";
import { useEffect } from "react";
import type { Book } from "../lib/supabase";
import { getCoverUrl } from "../lib/data";

interface Props { book: Book; onClose: () => void; }

export default function BookModal({ book, onClose }: Props) {
  const coverUrl = getCoverUrl(book.cover_image_url);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 100,
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 20,
        background: "rgba(0,0,0,0.9)",
        backdropFilter: "blur(8px)",
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
          maxWidth: 340,
          width: "100%",
        }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          style={{
            position: "absolute", top: -16, right: -16, zIndex: 10,
            width: 36, height: 36, borderRadius: "50%",
            background: "rgba(212,160,67,0.15)",
            border: "1px solid rgba(212,160,67,0.3)",
            color: "#F5EAE0", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16, fontWeight: 300,
          }}
        >✕</button>

        {/* Large cover — the star of the show */}
        <div style={{
          width: "100%",
          aspectRatio: "2/3",
          borderRadius: 16,
          overflow: "hidden",
          boxShadow: "0 32px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(212,160,67,0.2)",
          // Prevent right-click save / text selection
          WebkitUserSelect: "none",
          userSelect: "none",
          pointerEvents: "none",
        }}>
          {coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverUrl}
              alt={book.title}
              draggable={false}
              style={{
                width: "100%", height: "100%", objectFit: "cover",
                WebkitUserDrag: "none",
              } as React.CSSProperties}
            />
          ) : (
            <div style={{ width: "100%", height: "100%", background: "linear-gradient(155deg,#6B2737,#D4A04366)" }} />
          )}
        </div>

        {/* Title + short description only */}
        <div style={{ textAlign: "center", width: "100%", userSelect: "none" }}>
          <h2 style={{
            fontFamily: "'Playfair Display',Georgia,serif",
            fontSize: 22, fontWeight: 700, color: "#F5EAE0",
            margin: "0 0 4px", lineHeight: 1.2,
          }}>{book.title}</h2>

          {book.subtitle && (
            <p style={{
              fontFamily: "'Playfair Display',Georgia,serif",
              fontStyle: "italic", color: "rgba(245,234,224,0.45)",
              fontSize: 14, margin: "0 0 6px",
            }}>{book.subtitle}</p>
          )}

          <p style={{
            fontFamily: "'Inter',sans-serif",
            color: "rgba(245,234,224,0.4)", fontSize: 13, margin: "0 0 12px",
          }}>by {book.author_name}</p>

          {/* Short description — blurb only, no book text */}
          {book.description && (
            <p style={{
              fontFamily: "'Georgia',serif", fontSize: 14, lineHeight: 1.7,
              color: "rgba(245,234,224,0.65)", margin: "0 0 20px",
              // Max 3 lines
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              userSelect: "none",
            }}>{book.description}</p>
          )}

          {/* Price if applicable */}
          {book.price_zar != null && (
            <p style={{
              fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 700,
              color: "#D4A043", margin: "0 0 16px",
            }}>
              {book.price_zar === 0 ? "Free" : `R${book.price_zar}`}
            </p>
          )}

          {/* CTAs */}
          <div style={{ display: "flex", gap: 10 }}>
            <button
              onClick={() => {
                onClose();
                setTimeout(() => {
                  const el = document.getElementById("app");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }, 100);
              }}
              style={{
                flex: 1, fontFamily: "'Inter',sans-serif", fontSize: 14, fontWeight: 600,
                color: "#100408", background: "#D4A043",
                padding: "12px 0", borderRadius: 999,
                textAlign: "center", display: "block",
                border: "none", cursor: "pointer",
              }}
            >
              Read in App
            </button>
            <a
              href="https://www.facebook.com/WhereLoveComesAlive"
              target="_blank" rel="noopener noreferrer"
              style={{
                flex: 1, fontFamily: "'Inter',sans-serif", fontSize: 14, fontWeight: 600,
                color: "#fff", background: "#1877F2",
                padding: "12px 0", borderRadius: 999, textDecoration: "none",
                textAlign: "center", display: "block",
              }}
            >
              Preview
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
