"use client";
import { useEffect } from "react";
import { Smartphone, X } from "lucide-react";
import type { Book } from "../lib/supabase";
import { getCoverUrl } from "../lib/data";
import { GOOGLE_PLAY_URL } from "../lib/assets";

interface Props { book: Book; onClose: () => void; }

function priceLabel(price: number | null): string | null {
  if (price == null) return null;
  const n = Number(price);
  if (!isFinite(n)) return null;
  if (n === 0) return "Free";
  return `R${n % 1 === 0 ? n : n.toFixed(2)}`;
}

export default function BookModal({ book, onClose }: Props) {
  const coverUrl = getCoverUrl(book.cover_image_url);
  const price = priceLabel(book.price_zar);
  const label = (book.genre ?? "").trim() || "Lerato Stories";

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const goToApp = () => {
    onClose();
    setTimeout(() => document.getElementById("app")?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(8,2,4,0.92)", backdropFilter: "blur(8px)", overflowY: "auto", WebkitOverflowScrolling: "touch" }}>
      <div style={{ minHeight: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: "56px 20px 32px" }}>
        <div onClick={e => e.stopPropagation()} className="bm-panel" style={{ position: "relative", width: "100%", maxWidth: 940, background: "linear-gradient(135deg,#1E0812,#2a0c19)", border: "1px solid rgba(212,160,67,0.2)", borderRadius: 14, boxShadow: "0 40px 100px rgba(0,0,0,0.7)" }}>

          <button onClick={onClose} aria-label="Close" style={{ position: "absolute", top: 12, right: 12, zIndex: 5, width: 36, height: 36, borderRadius: "50%", background: "rgba(212,160,67,0.12)", border: "1px solid rgba(212,160,67,0.3)", color: "#F5EAE0", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X size={18} />
          </button>

          <div className="bm-grid">
            {/* Framed cover */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div style={{ width: "100%", maxWidth: 300, padding: 10, border: "1px solid rgba(212,160,67,0.35)", WebkitUserSelect: "none", userSelect: "none" }}>
                <div style={{ padding: 8, border: "1px solid rgba(212,160,67,0.18)", background: "#100408" }}>
                  <div style={{ aspectRatio: "2 / 3", overflow: "hidden", pointerEvents: "none", boxShadow: "0 24px 50px rgba(0,0,0,0.6)" }}>
                    {coverUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={coverUrl} alt={book.title} draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    ) : (
                      <div style={{ width: "100%", height: "100%", background: "linear-gradient(155deg,#6B2737,#D4A04366)" }} />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Details */}
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", userSelect: "none", WebkitUserSelect: "none" }}>
              <span style={{ alignSelf: "flex-start", fontFamily: "'Inter',sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: "0.22em", textTransform: "uppercase", color: "#D4A043", border: "1px solid rgba(212,160,67,0.45)", padding: "6px 12px", marginBottom: 20 }}>
                {label} · In the app
              </span>

              <h2 style={{ fontFamily: "'Playfair Display',Georgia,serif", fontWeight: 700, fontSize: "clamp(30px,5vw,44px)", lineHeight: 1.1, color: "#fff", margin: "0 0 8px" }}>{book.title}</h2>
              {book.subtitle && (
                <p style={{ fontFamily: "'Playfair Display',Georgia,serif", fontStyle: "italic", fontWeight: 700, fontSize: "clamp(20px,3.4vw,32px)", lineHeight: 1.15, color: "#D4A043", margin: "0 0 14px" }}>{book.subtitle}</p>
              )}
              <p style={{ fontFamily: "'Georgia',serif", fontStyle: "italic", fontSize: 17, color: "rgba(245,234,224,0.6)", margin: "0 0 18px" }}>by {book.author_name}</p>

              {book.description && (
                <p style={{ fontFamily: "'Georgia',serif", fontSize: 16, lineHeight: 1.8, color: "rgba(245,234,224,0.75)", margin: "0 0 26px", display: "-webkit-box", WebkitLineClamp: 5, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{book.description}</p>
              )}

              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <a href={GOOGLE_PLAY_URL} target="_blank" rel="noopener noreferrer" className="btn-gold" style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#100408", background: "#D4A043", padding: "16px 26px", borderRadius: 4, textDecoration: "none", textAlign: "center" }}>
                  {price ? `Buy in the app · ${price}` : "Get it in the app"}
                </a>
                <button onClick={goToApp} className="btn-outline" style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#F5EAE0", background: "transparent", padding: "16px 26px", borderRadius: 4, border: "1px solid rgba(212,160,67,0.45)", cursor: "pointer" }}>
                  Get the app ↓
                </button>
              </div>

              <p style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: "'Inter',sans-serif", fontSize: 13, color: "rgba(245,234,224,0.5)", margin: "16px 0 0" }}>
                <Smartphone size={16} /> Books can only be purchased and read in the Lerato Stories app.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
