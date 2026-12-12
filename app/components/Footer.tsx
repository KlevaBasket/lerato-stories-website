import Link from "next/link";
import Logo from "./Logo";
import { GOOGLE_PLAY_URL, FACEBOOK_URL, AUTHOR_PORTAL_URL, ADMIN_PORTAL_URL, PRIVACY_URL, DELETE_URL } from "../lib/assets";

type L = { label: string; href: string; external?: boolean };

const EXPLORE: L[] = [
  { label: "Books", href: "/#books" },
  { label: "Microdramas (Coming Soon)", href: "/#microdramas" },
  { label: "Authors", href: "/authors" },
  { label: "Get the App", href: "/#app" },
];
const CREATORS: L[] = [
  { label: "Author Portal", href: AUTHOR_PORTAL_URL, external: true },
  { label: "Submit a Story", href: AUTHOR_PORTAL_URL, external: true },
  { label: "Admin Portal", href: ADMIN_PORTAL_URL, external: true },
];
const ABOUT: L[] = [
  { label: "Our Story", href: "/about" },
  { label: "Contact & Support", href: "/support" },
  { label: "Privacy Policy", href: PRIVACY_URL, external: true },
  { label: "Delete Account", href: DELETE_URL, external: true },
];

const head = { fontFamily: "'Playfair Display',Georgia,serif", fontWeight: 700, fontSize: 16, color: "#D4A043", margin: "0 0 16px" } as const;
const link = { fontFamily: "'Inter',sans-serif", fontSize: 13, color: "rgba(245,234,224,0.65)", textDecoration: "none" } as const;

function Col({ title, items }: { title: string; items: L[] }) {
  return (
    <div>
      <p style={head}>{title}</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
        {items.map(i => i.external
          ? <a key={i.label} href={i.href} target="_blank" rel="noopener noreferrer" className="link-muted" style={link}>{i.label}</a>
          : <Link key={i.label} href={i.href} className="link-muted" style={link}>{i.label}</Link>)}
      </div>
    </div>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer style={{ borderTop: "1px solid rgba(212,160,67,0.15)", marginTop: 24, paddingTop: 44 }}>
      <div className="footer-grid" style={{ paddingBottom: 36 }}>
        <div className="footer-brand">
          <Logo size={52} withText />
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 14, lineHeight: 1.65, color: "rgba(245,234,224,0.65)", margin: "16px 0 16px", maxWidth: 260 }}>
            African stories and microdramas that inform, entertain and inspire.
          </p>
          <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: "'Inter',sans-serif", fontSize: 12, fontWeight: 600, color: "#fff", background: "#1877F2", padding: "7px 16px", borderRadius: 999, textDecoration: "none" }}>
            Follow on Facebook
          </a>
        </div>

        <Col title="Explore" items={EXPLORE} />
        <Col title="Creators" items={CREATORS} />
        <Col title="About Lerato" items={ABOUT} />

        <div>
          <p style={head}>Get the App</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 190 }}>
            <a href={GOOGLE_PLAY_URL} target="_blank" rel="noopener noreferrer" className="btn-gold" style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", borderRadius: 10, background: "#000", border: "1px solid rgba(255,255,255,0.35)", textDecoration: "none" }}>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="#fff"><path d="M3.18 23.76a2 2 0 0 0 2.08-.22l.1-.06 11.65-6.72-.02-.02-3.36-3.36-10.45 10.38ZM.5 1.18C.19 1.6 0 2.17 0 2.88v18.24c0 .71.2 1.28.51 1.7l.09.09L12.14 11.5v-.28L.59 1.1.5 1.18Zm18.6 8.4-3.12-1.8-3.5 3.5 3.5 3.5 3.14-1.81a2.16 2.16 0 0 0 0-3.4ZM3.26.48l-.08.08 11.64 11.55.02-.02L3.26.48Z"/></svg>
              <span><span style={{ display: "block", fontFamily: "'Inter',sans-serif", fontSize: 8, color: "#fff", textTransform: "uppercase", letterSpacing: "0.08em" }}>Get it on</span><span style={{ display: "block", fontFamily: "'Inter',sans-serif", fontSize: 15, fontWeight: 600, color: "#fff" }}>Google Play</span></span>
            </a>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", borderRadius: 10, background: "#000", border: "1px solid rgba(255,255,255,0.2)", opacity: 0.8 }}>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="#fff"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98l-.09.06c-.22.15-2.22 1.3-2.2 3.88.03 3.07 2.7 4.1 2.73 4.1-.03.07-.42 1.44-1.38 2.64M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11Z"/></svg>
              <span><span style={{ display: "block", fontFamily: "'Inter',sans-serif", fontSize: 8, color: "#fff", textTransform: "uppercase", letterSpacing: "0.08em" }}>Coming soon on</span><span style={{ display: "block", fontFamily: "'Inter',sans-serif", fontSize: 15, fontWeight: 600, color: "#fff" }}>App Store</span></span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ borderTop: "1px solid rgba(212,160,67,0.1)", padding: "18px 0 8px" }}>
        <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: "rgba(245,234,224,0.35)", margin: 0 }}>© {year} Lerato Stories. All rights reserved.</p>
      </div>
    </footer>
  );
}
