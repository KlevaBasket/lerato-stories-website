"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Logo from "./Logo";

const NAV_ITEMS = [
  { label: "Home",        href: "/" },
  { label: "New",         href: "/#new" },
  { label: "Trending",    href: "/#books" },
  { label: "Authors",     href: "/authors" },
  { label: "Get the App", href: "/#app" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const checkSize = () => setIsDesktop(window.innerWidth >= 768);
    checkSize();
    window.addEventListener("resize", checkSize);
    return () => window.removeEventListener("resize", checkSize);
  }, []);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    if (isDesktop) setMenuOpen(false);
  }, [isDesktop]);

  return (
    <>
      <header style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        background: scrolled || menuOpen ? "rgba(16,4,8,0.97)" : "rgba(16,4,8,0.75)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(212,160,67,0.1)",
        transition: "background 0.3s",
      }}>
        <div style={{
          maxWidth: 1280, margin: "0 auto", padding: "0 24px",
          height: 64, display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          {/* Logo */}
          <Link href="/" style={{ display: "flex", alignItems: "center", textDecoration: "none", flexShrink: 0 }}>
            <Logo size={34} withText />
          </Link>

          {/* Desktop nav — only render when desktop */}
          {isDesktop && (
            <nav style={{ display: "flex", alignItems: "center", gap: 2, flex: 1, justifyContent: "center" }}>
              {NAV_ITEMS.map(item => (
                <Link key={item.label} href={item.href} style={{
                  fontFamily: "'Inter',sans-serif", fontSize: 13, color: "rgba(245,234,224,0.6)",
                  padding: "6px 14px", borderRadius: 999, textDecoration: "none", whiteSpace: "nowrap",
                }}
                onMouseEnter={e => { const el = e.currentTarget; el.style.color="#F5EAE0"; el.style.background="rgba(255,255,255,0.06)"; }}
                onMouseLeave={e => { const el = e.currentTarget; el.style.color="rgba(245,234,224,0.6)"; el.style.background="transparent"; }}>
                  {item.label}
                </Link>
              ))}
            </nav>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            {/* Download App — desktop only */}
            {isDesktop && (
              <Link href="/#app" style={{
                fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 600,
                color: "#100408", background: "#D4A043",
                padding: "7px 16px", borderRadius: 999, textDecoration: "none", whiteSpace: "nowrap",
              }}>
                Download App
              </Link>
            )}

            {/* Hamburger — mobile only */}
            {!isDesktop && (
              <button onClick={() => setMenuOpen(o => !o)} style={{
                width: 38, height: 38, display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center", gap: 5,
                background: "rgba(212,160,67,0.08)", border: "1px solid rgba(212,160,67,0.2)",
                borderRadius: 8, cursor: "pointer", flexShrink: 0,
              }} aria-label="Toggle menu">
                <span style={{ width: 16, height: 1.5, background: "#F5EAE0", borderRadius: 2, display: "block", transition: "all 0.2s", transform: menuOpen ? "rotate(45deg) translateY(6.5px)" : "none" }} />
                <span style={{ width: 16, height: 1.5, background: "#F5EAE0", borderRadius: 2, display: "block", opacity: menuOpen ? 0 : 1, transition: "opacity 0.2s" }} />
                <span style={{ width: 16, height: 1.5, background: "#F5EAE0", borderRadius: 2, display: "block", transition: "all 0.2s", transform: menuOpen ? "rotate(-45deg) translateY(-6.5px)" : "none" }} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {!isDesktop && (
        <div style={{
          position: "fixed", top: 64, left: 0, right: 0, zIndex: 40,
          background: "#1E0812", borderBottom: "1px solid rgba(212,160,67,0.1)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
          maxHeight: menuOpen ? 400 : 0,
          overflow: "hidden",
          transition: "max-height 0.3s ease",
        }}>
          <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 4 }}>
            {NAV_ITEMS.map(item => (
              <Link key={item.label} href={item.href} onClick={() => setMenuOpen(false)} style={{
                fontFamily: "'Inter',sans-serif", fontSize: 15,
                color: "rgba(245,234,224,0.75)", padding: "12px 16px",
                borderRadius: 10, textDecoration: "none", display: "block",
              }}>
                {item.label}
              </Link>
            ))}
            <Link href="/#app" onClick={() => setMenuOpen(false)} style={{
              fontFamily: "'Inter',sans-serif", fontSize: 15, fontWeight: 600,
              color: "#100408", background: "#D4A043",
              padding: "12px 16px", borderRadius: 10, textDecoration: "none",
              textAlign: "center", marginTop: 8, display: "block",
            }}>
              Download App
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
