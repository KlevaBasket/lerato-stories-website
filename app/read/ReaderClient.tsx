"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { supabase } from "../lib/supabase";
import { getCoverUrl } from "../lib/data";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
const PLAY = "https://play.google.com/store/apps/details?id=com.mycompany.leratobooks&pcampaignid=web_share";

const gold = "#D4A043";
const cream = "#F5EAE0";
const muted = "rgba(245,234,224,0.6)";
const border = "1px solid rgba(212,160,67,0.18)";
const sans = "'Inter',sans-serif";
const serif = "'Playfair Display',Georgia,serif";

interface Chapter { title: string; body: string }
interface BookData {
  id: string; title: string; subtitle: string | null; author: string | null; cover: string | null;
  genre: string | null; freeCount: number; totalChapters: number; hasMore: boolean; chapters: Chapter[];
  appPrice: number | null; webPrice: number | null; discountPercent: number;
}

const THEMES = {
  dark: { bg: "#1a0a12", text: "#E9DDD0", rule: "rgba(212,160,67,0.2)", label: "Dark" },
  sepia: { bg: "#F4ECD8", text: "#3b2f20", rule: "rgba(59,47,32,0.2)", label: "Sepia" },
  light: { bg: "#FFFFFF", text: "#222222", rule: "rgba(0,0,0,0.15)", label: "Light" },
} as const;
type ThemeKey = keyof typeof THEMES;

const money = (n: number) => "R" + (Number.isInteger(n) ? n : n.toFixed(2));

/* ───────── formatting markup -> React (no innerHTML, so nothing in a book can inject code) ─────────
   Same markup the app's reader understands:
   <b> <i> <u> inline, whole-line <center> <right> <h>, and &lt; &gt; &amp; entities. */
const decode = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

function inline(line: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const tag = /<(\/?)(b|i|u)>/g;
  let state = 0, pos = 0, n = 0, m: RegExpExecArray | null;
  const emit = (chunk: string) => {
    if (!chunk) return;
    const style: CSSProperties = {};
    if (state & 1) style.fontWeight = 700;
    if (state & 2) style.fontStyle = "italic";
    if (state & 4) style.textDecoration = "underline";
    const text = decode(chunk);
    out.push(state ? <span key={`${key}-${n++}`} style={style}>{text}</span> : <span key={`${key}-${n++}`}>{text}</span>);
  };
  while ((m = tag.exec(line))) {
    emit(line.slice(pos, m.index));
    const bit = m[2] === "b" ? 1 : m[2] === "i" ? 2 : 4;
    if (m[1] === "/") state &= ~bit; else state |= bit;
    pos = m.index + m[0].length;
  }
  emit(line.slice(pos));
  return out;
}

function renderBody(body: string, fontSize: number): ReactNode[] {
  const wrap = /^\s*<(center|right|h)>(.*)<\/\1>\s*$/;
  const blocks: ReactNode[] = [];
  let para: string[] = [];
  let k = 0;
  const pStyle: CSSProperties = { margin: "0 0 1.1em", fontSize, lineHeight: 1.85 };
  const flush = () => {
    if (!para.length) return;
    const id = `p${k++}`;
    blocks.push(
      <p key={id} style={pStyle}>
        {para.map((ln, i) => (
          <span key={`${id}-${i}`}>
            {i > 0 && <br />}
            {inline(ln, `${id}-${i}`)}
          </span>
        ))}
      </p>
    );
    para = [];
  };
  for (const line of body.replace(/\r\n/g, "\n").split("\n")) {
    if (line.trim() === "") { flush(); continue; }
    const w = wrap.exec(line);
    if (w) {
      flush();
      const id = `w${k++}`;
      const kind = w[1];
      const style: CSSProperties =
        kind === "h"
          ? { ...pStyle, textAlign: "center", fontFamily: serif, fontWeight: 700, fontSize: fontSize * 1.25, margin: "1.4em 0 0.8em" }
          : { ...pStyle, textAlign: kind === "right" ? "right" : "center" };
      blocks.push(<p key={id} style={style}>{inline(w[2], id)}</p>);
    } else para.push(line);
  }
  flush();
  return blocks;
}

export default function ReaderClient() {
  const [bookId, setBookId] = useState<string | null | undefined>(undefined);
  const [book, setBook] = useState<BookData | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [idx, setIdx] = useState(0);
  const [theme, setTheme] = useState<ThemeKey>("dark");
  const [size, setSize] = useState(18);
  const topRef = useRef<HTMLDivElement>(null);

  // book id from /read/?book=<id> (static export: read it from the address bar)
  useEffect(() => {
    setBookId(new URLSearchParams(window.location.search).get("book"));
    try {
      const t = localStorage.getItem("lerato-read-theme") as ThemeKey | null;
      if (t && t in THEMES) setTheme(t);
      const s = Number(localStorage.getItem("lerato-read-size"));
      if (s >= 14 && s <= 28) setSize(s);
    } catch { /* storage can be blocked; defaults are fine */ }
  }, []);

  useEffect(() => {
    if (bookId === undefined) return;
    if (!bookId) { setStatus("missing"); return; }
    let alive = true;
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke("free-chapters", { body: { id: bookId } });
        if (!alive) return;
        if (error || !data || data.error) { setStatus(data?.error ? "missing" : "error"); return; }
        setBook(data as BookData);
        setStatus("ready");
        try {
          const saved = Number(localStorage.getItem(`lerato-read:${bookId}`));
          const max = Math.max(0, (data.chapters?.length ?? 0) - 1);
          if (Number.isFinite(saved) && saved > 0) setIdx(Math.min(saved, max + 1));
        } catch { /* ignore */ }
      } catch {
        if (alive) setStatus("error");
      }
    })();
    return () => { alive = false; };
  }, [bookId]);

  const free = book?.chapters.length ?? 0;
  const atPaywall = !!book && idx >= free; // one step past the last free chapter

  const go = useCallback((n: number) => {
    setIdx(n);
    if (bookId) { try { localStorage.setItem(`lerato-read:${bookId}`, String(n)); } catch { /* ignore */ } }
    setTimeout(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  }, [bookId]);

  const pickTheme = (t: ThemeKey) => { setTheme(t); try { localStorage.setItem("lerato-read-theme", t); } catch { /* ignore */ } };
  const pickSize = (n: number) => { const v = Math.min(28, Math.max(14, n)); setSize(v); try { localStorage.setItem("lerato-read-size", String(v)); } catch { /* ignore */ } };

  const th = THEMES[theme];
  const chapter = book && idx < free ? book.chapters[idx] : null;
  const body = useMemo(() => (chapter ? renderBody(chapter.body, size) : null), [chapter, size]);

  const btn = (primary: boolean): CSSProperties => ({
    display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "12px 22px", borderRadius: 999,
    fontFamily: sans, fontSize: 14, fontWeight: 600, textDecoration: "none", cursor: "pointer",
    background: primary ? gold : "transparent", color: primary ? "#100408" : cream,
    border: primary ? `1px solid ${gold}` : border,
  });
  const small: CSSProperties = {
    background: "transparent", border, color: cream, borderRadius: 8, padding: "6px 12px",
    fontFamily: sans, fontSize: 13, cursor: "pointer",
  };

  if (status === "loading") return <div style={{ textAlign: "center", padding: "90px 0", color: muted, fontFamily: sans }}>Opening the book…</div>;
  if (status === "missing" || status === "error" || !book) {
    return (
      <div style={{ textAlign: "center", padding: "90px 0", fontFamily: sans, color: muted }}>
        <p style={{ margin: "0 0 18px" }}>{status === "error" ? "We couldn't load this book. Please try again." : "This book isn't available to read here."}</p>
        <a href={`${BASE}/books/`} style={btn(true)}>Browse all books</a>
      </div>
    );
  }

  const cover = getCoverUrl(book.cover);
  const canBuy = book.webPrice !== null;
  const discounted = canBuy && book.discountPercent > 0 && book.appPrice !== null && book.webPrice! < book.appPrice;

  return (
    <div>
      <style>{`
        .lr-head{display:flex;gap:18px;align-items:center;margin-bottom:18px}
        .lr-nav{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:24px;flex-wrap:wrap}
        @media(max-width:560px){.lr-head{flex-direction:column;text-align:center}}
      `}</style>

      <div ref={topRef} className="lr-head">
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" style={{ width: 72, height: 108, objectFit: "cover", borderRadius: 8, border }} />
        )}
        <div style={{ flex: 1 }}>
          <a href={`${BASE}/books/?book=${encodeURIComponent(book.id)}`} style={{ fontFamily: sans, fontSize: 13, color: muted, textDecoration: "none" }}>← Back to the book</a>
          <h1 style={{ fontFamily: serif, fontSize: "clamp(24px,4vw,36px)", color: cream, margin: "6px 0 2px", lineHeight: 1.15 }}>{book.title}</h1>
          {book.author && <div style={{ fontFamily: sans, fontSize: 14, color: muted }}>by {book.author}</div>}
        </div>
      </div>

      {/* reading controls */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 14 }}>
        {free > 0 && (
          <select
            aria-label="Chapter" value={Math.min(idx, free)} onChange={(e) => go(Number(e.target.value))}
            style={{ ...small, maxWidth: 260, background: "#1E0812" }}
          >
            {book.chapters.map((c, i) => <option key={i} value={i}>{c.title}</option>)}
            {book.hasMore && <option value={free}>🔒 Keep reading…</option>}
          </select>
        )}
        <span style={{ marginLeft: "auto", display: "flex", gap: 6, alignItems: "center" }}>
          <button style={small} aria-label="Smaller text" onClick={() => pickSize(size - 1)}>A−</button>
          <button style={small} aria-label="Larger text" onClick={() => pickSize(size + 1)}>A+</button>
          {(Object.keys(THEMES) as ThemeKey[]).map((t) => (
            <button key={t} aria-pressed={t === theme} onClick={() => pickTheme(t)}
              style={{ ...small, background: THEMES[t].bg, color: THEMES[t].text, outline: t === theme ? `2px solid ${gold}` : "none" }}>
              {THEMES[t].label}
            </button>
          ))}
        </span>
      </div>

      {chapter && (
        <article style={{ background: th.bg, color: th.text, borderRadius: 16, padding: "clamp(22px,5vw,56px)", border: `1px solid ${th.rule}` }}>
          <div style={{ maxWidth: 680, margin: "0 auto", fontFamily: "Georgia,'Times New Roman',serif" }}>
            <h2 style={{ fontFamily: serif, fontSize: size * 1.6, textAlign: "center", margin: "0 0 1.2em", lineHeight: 1.2 }}>{chapter.title}</h2>
            {body}
          </div>
        </article>
      )}

      {/* buy card after the last free chapter */}
      {(atPaywall || (free === 0)) && (
        <section style={{ background: "#1E0812", border, borderRadius: 16, padding: "clamp(22px,5vw,40px)", textAlign: "center" }}>
          {book.hasMore || free === 0 ? (
            <>
              <h2 style={{ fontFamily: serif, color: cream, fontSize: 28, margin: "0 0 8px" }}>
                {free === 0 ? "Start reading in the app" : "That's the end of the free chapters"}
              </h2>
              <p style={{ fontFamily: sans, color: muted, fontSize: 15, lineHeight: 1.7, maxWidth: 520, margin: "0 auto 22px" }}>
                {canBuy
                  ? "Buy the book here, then pick it up in the Lerato Stories app. Sign in there with the same email you use at checkout and it will be in your library."
                  : "Continue reading in the Lerato Stories app."}
              </p>
              <div style={{ display: "grid", gap: 10, maxWidth: 380, margin: "0 auto" }}>
                {canBuy && (
                  <a href={`${BASE}/buy/?book=${encodeURIComponent(book.id)}&from=read`} style={{ ...btn(true), justifyContent: "space-between", padding: "14px 20px" }}>
                    <span>
                      Buy by card or Capitec Pay
                      {discounted && <span style={{ marginLeft: 8, background: "#7a1f3a", color: cream, fontSize: 11, padding: "2px 8px", borderRadius: 999 }}>{book.discountPercent}% OFF</span>}
                    </span>
                    <span>
                      {discounted && <s style={{ opacity: 0.55, fontWeight: 400, marginRight: 8 }}>{money(book.appPrice!)}</s>}
                      {money(book.webPrice!)}
                    </span>
                  </a>
                )}
                <a href={PLAY} target="_blank" rel="noopener noreferrer" style={btn(false)}>Get the app</a>
                <a href={`leratostories://book?bookId=${encodeURIComponent(book.id)}`} style={{ ...btn(false), border: "none", fontWeight: 400, color: muted, padding: "4px 0" }}>
                  Already have the app? Open this book there
                </a>
              </div>
            </>
          ) : (
            <>
              <h2 style={{ fontFamily: serif, color: cream, fontSize: 28, margin: "0 0 8px" }}>The End</h2>
              <p style={{ fontFamily: sans, color: muted, fontSize: 15, margin: "0 0 20px" }}>This one is free to read in full. Find more stories in the app.</p>
              <a href={PLAY} target="_blank" rel="noopener noreferrer" style={btn(true)}>Get the app</a>
            </>
          )}
        </section>
      )}

      {/* previous / next */}
      {free > 0 && (
        <div className="lr-nav">
          <button style={{ ...btn(false), opacity: idx === 0 ? 0.4 : 1 }} disabled={idx === 0} onClick={() => go(idx - 1)}>← Previous</button>
          <span style={{ fontFamily: sans, fontSize: 13, color: muted }}>
            {atPaywall ? "Free chapters finished" : `Free chapter ${idx + 1} of ${free}`}
          </span>
          {!atPaywall ? (
            <button style={btn(true)} onClick={() => go(idx + 1)}>
              {idx + 1 < free ? "Next chapter →" : book.hasMore ? "Continue →" : "Finish →"}
            </button>
          ) : <span style={{ width: 120 }} />}
        </div>
      )}
    </div>
  );
}
