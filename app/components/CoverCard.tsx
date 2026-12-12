"use client";
import Image from "next/image";
import { useState } from "react";
import type { Book } from "../lib/supabase";
import { getCoverUrl } from "../lib/data";

const COVER_GRADIENTS = [
  ["#6B2737","#D4A043"],["#3D1020","#C4956A"],["#4A1A26","#E8B84B"],
  ["#2D0F1E","#A87830"],["#5C2230","#D4A043"],["#1E0812","#C4956A"],
];
function hashCode(str: string) {
  let h = 0; for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

// ── Text formatter ────────────────────────────────────────────────────────────
// Splits raw book text into structured segments:
// { type: "chapter", label: "Chapter 1: The Beginning" } | { type: "paragraph", text: "..." }

interface Segment {
  type: "chapter" | "paragraph";
  text: string;
}

function formatPreview(raw: string, maxChars: number): Segment[] {
  // Normalise line endings
  const cleaned = raw.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();

  // Split on double newlines or single newlines
  const blocks = cleaned.split(/\n{2,}|\n/).map(b => b.trim()).filter(Boolean);

  const segments: Segment[] = [];
  let charCount = 0;

  for (const block of blocks) {
    if (charCount >= maxChars) break;

    // Detect chapter headings: #Chapter N, # Chapter N, ##Chapter, Chapter 1:, CHAPTER ONE, etc.
    const chapterMatch = block.match(
      /^#+\s*chapter\s+(\w+)(.*)$/i
      ) || block.match(
      /^chapter\s+(\w+)(.*)$/i
    );

    if (chapterMatch) {
      const num = chapterMatch[1];
      const rest = (chapterMatch[2] ?? "").replace(/^[:\s-]+/, "").trim();
      const label = rest ? `Chapter ${num}: ${rest}` : `Chapter ${num}`;
      segments.push({ type: "chapter", text: label });
      charCount += label.length;
    } else {
      // Regular paragraph — slice to remaining budget
      const remaining = maxChars - charCount;
      const text = block.length > remaining ? block.slice(0, remaining) + "…" : block;
      segments.push({ type: "paragraph", text });
      charCount += text.length;
    }
  }

  return segments;
}

// ── Preview Modal ─────────────────────────────────────────────────────────────

function PreviewModal({ book, onClose }: { book: Book; onClose: () => void }) {
  const coverUrl = getCoverUrl(book.cover_image_url);
  const rawText = (book.description ?? book.book_text ?? "").trim();
  const segments = formatPreview(rawText, 500);
  const isTruncated = rawText.length > 500;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 200,
        background: "rgba(0,0,0,0.85)", backdropFilter: "blur(6px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "#1A0810", border: "1px solid rgba(212,160,67,0.2)",
          borderRadius: 20, width: "100%", maxWidth: 540,
          maxHeight: "88vh", overflowY: "auto",
          boxShadow: "0 30px 80px rgba(0,0,0,0.8)",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", gap: 14, padding: "20px 20px 16px", borderBottom: "1px solid rgba(212,160,67,0.1)", position: "sticky", top: 0, background: "#1A0810", zIndex: 1, borderRadius: "20px 20px 0 0" }}>
          <div style={{ width: 60, height: 90, borderRadius: 8, overflow: "hidden", flexShrink: 0, boxShadow: "0 4px 12px rgba(0,0,0,0.5)" }}>
            {coverUrl
              ? <Image src={coverUrl} alt={book.title} width={60} height={90} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              : <div style={{ width: "100%", height: "100%", background: "linear-gradient(155deg,#6B2737,#D4A04333)" }} />
            }
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontFamily: "'Playfair Display',Georgia,serif", fontWeight: 700, color: "#fff", fontSize: 17, margin: "0 0 4px", lineHeight: 1.2 }}>{book.title}</p>
            {book.subtitle && (
              <p style={{ fontFamily: "'Playfair Display',Georgia,serif", fontStyle: "italic", color: "rgba(245,234,224,0.4)", fontSize: 12, margin: "0 0 4px" }}>{book.subtitle}</p>
            )}
            <p style={{ fontFamily: "'Inter',sans-serif", color: "rgba(245,234,224,0.4)", fontSize: 12, margin: 0 }}>by {book.author_name}</p>
          </div>
          <button
            onClick={onClose}
            style={{ width: 30, height: 30, borderRadius: "50%", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(245,234,224,0.7)", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, alignSelf: "flex-start" }}
          >✕</button>
        </div>

        {/* Formatted preview body */}
        <div style={{ padding: "20px 24px 24px" }}>
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 10, color: "rgba(212,160,67,0.55)", letterSpacing: "0.25em", textTransform: "uppercase", margin: "0 0 16px" }}>
            Preview
          </p>

          {segments.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {segments.map((seg, i) =>
                seg.type === "chapter" ? (
                  <div key={i} style={{
                    borderLeft: "2px solid #D4A043",
                    paddingLeft: 12,
                    margin: "6px 0 2px",
                  }}>
                    <p style={{
                      fontFamily: "'Playfair Display',Georgia,serif",
                      fontSize: 15, fontWeight: 700,
                      color: "#D4A043",
                      margin: 0, letterSpacing: "0.01em",
                    }}>{seg.text}</p>
                  </div>
                ) : (
                  <p key={i} style={{
                    fontFamily: "'Georgia',serif",
                    fontSize: 14, lineHeight: 1.8,
                    color: "rgba(245,234,224,0.78)",
                    margin: 0,
                  }}>{seg.text}</p>
                )
              )}

              {isTruncated && (
                <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: "rgba(245,234,224,0.25)", fontStyle: "italic", margin: "4px 0 0", textAlign: "center" }}>
                  — Continue reading in the app —
                </p>
              )}
            </div>
          ) : (
            <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, color: "rgba(245,234,224,0.3)", fontStyle: "italic" }}>No preview available.</p>
          )}

          {/* CTAs */}
          <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
            <a href="/lerato/#app" onClick={onClose} style={{ flex: 1, fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 600, color: "#100408", background: "#D4A043", padding: "11px 0", borderRadius: 999, textDecoration: "none", textAlign: "center" }}>
              Read in App
            </a>
            <a href="https://www.facebook.com/WhereLoveComesAlive" target="_blank" rel="noopener noreferrer" style={{ flex: 1, fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 600, color: "#fff", background: "#1877F2", padding: "11px 0", borderRadius: 999, textDecoration: "none", textAlign: "center" }}>
              Facebook Preview
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Cover Card ────────────────────────────────────────────────────────────────

interface Props {
  book: Book;
  showMeta?: boolean;
  onClick?: () => void;
}

export default function CoverCard({ book, showMeta = true, onClick }: Props) {
  const [imgError, setImgError] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const coverUrl = getCoverUrl(book.cover_image_url);
  const [c1, c2] = COVER_GRADIENTS[hashCode(book.id) % COVER_GRADIENTS.length];

  return (
    <>
      <div style={{ width: "70%", margin: "0 auto" }}>
        {/* Cover */}
        <div
          className="cover-card"
          style={{ position: "relative", borderRadius: 8, overflow: "hidden", aspectRatio: "2/3", background: "#2D0F1E", cursor: "pointer" }}
          onClick={onClick}
        >
          {coverUrl && !imgError ? (
            <Image src={coverUrl} alt={book.title} fill style={{ objectFit: "cover" }}
                   onError={() => setImgError(true)}
                   sizes="(max-width:640px) 35vw,(max-width:1024px) 23vw,17vw" />
          ) : (
            <div style={{ width: "100%", height: "100%", background: `linear-gradient(155deg,${c1} 0%,${c2}33 55%,${c1}ee 100%)`, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 8, position: "relative" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 8, background: "linear-gradient(to right,rgba(0,0,0,0.6),transparent)" }} />
              <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 7, color: "rgba(245,234,224,0.4)", textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 2px" }}>{book.author_name}</p>
              <p style={{ fontFamily: "'Playfair Display',Georgia,serif", fontSize: 9, color: "#F5EAE0", fontWeight: 600, margin: 0, lineHeight: 1.3 }}>{book.title}</p>
            </div>
          )}
        </div>

        {/* Meta */}
        {showMeta && (
          <div style={{ marginTop: 6, paddingLeft: 2 }}>
            <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, fontWeight: 700, color: "#ffffff", margin: "0 0 2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{book.title}</p>
            <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 10, color: "rgba(245,234,224,0.35)", margin: "0 0 6px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{book.author_name}</p>
            <button
              onClick={() => setShowPreview(true)}
              style={{
                width: "100%", fontFamily: "'Inter',sans-serif", fontSize: 10, fontWeight: 600,
                color: "#D4A043", background: "rgba(212,160,67,0.08)",
                border: "1px solid rgba(212,160,67,0.25)", borderRadius: 6,
                padding: "4px 0", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 4,
              }}
            >
              <span style={{ fontSize: 8 }}>▶</span> Preview
            </button>
          </div>
        )}
      </div>

      {showPreview && <PreviewModal book={book} onClose={() => setShowPreview(false)} />}
    </>
  );
}
