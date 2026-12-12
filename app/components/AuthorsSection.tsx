"use client";
import { useState } from "react";
import type { Author } from "../lib/supabase";

interface Props { authors: Author[]; }

const AVATAR_COLORS = ["#6B2737","#3D1020","#4A1A26","#5C2230","#2D0F1E","#1E0812"];
function hashCode(str: string) {
  let h = 0; for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export default function AuthorsSection({ authors }: Props) {
  const [selected, setSelected] = useState<Author | null>(null);
  if (authors.length === 0) return null;

  return (
    <section id="authors" className="pb-14">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-cream font-body font-semibold text-base">Authors</h2>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {authors.map(author => {
          const color = AVATAR_COLORS[hashCode(author.id) % AVATAR_COLORS.length];
          const initials = (author.display_name || `${author.first_name ?? ""} ${author.surname ?? ""}`)
            .trim().split(" ").map((n: string) => n[0]).join("").slice(0,2).toUpperCase();
          const isSelected = selected?.id === author.id;
          const location = [author.city, author.country].filter(Boolean).join(", ");

          return (
            <button key={author.id} onClick={() => setSelected(isSelected ? null : author)}
                    className={`text-left rounded-xl p-4 border transition-all duration-200 ${
                      isSelected ? "border-gold/50" : "border-gold/10 bg-bg-surface hover:bg-bg-surface2 hover:border-gold/25"
                    }`}
                    style={isSelected ? { background: "rgba(212,160,67,0.06)", borderColor: "rgba(212,160,67,0.4)" } : {}}>
              <div className="w-14 h-14 rounded-full flex items-center justify-center font-body font-bold text-lg text-cream mb-3"
                   style={{ background: `linear-gradient(135deg, ${color}, ${color}99)`, border: "1px solid rgba(212,160,67,0.2)" }}>
                {initials}
              </div>
              <p className="text-cream font-body font-semibold text-sm leading-tight mb-0.5 line-clamp-1">
                {author.display_name || `${author.first_name ?? ""} ${author.surname ?? ""}`.trim()}
              </p>
              {location && <p className="text-cream/35 text-xs font-body line-clamp-1">{location}</p>}
              {author.publishing_house && <p className="text-cream/25 text-xs font-body line-clamp-1">{author.publishing_house}</p>}
              <p className="text-xs font-body mt-1" style={{ color: "#D4A043" }}>
                {author.book_count ?? 0} {author.book_count === 1 ? "book" : "books"}
              </p>
            </button>
          );
        })}
      </div>

      {selected && (() => {
        const color = AVATAR_COLORS[hashCode(selected.id) % AVATAR_COLORS.length];
        const name = selected.display_name || `${selected.first_name ?? ""} ${selected.surname ?? ""}`.trim();
        const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0,2).toUpperCase();
        const location = [selected.city, selected.country].filter(Boolean).join(", ");

        return (
          <div className="mt-4 rounded-2xl border border-gold/20 p-6 grid sm:grid-cols-3 gap-6 fade-in"
               style={{ background: "#1E0812" }}>
            <div>
              <div className="w-20 h-20 rounded-full flex items-center justify-center font-body font-bold text-2xl text-cream mb-4"
                   style={{ background: `linear-gradient(135deg, ${color}, ${color}88)`, border: "1px solid rgba(212,160,67,0.25)" }}>
                {initials}
              </div>
              <p className="text-cream font-body font-semibold text-lg mb-0.5">{name}</p>
              {location && <p className="text-cream/35 text-sm font-body mb-1">{location}</p>}
              {selected.publishing_house && (
                <p className="text-cream/25 text-xs font-body mb-4">{selected.publishing_house}</p>
              )}
            </div>
            <div className="sm:col-span-2">
              {selected.bio
                ? <p className="text-cream/60 font-body text-sm leading-relaxed">{selected.bio}</p>
                : <p className="text-cream/25 font-body text-sm italic">No bio available yet.</p>}
            </div>
          </div>
        );
      })()}
    </section>
  );
}
