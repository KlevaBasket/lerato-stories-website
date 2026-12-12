"use client";
import { useState } from "react";
import { Bell, Play, X } from "lucide-react";
import type { ShortVideo } from "../lib/supabase";
import { getVideoStorageUrl } from "../lib/data";
import { assetUrl, FACEBOOK_URL } from "../lib/assets";

export default function Microdramas({ videos }: { videos: ShortVideo[] }) {
  const [playing, setPlaying] = useState<ShortVideo | null>(null);
  const hasVideos = videos.length > 0;

  return (
    <section id="microdramas" style={{ padding: "24px 0" }}>
      {!hasVideos ? (
        <div className="micro-banner">
          <div className="micro-art" style={{ backgroundImage: `url(${assetUrl("/microdramas.jpg")})` }} />
          <div className="micro-art-fade" />
          <div style={{ position: "relative", padding: "28px 28px", maxWidth: 420 }}>
            <span style={{ display: "inline-block", fontFamily: "'Inter',sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: "0.3em", textTransform: "uppercase", color: "#D4A043", border: "1px solid rgba(212,160,67,0.5)", padding: "5px 16px", borderRadius: 999, marginBottom: 14 }}>Microdramas</span>
            <h2 style={{ fontFamily: "'Playfair Display',Georgia,serif", fontStyle: "italic", fontWeight: 700, fontSize: "clamp(30px,5vw,44px)", color: "#F5E3C8", margin: "0 0 8px" }}>Coming Soon</h2>
            <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 15, lineHeight: 1.6, color: "rgba(245,234,224,0.8)", margin: "0 0 18px" }}>Short, powerful African stories in bite-sized episodes.</p>
            <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="btn-outline" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: "'Inter',sans-serif", fontSize: 14, fontWeight: 600, color: "#D4A043", padding: "10px 22px", borderRadius: 999, textDecoration: "none", border: "1px solid rgba(212,160,67,0.6)" }}>
              <Bell size={16} /> Get Notified
            </a>
          </div>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: 18 }}>
            <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: "0.3em", textTransform: "uppercase", color: "#D4A043", margin: "0 0 6px" }}>Microdramas</p>
            <h2 style={{ fontFamily: "'Playfair Display',Georgia,serif", fontWeight: 700, fontSize: "clamp(24px,4vw,32px)", color: "#F5E3C8", margin: 0 }}>Short stories to watch</h2>
          </div>
          <div className="h-scroll">
            {videos.map(v => {
              const poster = getVideoStorageUrl(v.poster_url);
              return (
                <button key={v.id} onClick={() => setPlaying(v)} className="cover-card" style={{ width: 170, textAlign: "left", background: "none", border: "none", padding: 0, cursor: "pointer" }}>
                  <div style={{ position: "relative", width: 170, height: 302, borderRadius: 14, overflow: "hidden", background: "linear-gradient(155deg,#6B2737,#1E0812)", border: "1px solid rgba(212,160,67,0.2)" }}>
                    {poster && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={poster} alt={v.title} draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    )}
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(16,4,8,0.85), transparent 55%)" }} />
                    <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 48, height: 48, borderRadius: "50%", background: "rgba(212,160,67,0.92)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Play size={20} fill="#100408" color="#100408" />
                    </div>
                  </div>
                  <p style={{ fontFamily: "'Inter',sans-serif", fontWeight: 700, fontSize: 14, color: "#fff", margin: "10px 0 2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{v.title}</p>
                  {v.author_name && <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, color: "rgba(245,234,224,0.5)", margin: 0 }}>{v.author_name}</p>}
                </button>
              );
            })}
          </div>
        </>
      )}

      {playing && (
        <div onClick={() => setPlaying(null)} style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(8,2,4,0.94)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div onClick={e => e.stopPropagation()} style={{ position: "relative", width: "min(380px, 100%)" }}>
            <button onClick={() => setPlaying(null)} aria-label="Close" style={{ position: "absolute", top: -44, right: 0, background: "none", border: "none", color: "#F5EAE0", cursor: "pointer" }}><X size={28} /></button>
            <video
              src={getVideoStorageUrl(playing.video_url) ?? undefined}
              poster={getVideoStorageUrl(playing.poster_url) ?? undefined}
              controls autoPlay playsInline
              controlsList="nodownload noremoteplayback" disablePictureInPicture
              onContextMenu={e => e.preventDefault()}
              style={{ width: "100%", maxHeight: "80vh", borderRadius: 14, background: "#000" }}
            />
            <p style={{ fontFamily: "'Playfair Display',Georgia,serif", fontWeight: 700, fontSize: 18, color: "#F5E3C8", margin: "14px 0 4px" }}>{playing.title}</p>
            {playing.description && <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 13, lineHeight: 1.6, color: "rgba(245,234,224,0.6)", margin: 0 }}>{playing.description}</p>}
          </div>
        </div>
      )}
    </section>
  );
}
