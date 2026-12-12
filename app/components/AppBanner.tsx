"use client";

// TODO: replace with real Facebook page URL when available
const FACEBOOK_URL = "https://www.facebook.com/WhereLoveComesAlive";
const GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?id=com.mycompany.leratobooks&pcampaignid=web_share";

export default function AppBanner() {
  return (
    <section id="app" style={{ paddingBottom: 56 }}>
      <div className="app-banner-grid" style={{
        borderRadius: 20,
        overflow: "hidden",
        background: "linear-gradient(135deg, #1E0812 0%, #2D0F1E 60%, #1A0510 100%)",
        border: "1px solid rgba(212,160,67,0.15)",
        padding: "32px 24px",
        display: "grid",
        gap: 32,
        alignItems: "center",
        position: "relative",
      }}>
        <div style={{ position: "absolute", top: -60, right: 80, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(212,160,67,0.12), transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -40, left: 40, width: 140, height: 140, borderRadius: "50%", background: "radial-gradient(circle, rgba(107,39,55,0.3), transparent 70%)", pointerEvents: "none" }} />

        {/* Left: copy */}
        <div style={{ position: "relative" }}>
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 10, fontWeight: 700, color: "#D4A043", letterSpacing: "0.25em", textTransform: "uppercase", margin: "0 0 12px" }}>
            Available Now
          </p>
          <h2 style={{ fontFamily: "'Playfair Display',Georgia,serif", fontSize: "clamp(24px,5vw,40px)", fontWeight: 700, color: "#F5EAE0", margin: "0 0 14px", lineHeight: 1.15 }}>
            Read anywhere,{" "}
            <span style={{ color: "#D4A043" }}>anytime</span>
          </h2>
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 14, lineHeight: 1.65, color: "rgba(245,234,224,0.45)", margin: "0 0 28px", maxWidth: 420 }}>
            Download the Lerato Stories app on Android. Follow us on Facebook for previews and updates.
          </p>

          {/* Buttons row */}
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>

            {/* Google Play — Live */}
            <a href={GOOGLE_PLAY_URL} target="_blank" rel="noopener noreferrer" style={{
              display: "inline-flex", alignItems: "center", gap: 10,
              background: "#D4A043", borderRadius: 12, padding: "10px 20px",
              minWidth: 150, textDecoration: "none",
            }}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="#100408" style={{ flexShrink: 0 }}>
                <path d="M3.18 23.76a2 2 0 0 0 2.08-.22l.1-.06 11.65-6.72-.02-.02-3.36-3.36-10.45 10.38ZM.5 1.18C.19 1.6 0 2.17 0 2.88v18.24c0 .71.2 1.28.51 1.7l.09.09L12.14 11.5v-.28L.59 1.1.5 1.18Zm18.6 8.4-3.12-1.8-3.5 3.5 3.5 3.5 3.14-1.81a2.16 2.16 0 0 0 0-3.4ZM3.26.48l-.08.08 11.64 11.55.02-.02L3.26.48Z"/>
              </svg>
              <div>
                <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 9, color: "rgba(16,4,8,0.6)", margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>Get it on</p>
                <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 700, color: "#100408", margin: 0 }}>Google Play</p>
              </div>
            </a>

            {/* App Store — Coming Soon */}
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 10,
              background: "rgba(212,160,67,0.06)", border: "1px dashed rgba(212,160,67,0.25)",
              borderRadius: 12, padding: "10px 20px",
              minWidth: 150, opacity: 0.6, cursor: "default",
            }}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="#D4A043" style={{ flexShrink: 0, opacity: 0.6 }}>
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98l-.09.06c-.22.15-2.22 1.3-2.2 3.88.03 3.07 2.7 4.1 2.73 4.1-.03.07-.42 1.44-1.38 2.64M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11Z"/>
              </svg>
              <div>
                <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 9, color: "rgba(212,160,67,0.5)", margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>Coming soon to</p>
                <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 700, color: "rgba(245,234,224,0.6)", margin: 0 }}>App Store</p>
              </div>
            </div>

            {/* Facebook — live link */}
            <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" style={{
              display: "inline-flex", alignItems: "center", gap: 10,
              background: "#1877F2", borderRadius: 12,
              padding: "10px 20px", textDecoration: "none",
              minWidth: 150,
            }}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="#fff" style={{ flexShrink: 0 }}>
                <path d="M24 12.073C24 5.406 18.627 0 12 0S0 5.406 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.49 0-1.956.93-1.956 1.887v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/>
              </svg>
              <div>
                <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 9, color: "rgba(255,255,255,0.6)", margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>Read previews on</p>
                <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 700, color: "#fff", margin: 0 }}>Facebook</p>
              </div>
            </a>

          </div>
        </div>

        {/* Right: real app screenshot */}
        <div style={{ flexShrink: 0, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }} className="app-screenshot-wrap">
          {/* Glow behind screenshot */}
          <div style={{
            position: "absolute", inset: -20,
            background: "radial-gradient(ellipse at center, rgba(212,160,67,0.12) 0%, transparent 70%)",
            pointerEvents: "none",
          }} />
          <img
            src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/app-screenshot.png`}
            alt="Lerato Stories App"
            draggable={false}
            style={{
              height: 340,
              width: "auto",
              borderRadius: 24,
              boxShadow: "0 24px 60px rgba(0,0,0,0.7), 0 0 0 1px rgba(212,160,67,0.15)",
              position: "relative",
              zIndex: 1,
            }}
          />
        </div>

      </div>

    <style jsx>{`
      .app-screenshot-wrap {
        display: none;
      }
      @media (min-width: 768px) {
        .app-screenshot-wrap {
          display: flex;
        }
      }
    `}</style>
    </section>
  );
}
