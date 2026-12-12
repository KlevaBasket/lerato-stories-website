"use client";
import Logo from "./Logo";
import Link from "next/link";

const PORTAL_LINKS = [
  {
    label: "Author Portal",
    desc: "Submit & manage your books",
    href: "https://www.klevabasket.com/lerato/admin/author-portal.html",
    icon: "✍️",
  },
  {
    label: "Admin Portal",
    desc: "Review & publish submissions",
    href: "https://www.klevabasket.com/lerato/admin/admin-review.html",
    icon: "🛡️",
  },
];

const NAV_LINKS = [
  { label: "Home",    href: "/" },
  { label: "New",     href: "/#new" },
  { label: "Trending",href: "/#books" },
  { label: "Authors", href: "/authors" },
  { label: "Get the App", href: "/#app" },
];

const LEGAL_LINKS = [
  { label: "Privacy Policy",  href: "https://www.klevabasket.com/lerato/admin/leratostoriesprivacy.html" },
  { label: "Terms of Use",    href: "#" },
  { label: "Delete Account",  href: "https://www.klevabasket.com/lerato/admin/delete-account.html" },
  { label: "Support", href: "https://www.klevabasket.com/lerato/support/" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer style={{ borderTop: "1px solid rgba(212,160,67,0.12)", marginTop: 48, paddingTop: 48 }}>

      {/* Main grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 40, paddingBottom: 40, borderBottom: "1px solid rgba(212,160,67,0.08)" }}>

        {/* Brand column */}
        <div style={{ gridColumn: "1 / span 1" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <Logo size={40} />
            <div>
              <p style={{ fontFamily: "'Playfair Display',Georgia,serif", fontWeight: 700, color: "#F5EAE0", fontSize: 15, margin: 0 }}>Lerato Stories</p>
              <p style={{ fontFamily: "'Inter',sans-serif", color: "rgba(212,160,67,0.6)", fontSize: 9, letterSpacing: "0.22em", textTransform: "uppercase", margin: 0 }}>Stories of the Heart</p>
            </div>
          </div>
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, lineHeight: 1.65, color: "rgba(245,234,224,0.4)", margin: "0 0 18px", maxWidth: 220 }}>
            African romance stories told authentically — celebrating love, culture, and language.
          </p>
          {/* Facebook */}
          <a
            href="https://www.facebook.com/WhereLoveComesAlive"
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: "'Inter',sans-serif", fontSize: 12, fontWeight: 600, color: "#fff", background: "#1877F2", padding: "7px 16px", borderRadius: 999, textDecoration: "none" }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M24 12.073C24 5.406 18.627 0 12 0S0 5.406 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.49 0-1.956.93-1.956 1.887v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/>
            </svg>
            Follow on Facebook
          </a>
        </div>

        {/* Explore column */}
        <div>
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 10, fontWeight: 700, color: "rgba(212,160,67,0.6)", letterSpacing: "0.2em", textTransform: "uppercase", margin: "0 0 16px" }}>Explore</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {NAV_LINKS.map(l => (
              <Link
                key={l.label}
                href={l.href}
                style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, color: "rgba(245,234,224,0.45)", textDecoration: "none" }}
                onMouseEnter={e => (e.currentTarget.style.color = "#F5EAE0")}
                onMouseLeave={e => (e.currentTarget.style.color = "rgba(245,234,224,0.45)")}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Portals column */}
        <div>
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 10, fontWeight: 700, color: "rgba(212,160,67,0.6)", letterSpacing: "0.2em", textTransform: "uppercase", margin: "0 0 16px" }}>Portals</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {PORTAL_LINKS.map(l => (
              <a
                key={l.label}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex", alignItems: "flex-start", gap: 10,
                  padding: "10px 14px", borderRadius: 12,
                  background: "rgba(212,160,67,0.05)",
                  border: "1px solid rgba(212,160,67,0.15)",
                  textDecoration: "none",
                  transition: "all 0.2s",
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(212,160,67,0.1)"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(212,160,67,0.35)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "rgba(212,160,67,0.05)"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(212,160,67,0.15)"; }}
              >
                <span style={{ fontSize: 18, lineHeight: 1, flexShrink: 0, marginTop: 1 }}>{l.icon}</span>
                <div>
                  <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 600, color: "#D4A043", margin: "0 0 2px" }}>{l.label}</p>
                  <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, color: "rgba(245,234,224,0.35)", margin: 0 }}>{l.desc}</p>
                </div>
                <span style={{ marginLeft: "auto", color: "rgba(212,160,67,0.4)", fontSize: 12, alignSelf: "center", flexShrink: 0 }}>↗</span>
              </a>
            ))}
          </div>
        </div>

        {/* App column */}
        <div>
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 10, fontWeight: 700, color: "rgba(212,160,67,0.6)", letterSpacing: "0.2em", textTransform: "uppercase", margin: "0 0 16px" }}>Get the App</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <a href="https://play.google.com/store/apps/details?id=com.mycompany.leratobooks&pcampaignid=web_share" target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 12, background: "#D4A043", textDecoration: "none" }}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="#100408">
                <path d="M3.18 23.76a2 2 0 0 0 2.08-.22l.1-.06 11.65-6.72-.02-.02-3.36-3.36-10.45 10.38ZM.5 1.18C.19 1.6 0 2.17 0 2.88v18.24c0 .71.2 1.28.51 1.7l.09.09L12.14 11.5v-.28L.59 1.1 .5 1.18Zm18.6 8.4-3.12-1.8-3.5 3.5 3.5 3.5 3.14-1.81a2.16 2.16 0 0 0 0-3.4ZM3.26.48l-.08.08 11.64 11.55.02-.02L3.26.48Z"/>
              </svg>
              <div>
                <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 9, color: "rgba(16,4,8,0.6)", margin: 0, textTransform: "uppercase", letterSpacing: "0.1em" }}>Get it on</p>
                <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 700, color: "#100408", margin: 0 }}>Google Play</p>
              </div>
            </a>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 12, background: "rgba(212,160,67,0.06)", border: "1px dashed rgba(212,160,67,0.2)", opacity: 0.6 }}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="#D4A043">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98l-.09.06c-.22.15-2.22 1.3-2.2 3.88.03 3.07 2.7 4.1 2.73 4.1-.03.07-.42 1.44-1.38 2.64M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11Z"/>
              </svg>
              <div>
                <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 9, color: "rgba(212,160,67,0.4)", margin: 0, textTransform: "uppercase", letterSpacing: "0.1em" }}>Soon on</p>
                <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 700, color: "rgba(245,234,224,0.5)", margin: 0 }}>App Store</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{ paddingTop: 20, paddingBottom: 8, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: "rgba(245,234,224,0.2)", margin: 0 }}>
          © {year} Lerato Stories. All rights reserved.
        </p>
        <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
          {LEGAL_LINKS.map(l => (
            <a
              key={l.label}
              href={l.href}
              target={l.href.startsWith("http") ? "_blank" : undefined}
              rel={l.href.startsWith("http") ? "noopener noreferrer" : undefined}
              style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, color: "rgba(245,234,224,0.2)", textDecoration: "none" }}
              onMouseEnter={e => (e.currentTarget.style.color = "rgba(245,234,224,0.5)")}
              onMouseLeave={e => (e.currentTarget.style.color = "rgba(245,234,224,0.2)")}
            >
              {l.label}
            </a>
          ))}
        </div>
      </div>

    </footer>
  );
}
