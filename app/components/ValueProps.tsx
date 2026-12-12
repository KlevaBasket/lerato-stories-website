import { BookOpen, Play, Users } from "lucide-react";

const ITEMS = [
  { icon: BookOpen, title: "Discover", text: "A growing library of African stories across every genre." },
  { icon: Play, title: "Experience", text: "Immersive microdramas, coming soon to the app." },
  { icon: Users, title: "Support African Voices", text: "Read, watch and champion homegrown talent." },
];

export default function ValueProps() {
  return (
    <section style={{ padding: "32px 0 40px" }}>
      <div className="props-grid">
        {ITEMS.map(({ icon: Icon, title, text }) => (
          <div key={title} style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ width: 56, height: 56, borderRadius: "50%", border: "1px solid rgba(212,160,67,0.6)", display: "flex", alignItems: "center", justifyContent: "center", color: "#D4A043", flexShrink: 0 }}><Icon size={24} /></span>
            <div>
              <p style={{ fontFamily: "'Playfair Display',Georgia,serif", fontWeight: 700, fontSize: 19, color: "#F5E3C8", margin: "0 0 4px" }}>{title}</p>
              <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, lineHeight: 1.55, color: "rgba(245,234,224,0.6)", margin: 0 }}>{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
