"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Logo from "./Logo";
import { AUTHOR_PORTAL_URL } from "../lib/assets";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Books", href: "/#books" },
  { label: "Microdramas", href: "/#microdramas", badge: "Coming Soon" },
  { label: "Authors", href: "/authors" },
  { label: "About", href: "/about" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 960);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);
  useEffect(() => { if (isDesktop) setMenuOpen(false); }, [isDesktop]);

  const linkStyle = { fontFamily: "'Inter',sans-serif", fontSize: 14, color: "rgba(245,234,224,0.8)", textDecoration: "none", whiteSpace: "nowrap" as const, display: "inline-flex", alignItems: "center", gap: 8 };
  const badge = (t: string) => (
    <span style={{ fontSize: 9, fontWeight: 600, padding: "2px 8px", borderRadius: 999, background: "#7a1f3a", color: "#F5EAE0", letterSpacing: "0.02em" }}>{t}</span>
  );

  return (
    <>
      <header style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        background: scrolled || menuOpen ? "rgba(16,4,8,0.97)" : "rgba(16,4,8,0.8)",
        backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(212,160,67,0.12)", transition: "background 0.3s",
      }}>
        <div className="navbar-inner" style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <Link href="/" style={{ textDecoration: "none", flexShrink: 0 }}><Logo size={38} withText /></Link>

          {isDesktop && (
            <nav style={{ display: "flex", alignItems: "center", gap: 30, flex: 1, justifyContent: "center" }}>
              {NAV_ITEMS.map(i => (
                <Link key={i.label} href={i.href} className="link-muted" style={linkStyle}>
                  {i.label}{i.badge && badge(i.badge)}
                </Link>
              ))}
            </nav>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
            {isDesktop && (
              <a href={AUTHOR_PORTAL_URL} target="_blank" rel="noopener noreferrer" className="link-muted" style={{ ...linkStyle, fontSize: 13, color: "rgba(245,234,224,0.6)" }}>
                Author Login
              </a>
            )}
            <Link href="/#app" className="btn-gold" style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 700, color: "#100408", background: "#D4A043", padding: "9px 18px", borderRadius: 999, textDecoration: "none", whiteSpace: "nowrap" }}>
              Download App
            </Link>
            {!isDesktop && (
              <button onClick={() => setMenuOpen(o => !o)} aria-label="Toggle menu" style={{ width: 38, height: 38, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5, background: "rgba(212,160,67,0.08)", border: "1px solid rgba(212,160,67,0.2)", borderRadius: 8, cursor: "pointer" }}>
                <span style={{ width: 16, height: 1.5, background: "#F5EAE0", display: "block", transition: "all .2s", transform: menuOpen ? "rotate(45deg) translateY(6.5px)" : "none" }} />
                <span style={{ width: 16, height: 1.5, background: "#F5EAE0", display: "block", opacity: menuOpen ? 0 : 1, transition: "opacity .2s" }} />
                <span style={{ width: 16, height: 1.5, background: "#F5EAE0", display: "block", transition: "all .2s", transform: menuOpen ? "rotate(-45deg) translateY(-6.5px)" : "none" }} />
              </button>
            )}
          </div>
        </div>
      </header>

      {!isDesktop && (
        <div style={{ position: "fixed", top: 64, left: 0, right: 0, zIndex: 40, background: "#1E0812", borderBottom: "1px solid rgba(212,160,67,0.12)", boxShadow: "0 8px 32px rgba(0,0,0,0.5)", maxHeight: menuOpen ? 460 : 0, overflow: "hidden", transition: "max-height .3s ease" }}>
          <div style={{ padding: "12px 16px 16px", display: "flex", flexDirection: "column", gap: 2 }}>
            {NAV_ITEMS.map(i => (
              <Link key={i.label} href={i.href} onClick={() => setMenuOpen(false)} style={{ ...linkStyle, fontSize: 16, padding: "13px 14px", borderRadius: 10 }}>
                {i.label}{i.badge && badge(i.badge)}
              </Link>
            ))}
            <a href={AUTHOR_PORTAL_URL} target="_blank" rel="noopener noreferrer" style={{ ...linkStyle, fontSize: 16, padding: "13px 14px", color: "#D4A043" }}>Author Login ↗</a>
          </div>
        </div>
      )}
    </>
  );
}
