"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { supabase } from "../lib/supabase";
import { getCoverUrl } from "../lib/data";

// Web version of the app's reader (FFBookReader): full screen, paginated pages, tap zones,
// contents page, settings sheet, themes. No website menu or footer.

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
const PLAY = "https://play.google.com/store/apps/details?id=com.mycompany.leratobooks&pcampaignid=web_share";
const GOLD = "#E8A838";
const sans = "'Inter',system-ui,sans-serif";

interface Chapter { title: string; body: string }
interface BookData {
  id: string; title: string; subtitle: string | null; author: string | null; cover: string | null;
  genre: string | null; freeCount: number; totalChapters: number; hasMore: boolean; chapters: Chapter[];
  appPrice: number | null; webPrice: number | null; discountPercent: number;
}

// the same five themes as the app
const THEMES = {
  lerato: { bg: "#3A0D1F", fg: [242, 230, 216, 1] },
  sepia: { bg: "#F5ECD8", fg: [63, 52, 40, 1] },
  dark: { bg: "#121212", fg: [255, 255, 255, 0.7] },
  black: { bg: "#000000", fg: [255, 255, 255, 0.7] },
  light: { bg: "#FFFFFF", fg: [0, 0, 0, 0.87] },
} as const;
type ThemeKey = keyof typeof THEMES;
const rgba = (c: readonly number[], a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${(c[3] as number) * a})`;

const money = (n: number) => "R" + (Number.isInteger(n) ? n : n.toFixed(2));

interface Prefs { fs: number; lh: number; margin: number; theme: ThemeKey; justify: boolean }
const DEFAULTS: Prefs = { fs: 18, lh: 1.4, margin: 20, theme: "lerato", justify: false };
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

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

function renderBody(body: string, fontSize: number, lh: number): ReactNode[] {
  const wrap = /^\s*<(center|right|h)>(.*)<\/\1>\s*$/;
  const blocks: ReactNode[] = [];
  let para: string[] = [];
  let k = 0;
  const pStyle: CSSProperties = { margin: "0 0 0.9em", fontSize, lineHeight: lh };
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
          ? { ...pStyle, textAlign: "center", fontWeight: 800, fontSize: fontSize * 1.25, margin: "1.2em 0 0.7em" }
          : { ...pStyle, textAlign: kind === "right" ? "right" : "center" };
      blocks.push(<p key={id} style={style}>{inline(w[2], id)}</p>);
    } else para.push(line);
  }
  flush();
  return blocks;
}

type VPage =
  | { k: "cover" } | { k: "title" } | { k: "toc" }
  | { k: "ch"; ci: number; pi: number }
  | { k: "pay" } | { k: "end" };
interface Anchor { k: VPage["k"]; ci: number; frac: number }

const Icon = ({ d, size = 22 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={d} /></svg>
);
const I_MENU = "M21 5c-1.11-.35-2.33-.5-3.5-.5-1.95 0-4.05.4-5.5 1.5-1.45-1.1-3.55-1.5-5.5-1.5S2.45 4.9 1 6v14.65c0 .25.25.5.5.5.1 0 .15-.05.25-.05C3.1 20.45 5.05 20 6.5 20c1.95 0 4.05.4 5.5 1.5 1.35-.85 3.8-1.5 5.5-1.5 1.65 0 3.35.3 4.75 1.05.1.05.15.05.25.05.25 0 .5-.25.5-.5V6c-.6-.45-1.25-.75-2-1zm0 13.5c-1.1-.35-2.3-.5-3.5-.5-1.7 0-4.15.65-5.5 1.5V8c1.35-.85 3.8-1.5 5.5-1.5 1.2 0 2.4.15 3.5.5v11.5z";
const I_HOME = "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z";
const I_TUNE = "M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z";
const I_LOCK = "M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6zm9 14H6V10h12v10zm-6-3c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z";

export default function ReaderClient() {
  const [bookId, setBookId] = useState<string | null | undefined>(undefined);
  const [book, setBook] = useState<BookData | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [prefs, setPrefs] = useState<Prefs>(DEFAULTS);
  const [view, setView] = useState({ w: 390, h: 700 });
  const [counts, setCounts] = useState<number[] | null>(null);
  const [cur, setCur] = useState(0);
  const [overlay, setOverlay] = useState(true);
  const [sheet, setSheet] = useState(false);
  const [fontsTick, setFontsTick] = useState(0);
  const anchor = useRef<Anchor>({ k: "cover", ci: 0, frac: 0 });
  const restored = useRef(false);
  const measureRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);

  const th = THEMES[prefs.theme];
  const fg = rgba(th.fg);
  const muted = rgba(th.fg, 0.6);
  const faint = rgba(th.fg, 0.12);

  /* ───────── load: book id, saved settings, viewport ───────── */
  useEffect(() => {
    setBookId(new URLSearchParams(window.location.search).get("book"));
    try {
      const raw = localStorage.getItem("lerato-reader-prefs");
      if (raw) {
        const p = JSON.parse(raw);
        setPrefs({
          fs: clamp(Number(p.fs) || DEFAULTS.fs, 12, 32),
          lh: clamp(Number(p.lh) || DEFAULTS.lh, 1.1, 2),
          margin: clamp(Number(p.margin) || DEFAULTS.margin, 8, 36),
          theme: p.theme in THEMES ? p.theme : DEFAULTS.theme,
          justify: !!p.justify,
        });
      }
    } catch { /* storage may be blocked; defaults are fine */ }
    const size = () => setView({ w: window.innerWidth, h: window.innerHeight });
    size();
    window.addEventListener("resize", size);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const f = (document as any).fonts;
    if (f?.ready) f.ready.then(() => setFontsTick((n) => n + 1)).catch(() => {});
    return () => { window.removeEventListener("resize", size); document.body.style.overflow = prevOverflow; };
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
          const s = JSON.parse(localStorage.getItem(`lerato-read-pos:${bookId}`) || "null");
          if (s && typeof s.k === "string") anchor.current = { k: s.k, ci: Number(s.ci) || 0, frac: Number(s.frac) || 0 };
        } catch { /* ignore */ }
      } catch { if (alive) setStatus("error"); }
    })();
    return () => { alive = false; };
  }, [bookId]);

  const setPref = (patch: Partial<Prefs>) => {
    setPrefs((p) => {
      const n = { ...p, ...patch };
      try { localStorage.setItem("lerato-reader-prefs", JSON.stringify(n)); } catch { /* ignore */ }
      return n;
    });
  };

  /* ───────── page box (same idea as the app: margin all round, 48 clear at the top for the bar) ───────── */
  const colW = Math.min(view.w, 720);
  const m = prefs.margin;
  const cw = Math.max(120, colW - m * 2);
  const ch = Math.max(160, view.h - (m + 48) - (m + 34));
  const chapters = book?.chapters ?? [];

  const colStyle: CSSProperties = {
    width: cw, height: ch, columnWidth: cw, columnGap: 0, columnFill: "auto",
    fontFamily: sans, color: fg, textAlign: prefs.justify ? "justify" : "left", hyphens: prefs.justify ? "auto" : "manual",
  };
  const chapterContent = (c: Chapter) => (
    <>
      <h2 style={{ fontSize: 24, lineHeight: 1.25, fontWeight: 800, margin: "0 0 10px", textAlign: "left", color: fg }}>{c.title}</h2>
      {renderBody(c.body, prefs.fs, prefs.lh)}
    </>
  );

  /* ───────── count the pages of every free chapter (hidden copy, same box and type) ───────── */
  useLayoutEffect(() => {
    if (!book || !measureRef.current) return;
    const nodes = Array.from(measureRef.current.children) as HTMLElement[];
    const next = nodes.map((n) => Math.max(1, Math.ceil((n.scrollWidth - 2) / cw)));
    setCounts((old) => (old && old.length === next.length && old.every((v, i) => v === next[i]) ? old : next));
  }, [book, prefs.fs, prefs.lh, prefs.margin, prefs.justify, cw, ch, fontsTick]);

  const vpages = useMemo<VPage[]>(() => {
    if (!book || !counts) return [];
    const list: VPage[] = [];
    if (book.cover) list.push({ k: "cover" });
    list.push({ k: "title" }, { k: "toc" });
    counts.forEach((n, ci) => { for (let pi = 0; pi < n; pi++) list.push({ k: "ch", ci, pi }); });
    list.push(book.hasMore || chapters.length === 0 ? { k: "pay" } : { k: "end" });
    return list;
  }, [book, counts, chapters.length]);

  // put the reader back where they were whenever the pages are re-cut (first load, or after changing the text size)
  useEffect(() => {
    if (!vpages.length) return;
    const a = anchor.current;
    let i = -1;
    if (a.k === "ch") {
      const first = vpages.findIndex((p) => p.k === "ch" && p.ci === Math.min(a.ci, (counts?.length ?? 1) - 1));
      const n = first < 0 ? 0 : counts![Math.min(a.ci, counts!.length - 1)];
      if (first >= 0) i = first + Math.min(n - 1, Math.round(a.frac * (n - 1)));
    } else i = vpages.findIndex((p) => p.k === a.k);
    if (i < 0) i = 0;
    setCur(i);
    restored.current = true;
  }, [vpages, counts]);

  const goTo = useCallback((i: number, keepOverlay = false) => {
    if (!vpages.length) return;
    const n = clamp(i, 0, vpages.length - 1);
    const p = vpages[n];
    const pc = p.k === "ch" && counts ? counts[p.ci] : 1;
    anchor.current = { k: p.k, ci: p.k === "ch" ? p.ci : 0, frac: p.k === "ch" && pc > 1 ? p.pi / (pc - 1) : 0 };
    if (bookId) { try { localStorage.setItem(`lerato-read-pos:${bookId}`, JSON.stringify(anchor.current)); } catch { /* ignore */ } }
    setCur(n);
    if (!keepOverlay) setOverlay(false);
  }, [vpages, counts, bookId]);

  const next = useCallback(() => goTo(cur + 1), [goTo, cur]);
  const prev = useCallback(() => goTo(cur - 1), [goTo, cur]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); prev(); }
      else if (e.key === "Escape") setSheet(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const page = vpages[cur];
  const freeTotal = vpages.filter((p) => p.k !== "pay" && p.k !== "end").length;
  const firstPageOf = (ci: number) => vpages.findIndex((p) => p.k === "ch" && p.ci === ci);
  const tocIndex = vpages.findIndex((p) => p.k === "toc");

  /* ───────── small pieces ───────── */
  const btn = (primary: boolean): CSSProperties => ({
    display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, width: "100%", boxSizing: "border-box",
    padding: "14px 18px", borderRadius: 12, fontFamily: sans, fontSize: 15, fontWeight: 700, textDecoration: "none", cursor: "pointer",
    background: primary ? GOLD : "transparent", color: primary ? "#1a0a12" : fg, border: primary ? `1px solid ${GOLD}` : `1px solid ${faint}`,
    textAlign: "center",
  });
  const chip: CSSProperties = {
    background: faint, color: fg, border: "none", borderRadius: 8, padding: "8px 14px", fontFamily: sans,
    fontSize: 14, fontWeight: 600, cursor: "pointer", minWidth: 44,
  };

  const shell = (inner: ReactNode) => (
    <div style={{ position: "fixed", inset: 0, background: th.bg, color: fg, fontFamily: sans, zIndex: 99999 }}>{inner}</div>
  );

  if (status === "loading") return shell(<div style={{ height: "100%", display: "grid", placeItems: "center", color: muted }}>Opening the book…</div>);
  if (status !== "ready" || !book) {
    return shell(
      <div style={{ height: "100%", display: "grid", placeItems: "center", textAlign: "center", padding: 24 }}>
        <div>
          <p style={{ margin: "0 0 18px", color: muted }}>{status === "error" ? "We couldn't load this book. Please try again." : "This book isn't available to read here."}</p>
          <a href={`${BASE}/books/`} style={{ ...btn(true), display: "inline-flex", width: "auto" }}>Browse all books</a>
        </div>
      </div>
    );
  }

  const cover = getCoverUrl(book.cover);
  const canBuy = book.webPrice !== null;
  const discounted = canBuy && book.discountPercent > 0 && book.appPrice !== null && book.webPrice! < book.appPrice;
  const backHref = `${BASE}/books/?book=${encodeURIComponent(book.id)}`;
  const freeN = chapters.length;

  const frame = (inner: ReactNode, scroll = false) => (
    <div style={{ position: "absolute", left: m, top: m + 48, width: cw, height: ch, overflow: scroll ? "auto" : "hidden" }}>{inner}</div>
  );

  let content: ReactNode = null;
  if (!page) {
    content = <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: muted, fontSize: 14 }}>Typesetting…</div>;
  } else if (page.k === "cover") {
    content = frame(
      <div style={{ height: "100%", display: "grid", placeItems: "center" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {cover && <img src={cover} alt={book.title} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", borderRadius: 10 }} />}
      </div>
    );
  } else if (page.k === "title") {
    content = frame(
      <div style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", gap: 12 }}>
        <div style={{ fontSize: 38, lineHeight: 1.2, fontWeight: 900 }}>{book.title}</div>
        {book.subtitle && <div style={{ fontSize: 16, color: muted }}>{book.subtitle}</div>}
        {book.author && <div style={{ fontSize: 15, color: muted, marginTop: 8 }}>by {book.author}</div>}
      </div>
    );
  } else if (page.k === "toc") {
    content = frame(
      <div>
        <div style={{ fontSize: 24, fontWeight: 800, marginBottom: 14 }}>Contents</div>
        {chapters.map((c, i) => {
          const at = firstPageOf(i);
          return (
            <button key={i} onClick={() => goTo(at)} style={{ display: "flex", width: "100%", justifyContent: "space-between", gap: 12, textAlign: "left", background: "none", border: "none", borderBottom: `1px solid ${faint}`, color: fg, fontFamily: sans, fontSize: 15, padding: "13px 2px", cursor: "pointer" }}>
              <span>{c.title}</span><span style={{ color: muted }}>{at + 1}</span>
            </button>
          );
        })}
        {book.hasMore && (
          <button onClick={() => goTo(vpages.length - 1)} style={{ display: "flex", width: "100%", alignItems: "center", gap: 8, background: "none", border: "none", color: muted, fontFamily: sans, fontSize: 14, padding: "13px 2px", cursor: "pointer", textAlign: "left" }}>
            <Icon d={I_LOCK} size={16} /> {Math.max(1, book.totalChapters - freeN)} more {book.totalChapters - freeN === 1 ? "chapter" : "chapters"} — unlock to read
          </button>
        )}
      </div>,
      true
    );
  } else if (page.k === "ch") {
    content = frame(
      <div style={{ ...colStyle, transform: `translateX(${-page.pi * cw}px)` }}>{chapterContent(chapters[page.ci])}</div>
    );
  } else if (page.k === "pay") {
    content = frame(
      <div style={{ minHeight: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", gap: 0, padding: "8px 0" }}>
        <div style={{ width: 72, height: 72, borderRadius: "50%", background: "rgba(232,168,56,0.14)", color: GOLD, display: "grid", placeItems: "center" }}><Icon d={I_LOCK} size={36} /></div>
        <div style={{ fontSize: 26, fontWeight: 800, margin: "22px 0 8px" }}>Keep Reading</div>
        <p style={{ margin: "0 0 26px", color: muted, fontSize: 14, lineHeight: 1.6 }}>
          {freeN > 0
            ? <>You&rsquo;ve read your free {freeN} {freeN === 1 ? "chapter" : "chapters"} of &ldquo;{book.title}&rdquo;.<br />Unlock the full book to continue.</>
            : <>Unlock &ldquo;{book.title}&rdquo; to start reading.</>}
        </p>
        <div style={{ display: "grid", gap: 10, width: "100%", maxWidth: 400 }}>
          {canBuy && (
            <a href={`${BASE}/buy/?book=${encodeURIComponent(book.id)}&from=read`} style={{ ...btn(true), flexDirection: "column", justifyContent: "center", gap: 4, padding: "14px 18px" }}>
              <span>Buy by card or Capitec Pay</span>
              <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontWeight: 700 }}>
                {discounted && <s style={{ opacity: 0.55, fontWeight: 400 }}>{money(book.appPrice!)}</s>}
                <span>{money(book.webPrice!)}</span>
                {discounted && <span style={{ background: "#7a1f3a", color: "#F2E6D8", fontSize: 11, padding: "2px 8px", borderRadius: 999 }}>{book.discountPercent}% OFF</span>}
              </span>
            </a>
          )}
          <a href={PLAY} target="_blank" rel="noopener noreferrer" style={{ ...btn(false), justifyContent: "center" }}>Get the app</a>
          <a href={`leratostories://book?bookId=${encodeURIComponent(book.id)}`} style={{ color: muted, fontSize: 13, textDecoration: "none", padding: "6px 0" }}>Already have the app? Open this book there</a>
        </div>
        {canBuy && <p style={{ margin: "18px 0 0", color: muted, fontSize: 12, lineHeight: 1.6, maxWidth: 360 }}>After you pay, continue reading in the Lerato Stories app. Sign in there with the same email you use at checkout.</p>}
      </div>,
      true
    );
  } else {
    content = frame(
      <div style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", gap: 14 }}>
        <div style={{ fontSize: 26, fontWeight: 800 }}>The End</div>
        <p style={{ margin: 0, color: muted, fontSize: 14 }}>This one is free to read in full. Find more stories in the app.</p>
        <a href={PLAY} target="_blank" rel="noopener noreferrer" style={{ ...btn(true), justifyContent: "center", width: "auto" }}>Get the app</a>
      </div>
    );
  }

  const themeDot = (key: ThemeKey) => (
    <button key={key} aria-label={`${key} theme`} aria-pressed={prefs.theme === key} onClick={() => setPref({ theme: key })}
      style={{ width: 38, height: 38, borderRadius: "50%", background: THEMES[key].bg, border: `${prefs.theme === key ? 3 : 1}px solid ${prefs.theme === key ? GOLD : rgba(th.fg, 0.4)}`, cursor: "pointer", padding: 0 }} />
  );
  const stepper = (label: string, text: string, dec: () => void, inc: () => void, a = "−", b = "+") => (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0" }}>
      <span style={{ width: 62, color: fg }}>{label}</span>
      <button style={chip} onClick={dec} aria-label={`${label} smaller`}>{a}</button>
      <button style={chip} onClick={inc} aria-label={`${label} larger`}>{b}</button>
      <span style={{ color: muted, fontSize: 13 }}>{text}</span>
    </div>
  );

  return shell(
    <>
      {/* hidden copy of every free chapter, used only to count its pages */}
      <div ref={measureRef} aria-hidden="true" style={{ position: "fixed", left: -99999, top: 0, visibility: "hidden", pointerEvents: "none" }}>
        {chapters.map((c, i) => <div key={i} style={{ ...colStyle, overflow: "hidden" }}>{chapterContent(c)}</div>)}
      </div>

      <div style={{ position: "absolute", top: 0, bottom: 0, left: "50%", width: colW, transform: "translateX(-50%)" }}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          const s = touchX.current; touchX.current = null;
          if (s === null) return;
          const dx = e.changedTouches[0].clientX - s;
          if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
        }}>
        {content}

        {/* tap zones: left = back, right = forward, middle = show / hide the bar (as in the app) */}
        {page && page.k !== "toc" && page.k !== "pay" && page.k !== "end" && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 56, bottom: 40, display: "flex", zIndex: 2 }}>
            <div style={{ flex: "0 0 30%" }} onClick={prev} />
            <div style={{ flex: 1 }} onClick={() => setOverlay((v) => !v)} />
            <div style={{ flex: "0 0 30%" }} onClick={next} />
          </div>
        )}
        {page && (page.k === "toc" || page.k === "pay" || page.k === "end") && (
          <>
            <div style={{ position: "absolute", left: 0, top: 56, bottom: 40, width: 22, zIndex: 2 }} onClick={prev} />
            <div style={{ position: "absolute", right: 0, top: 56, bottom: 40, width: 22, zIndex: 2 }} onClick={next} />
          </>
        )}

        {/* top bar: contents, home, settings */}
        {overlay && (
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 5, display: "flex", alignItems: "center", gap: 4, padding: "8px 10px", background: `linear-gradient(${th.bg}, ${th.bg}00)` }}>
            <button aria-label="Contents" onClick={() => goTo(tocIndex, true)} style={{ background: "none", border: "none", color: fg, cursor: "pointer", padding: 8 }}><Icon d={I_MENU} /></button>
            <a aria-label="Back to the book" href={backHref} style={{ color: fg, padding: 8, display: "flex" }}><Icon d={I_HOME} /></a>
            <span style={{ flex: 1 }} />
            <button aria-label="Reader settings" onClick={() => setSheet(true)} style={{ background: faint, border: "none", color: fg, cursor: "pointer", padding: 8, borderRadius: 22, display: "flex" }}><Icon d={I_TUNE} /></button>
          </div>
        )}

        {/* page counter */}
        {page && page.k !== "pay" && page.k !== "end" && (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, display: "flex", justifyContent: "center", zIndex: 3, pointerEvents: "none" }}>
            <span style={{ background: faint, color: muted, fontSize: 12, padding: "4px 10px", borderRadius: 8 }}>{cur + 1} / {freeTotal}</span>
          </div>
        )}
      </div>

      {/* settings sheet */}
      {sheet && (
        <div style={{ position: "absolute", inset: 0, zIndex: 20 }}>
          <div onClick={() => setSheet(false)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)" }} />
          <div style={{ position: "absolute", left: "50%", bottom: 0, transform: "translateX(-50%)", width: Math.min(view.w, 560), background: th.bg, borderTop: `1px solid ${faint}`, borderRadius: "18px 18px 0 0", padding: "12px 18px 22px", boxSizing: "border-box", boxShadow: "0 -8px 30px rgba(0,0,0,0.35)" }}>
            <div style={{ width: 40, height: 4, borderRadius: 2, background: rgba(th.fg, 0.3), margin: "0 auto 12px" }} />
            <div style={{ display: "flex", alignItems: "center", marginBottom: 4 }}>
              <span style={{ fontWeight: 700, fontSize: 16, flex: 1 }}>Reader settings</span>
              <button onClick={() => setSheet(false)} style={{ background: "none", border: "none", color: GOLD, fontWeight: 700, fontSize: 14, cursor: "pointer" }}>Done</button>
            </div>
            {stepper("Size", `${prefs.fs}pt`, () => setPref({ fs: clamp(prefs.fs - 1, 12, 32) }), () => setPref({ fs: clamp(prefs.fs + 1, 12, 32) }), "A−", "A+")}
            {stepper("Line", prefs.lh.toFixed(1), () => setPref({ lh: clamp(Math.round((prefs.lh - 0.1) * 10) / 10, 1.1, 2) }), () => setPref({ lh: clamp(Math.round((prefs.lh + 0.1) * 10) / 10, 1.1, 2) }))}
            {stepper("Margin", `${prefs.margin}`, () => setPref({ margin: clamp(prefs.margin - 4, 8, 36) }), () => setPref({ margin: clamp(prefs.margin + 4, 8, 36) }))}
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0" }}>
              <span style={{ width: 62 }}>Justify</span>
              <button style={{ ...chip, background: prefs.justify ? GOLD : faint, color: prefs.justify ? "#1a0a12" : fg }} onClick={() => setPref({ justify: !prefs.justify })} aria-pressed={prefs.justify}>{prefs.justify ? "On" : "Off"}</button>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0 0" }}>
              <span style={{ width: 62 }}>Theme</span>
              {(Object.keys(THEMES) as ThemeKey[]).map(themeDot)}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
