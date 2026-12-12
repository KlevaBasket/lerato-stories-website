"use client";
import { LayoutGrid, Heart, Clapperboard, Crown, Search, Building2, BookOpen, GraduationCap } from "lucide-react";
import type { ComponentType } from "react";

const ICONS: Record<string, ComponentType<{ size?: number }>> = {
  "All Stories": LayoutGrid,
  "Romance": Heart,
  "Drama": Clapperboard,
  "Royalty": Crown,
  "Mystery": Search,
  "Contemporary": Building2,
  "Children's": BookOpen,
  "Educational": GraduationCap,
};

interface Props { genres: string[]; active: string; onChange: (g: string) => void; }

export default function GenrePills({ genres, active, onChange }: Props) {
  const all = ["All Stories", ...genres];
  return (
    <div className="h-scroll" style={{ padding: "4px 0 12px" }} role="tablist" aria-label="Story categories">
      {all.map(g => {
        const Icon = ICONS[g] ?? BookOpen;
        const isActive = g === active;
        return (
          <button key={g} role="tab" aria-selected={isActive} onClick={() => onChange(g)} className={isActive ? "btn-gold" : "btn-outline"} style={{
            display: "inline-flex", alignItems: "center", gap: 8, whiteSpace: "nowrap", cursor: "pointer",
            fontFamily: "'Inter',sans-serif", fontSize: 14, fontWeight: isActive ? 700 : 500,
            padding: "10px 20px", borderRadius: 999,
            color: isActive ? "#100408" : "#F5EAE0",
            background: isActive ? "#D4A043" : "transparent",
            border: isActive ? "1px solid #D4A043" : "1px solid rgba(212,160,67,0.55)",
          }}>
            <Icon size={16} /> {g}
          </button>
        );
      })}
    </div>
  );
}
