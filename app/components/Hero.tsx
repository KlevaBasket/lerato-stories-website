import Link from "next/link";
import { Play } from "lucide-react";
import { assetUrl } from "../lib/assets";

export default function Hero() {
  return (
    <section id="home" className="hero-wrap">
      <div className="hero-art" style={{ backgroundImage: `url(${assetUrl("/hero.jpg")})` }} />
      <div className="hero-fade" />
      <div className="hero-fade-b" />

      <div style={{ position: "relative", width: "100%", maxWidth: 1280, margin: "0 auto", padding: "110px 24px 64px" }}>
        <div style={{ maxWidth: 520 }}>
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, fontWeight: 600, color: "#D4A043", letterSpacing: "0.32em", textTransform: "uppercase", margin: "0 0 18px", lineHeight: 1.7 }}>
            African stories for<br />a new generation
          </p>
          <h1 style={{ fontFamily: "'Playfair Display',Georgia,serif", fontStyle: "italic", fontWeight: 700, fontSize: "clamp(40px,7vw,68px)", lineHeight: 1.05, margin: "0 0 20px", color: "#F5E3C8" }}>
            Read it. Watch it. Feel it.
          </h1>
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 16, lineHeight: 1.65, color: "rgba(245,234,224,0.78)", margin: "0 0 30px", maxWidth: 440 }}>
            Discover captivating African books and unforgettable microdramas. Authentic stories, rich characters, real African voices.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link href="/#app" className="btn-gold" style={{ display: "inline-flex", alignItems: "center", gap: 10, fontFamily: "'Inter',sans-serif", fontSize: 15, fontWeight: 700, color: "#100408", background: "#D4A043", padding: "14px 26px", borderRadius: 12, textDecoration: "none" }}>
              <Play size={16} fill="#100408" /> Download the App
            </Link>
            <Link href="/#books" className="btn-outline" style={{ display: "inline-flex", alignItems: "center", fontFamily: "'Inter',sans-serif", fontSize: 15, fontWeight: 500, color: "#F5EAE0", padding: "14px 26px", borderRadius: 12, textDecoration: "none", border: "1px solid rgba(212,160,67,0.5)" }}>
              Explore Stories
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
