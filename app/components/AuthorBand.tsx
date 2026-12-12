import { CloudUpload, ChartColumn, Layers, UserPlus, LogIn, ArrowRight } from "lucide-react";
import { assetUrl, AUTHOR_PORTAL_URL } from "../lib/assets";

const STEPS = [
  { icon: CloudUpload, label: "Submit Your Book" },
  { icon: ChartColumn, label: "Track Performance" },
  { icon: Layers, label: "Manage Your Titles" },
];

export default function AuthorBand() {
  return (
    <section id="authors-cta" style={{ padding: "24px 0" }}>
      <div className="author-band">
        <div className="author-band-img" style={{ backgroundImage: `url(${assetUrl("/author-band.jpg")})` }} />

        <div style={{ padding: "28px 24px" }}>
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: "0.3em", textTransform: "uppercase", color: "#D4A043", margin: "0 0 8px" }}>Authors &amp; Creators</p>
          <h2 style={{ fontFamily: "'Playfair Display',Georgia,serif", fontWeight: 700, fontSize: "clamp(26px,4vw,34px)", color: "#F5E3C8", margin: "0 0 10px" }}>Share Your Story with the World</h2>
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 14, lineHeight: 1.65, color: "rgba(245,234,224,0.75)", margin: "0 0 20px", maxWidth: 440 }}>
            Join the Lerato Stories author community. Register, submit your manuscripts and manage your published books in one place.
          </p>
          <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
            {STEPS.map(({ icon: Icon, label }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ width: 40, height: 40, borderRadius: "50%", border: "1px solid rgba(212,160,67,0.6)", display: "flex", alignItems: "center", justifyContent: "center", color: "#D4A043" }}><Icon size={18} /></span>
                <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: "rgba(245,234,224,0.8)", maxWidth: 80, lineHeight: 1.3 }}>{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="author-band-cta">
          <a href={AUTHOR_PORTAL_URL} target="_blank" rel="noopener noreferrer" className="btn-gold" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: "'Inter',sans-serif", fontSize: 15, fontWeight: 700, color: "#100408", background: "#D4A043", padding: "14px 20px", borderRadius: 12, textDecoration: "none" }}>
            <UserPlus size={18} /> Register as an Author
          </a>
          <a href={AUTHOR_PORTAL_URL} target="_blank" rel="noopener noreferrer" className="btn-outline" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: "'Inter',sans-serif", fontSize: 15, fontWeight: 600, color: "#F5EAE0", padding: "13px 20px", borderRadius: 12, textDecoration: "none", border: "1px solid rgba(212,160,67,0.7)" }}>
            <LogIn size={18} /> Author Login
          </a>
          <a href={AUTHOR_PORTAL_URL} target="_blank" rel="noopener noreferrer" className="link-muted" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: "'Inter',sans-serif", fontSize: 12, color: "#D4A043", textDecoration: "none", marginTop: 2 }}>
            Learn more about the Author Portal <ArrowRight size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}
