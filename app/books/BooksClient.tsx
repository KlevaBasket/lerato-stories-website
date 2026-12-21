"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { supabase } from "../lib/supabase";
import { getCoverUrl } from "../lib/data";

export interface CatalogBook {
  id: string;
  title: string;
  subtitle: string | null;
  author_name: string | null;
  description: string | null;
  cover: string | null;
  genre: string | null;
  price_zar: number | null;
  free_chapter_count: number | null;
  rating: string | null;
  total_pages: number | null;
  requires_subscription: boolean | null;
  created_at: string;
}

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
const PLAY = "https://play.google.com/store/apps/details?id=com.mycompany.leratobooks";
const COLS =
  "id,title,subtitle,author_name,description,cover_image_url,price_zar,free_chapter_count,rating,genre,requires_subscription,total_pages,created_at";

const gold = "#D4A043";
const cream = "#F5EAE0";
const muted = "rgba(245,234,224,0.55)";
const border = "1px solid rgba(212,160,67,0.15)";
const sans = "'Inter',sans-serif";
const serif = "'Playfair Display',Georgia,serif";

const priceNum = (b: CatalogBook) => (b.price_zar === null || b.price_zar === undefined ? null : Number(b.price_zar));
const isFree = (b: CatalogBook) => priceNum(b) === null && !b.requires_subscription;
const money = (n: number) => "R" + (Number.isInteger(n) ? n : n.toFixed(2));
const priceText = (b: CatalogBook) => {
  const p = priceNum(b);
  return p !== null ? money(p) : isFree(b) ? "Free" : "In the app";
};

type SortKey = "new" | "az" | "low" | "high";

export default function BooksClient({ initialBooks }: { initialBooks: CatalogBook[] }) {
  const [books, setBooks] = useState<CatalogBook[]>(initialBooks);
  const [order, setOrder] = useState<string[]>([]);
  const [genre, setGenre] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("new");
  const [open, setOpen] = useState<CatalogBook | null>(null);
  const [wantedId, setWantedId] = useState<string | null>(null);
  // real website price for the open book, from the checkout function (one source of truth)
  const [web, setWeb] = useState<{ id: string; price: number; appPrice: number; pct: number } | null>(null);

  // links like /books?genre=Romance or /books?book=<id>
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const g = p.get("genre");
    if (g) setGenre(g);
    setWantedId(p.get("book"));
  }, []);

  // fresh list from the database, so new books show without a redeploy
  useEffect(() => {
    let alive = true;
    (async () => {
      const { data, error } = await supabase
        .from("books")
        .select(COLS)
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .limit(1000);
      if (!alive || error || !data) return;
      setBooks(
        (data as Array<Record<string, unknown>>).map((r) => ({
          id: String(r.id),
          title: String(r.title ?? ""),
          subtitle: (r.subtitle as string) ?? null,
          author_name: (r.author_name as string) ?? null,
          description: (r.description as string) ?? null,
          cover: getCoverUrl((r.cover_image_url as string) ?? null) || null,
          genre: (r.genre as string) ?? null,
          price_zar: r.price_zar === null || r.price_zar === undefined ? null : Number(r.price_zar),
          free_chapter_count: (r.free_chapter_count as number) ?? null,
          rating: r.rating === null || r.rating === undefined ? null : String(r.rating),
          total_pages: (r.total_pages as number) ?? null,
          requires_subscription: (r.requires_subscription as boolean) ?? null,
          created_at: String(r.created_at ?? ""),
        }))
      );
      try {
        const g = await supabase.from("genres").select("name,sort_order").order("sort_order", { ascending: true });
        if (alive && !g.error && g.data) setOrder((g.data as Array<{ name: string }>).map((x) => x.name));
      } catch {
        /* genre order is optional */
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const genres = useMemo(() => {
    const present = Array.from(new Set(books.map((b) => (b.genre || "").trim()).filter(Boolean)));
    const first = order.filter((n) => present.includes(n));
    const rest = present.filter((n) => !first.includes(n)).sort((a, b) => a.localeCompare(b));
    return [...first, ...rest];
  }, [books, order]);

  // an unknown genre in the link falls back to All
  const activeGenre = genre === "All" || genres.includes(genre) ? genre : "All";

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out = books.filter(
      (b) =>
        (activeGenre === "All" || (b.genre || "").trim() === activeGenre) &&
        (!q || b.title.toLowerCase().includes(q) || (b.author_name || "").toLowerCase().includes(q))
    );
    const p = (b: CatalogBook) => priceNum(b) ?? -1;
    if (sort === "az") out.sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === "low") out.sort((a, b) => p(a) - p(b));
    else if (sort === "high") out.sort((a, b) => p(b) - p(a));
    else out.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
    return out;
  }, [books, activeGenre, query, sort]);

  const syncUrl = useCallback((key: string, value: string | null) => {
    const u = new URL(window.location.href);
    if (value) u.searchParams.set(key, value);
    else u.searchParams.delete(key);
    window.history.replaceState(null, "", u);
  }, []);

  const pickGenre = (g: string) => {
    setGenre(g);
    syncUrl("genre", g === "All" ? null : g);
  };
  const openBook = useCallback(
    (b: CatalogBook) => {
      setOpen(b);
      syncUrl("book", b.id);
    },
    [syncUrl]
  );
  const closeBook = useCallback(() => {
    setOpen(null);
    syncUrl("book", null);
  }, [syncUrl]);

  // open the book named in the link once the list is there
  useEffect(() => {
    if (!wantedId) return;
    const b = books.find((x) => x.id === wantedId);
    if (b) {
      setOpen(b);
      setWantedId(null);
    }
  }, [wantedId, books]);

  // ask the checkout function what the website charges for the open book
  useEffect(() => {
    if (!open) return;
    let alive = true;
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke("payfast-checkout", {
          body: { action: "info", kind: "book", id: open.id },
        });
        if (!alive || error || !data || data.price == null) return;
        setWeb({ id: open.id, price: Number(data.price), appPrice: Number(data.appPrice ?? data.price), pct: Number(data.discountPercent ?? 0) });
      } catch {
        /* the button still works without the discount label */
      }
    })();
    return () => { alive = false; };
  }, [open]);

  // Esc closes, page behind does not scroll
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeBook();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, closeBook]);

  const pill = (on: boolean): CSSProperties => ({
    flexShrink: 0, whiteSpace: "nowrap", cursor: "pointer", fontFamily: sans, fontSize: 13,
    padding: "8px 16px", borderRadius: 999,
    border: on ? `1px solid ${gold}` : border,
    background: on ? gold : "transparent",
    color: on ? "#100408" : cream, fontWeight: on ? 600 : 400,
  });
  const field: CSSProperties = {
    background: "#1E0812", border, borderRadius: 999, padding: "11px 18px", color: cream,
    fontFamily: sans, fontSize: 14, outline: "none",
  };
  const btn = (primary: boolean): CSSProperties => ({
    display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "12px 22px",
    borderRadius: 999, fontFamily: sans, fontSize: 14, fontWeight: 600, textDecoration: "none", cursor: "pointer",
    background: primary ? gold : "transparent", color: primary ? "#100408" : cream,
    border: primary ? `1px solid ${gold}` : border,
  });

  return (
    <div>
      <style>{`
        .lb-card{cursor:pointer;display:flex;flex-direction:column;gap:10px;text-align:left;background:none;border:none;padding:0;color:inherit;font-family:inherit}
        .lb-cov{transition:transform .18s,box-shadow .18s}
        .lb-card:hover .lb-cov,.lb-card:focus-visible .lb-cov{transform:translateY(-4px);box-shadow:0 12px 28px rgba(0,0,0,.5)}
        .lb-card:focus-visible{outline:2px solid ${gold};outline-offset:4px;border-radius:10px}
        .lb-pills{scrollbar-width:thin}
        .lb-row{display:flex;gap:24px}
        @media(max-width:640px){.lb-row{flex-direction:column;align-items:center;text-align:center}.lb-mcov{width:200px!important}.lb-chips,.lb-acts{justify-content:center!important}}
      `}</style>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", marginBottom: 14 }}>
        <input
          type="search" value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title or author" aria-label="Search books"
          style={{ ...field, flex: "1 1 240px", maxWidth: 380 }}
        />
        <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Sort books" style={{ ...field, cursor: "pointer" }}>
          <option value="new">Newest first</option>
          <option value="az">Title A to Z</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
        <span style={{ marginLeft: "auto", fontFamily: sans, fontSize: 13, color: muted }}>
          {list.length} {list.length === 1 ? "book" : "books"}
        </span>
      </div>

      <div className="lb-pills" role="tablist" aria-label="Genres" style={{ display: "flex", gap: 8, overflowX: "auto", padding: "4px 0 16px" }}>
        {["All", ...genres].map((g) => (
          <button key={g} role="tab" aria-selected={g === activeGenre} onClick={() => pickGenre(g)} style={pill(g === activeGenre)}>
            {g}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div style={{ textAlign: "center", padding: "70px 10px", color: "rgba(245,234,224,0.3)", fontFamily: sans, fontSize: 14 }}>
          {books.length ? "No books match your search." : "No books have been published yet. Check back soon."}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "40px 28px", marginTop: 8 }}>
          {list.map((b) => (
            <button key={b.id} className="lb-card" onClick={() => openBook(b)} aria-label={`${b.title}, ${priceText(b)}`}>
              <div className="lb-cov" style={{ position: "relative", aspectRatio: "2/3", borderRadius: 10, overflow: "hidden", border, background: "linear-gradient(160deg,#4a1330,#1E0812)" }}>
                {b.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={b.cover} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                ) : (
                  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: 14, textAlign: "center", fontFamily: serif, fontSize: 18, color: gold }}>
                    {b.title}
                  </div>
                )}
                {isFree(b) && (
                  <span style={{ position: "absolute", top: 8, left: 8, background: gold, color: "#100408", fontFamily: sans, fontSize: 10, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", padding: "3px 8px", borderRadius: 999 }}>Free</span>
                )}
              </div>
              <div style={{ fontFamily: serif, fontSize: 22, fontWeight: 700, color: cream, lineHeight: 1.25 }}>{b.title}</div>
              {b.author_name && <div style={{ fontFamily: sans, fontSize: 15, color: muted, marginTop: -4 }}>{b.author_name}</div>}
              <div style={{ fontFamily: sans, fontSize: 17, fontWeight: 600, color: gold }}>{priceText(b)}</div>
            </button>
          ))}
        </div>
      )}

      {open && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) closeBook(); }}
          style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(10,2,6,0.8)", display: "flex", alignItems: "center", justifyContent: "center", padding: 18 }}
        >
          <div role="dialog" aria-modal="true" aria-labelledby="lb-title" style={{ position: "relative", background: "#1E0812", border, borderRadius: 20, maxWidth: 720, width: "100%", maxHeight: "92vh", overflowY: "auto", padding: 28 }}>
            <button onClick={closeBook} aria-label="Close" style={{ position: "absolute", top: 10, right: 14, background: "none", border: "none", color: muted, fontSize: 28, lineHeight: 1, cursor: "pointer" }}>×</button>
            <div className="lb-row">
              <div className="lb-mcov" style={{ width: 260, flexShrink: 0, aspectRatio: "2/3", borderRadius: 10, overflow: "hidden", border, background: "#2D0F1E" }}>
                {open.cover && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={open.cover} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                )}
              </div>
              <div>
                <h2 id="lb-title" style={{ fontFamily: serif, fontSize: 30, fontWeight: 700, color: cream, margin: 0, lineHeight: 1.15 }}>{open.title}</h2>
                {open.subtitle && <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 17, color: muted, marginTop: 4 }}>{open.subtitle}</div>}
                {open.author_name && <div style={{ fontFamily: sans, fontSize: 14, color: muted, marginTop: 8 }}>by {open.author_name}</div>}
                <div className="lb-chips" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
                  {[
                    open.genre,
                    open.free_chapter_count ? `First ${open.free_chapter_count} ${open.free_chapter_count === 1 ? "chapter" : "chapters"} free` : null,
                    open.total_pages ? `${open.total_pages} pages` : null,
                    open.rating ? `★ ${Number(open.rating).toFixed(1)}` : null,
                  ].filter(Boolean).map((c) => (
                    <span key={String(c)} style={{ fontFamily: sans, fontSize: 12, border, borderRadius: 999, padding: "5px 12px", color: cream }}>{c}</span>
                  ))}
                </div>
                {(() => {
                  const p = priceNum(open);
                  const w = web && web.id === open.id ? web : null;
                  const canBuyWeb = p !== null && p >= 5;
                  const discounted = !!w && w.pct > 0 && w.price < w.appPrice;
                  const webAmount = w ? w.price : p;
                  return (
                    <div style={{ marginTop: 16, display: "grid", gap: 10, maxWidth: 420 }}>
                      {canBuyWeb && (
                        <a href={`${BASE}/buy/?book=${encodeURIComponent(open.id)}`} style={{ ...btn(true), justifyContent: "space-between", padding: "14px 20px" }}>
                          <span>
                            Pay by card or Capitec Pay
                            {discounted && <span style={{ marginLeft: 8, background: "#7a1f3a", color: cream, fontSize: 11, padding: "2px 8px", borderRadius: 999 }}>{w!.pct}% OFF</span>}
                          </span>
                          <span>
                            {discounted && <s style={{ opacity: 0.55, fontWeight: 400, marginRight: 8 }}>{money(w!.appPrice)}</s>}
                            {money(webAmount as number)}
                          </span>
                        </a>
                      )}
                      {(open.free_chapter_count ?? 0) > 0 && (
                        <a href={`${BASE}/read/?book=${encodeURIComponent(open.id)}`} style={{ ...btn(false), padding: "14px 20px" }}>
                          Read the first {open.free_chapter_count} {open.free_chapter_count === 1 ? "chapter" : "chapters"} free
                        </a>
                      )}
                      <a href={PLAY} target="_blank" rel="noopener noreferrer" style={{ ...btn(false), justifyContent: "space-between", padding: "14px 20px" }}>
                        <span>In-app purchase</span>
                        <span style={{ color: gold }}>{priceText(open)}</span>
                      </a>
                      <a href={`leratostories://book?bookId=${encodeURIComponent(open.id)}`} style={{ ...btn(false), border: "none", fontWeight: 400, color: muted, padding: "4px 0" }}>
                        Already have the app? Open this book there
                      </a>
                    </div>
                  );
                })()}
              </div>
            </div>
            {open.description && (
              <p style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.7, color: "rgba(245,234,224,0.85)", margin: "20px 0 0", whiteSpace: "pre-line" }}>{open.description}</p>
            )}
            <p style={{ fontFamily: sans, fontSize: 12, lineHeight: 1.5, color: muted, margin: "14px 0 0" }}>
              {priceNum(open) !== null
                ? "One-time purchase, no subscription. At checkout, sign in with the same email you use in the Lerato Stories app. The book unlocks on that account straight after payment, in the app and on any device you sign in on."
                : "Read it in the Lerato Stories app."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
