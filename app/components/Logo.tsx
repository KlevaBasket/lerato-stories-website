"use client";
import { useState } from "react";

interface Props {
  size?: number;
  withText?: boolean;
}

// Use an env variable for the base path so it works both locally and on the server.
// NEXT_PUBLIC_ prefix makes it available in the browser bundle.
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function Logo({ size = 40, withText = false }: Props) {
  const [errored, setErrored] = useState(false);

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      {!errored ? (
        <img
          src={`${BASE}/logo.png`}
          alt="Lerato Stories"
          width={size}
          height={size}
          onError={() => setErrored(true)}
          style={{ borderRadius: size * 0.25, display: "block", flexShrink: 0, objectFit: "cover" }}
        />
      ) : (
        <div style={{
          width: size, height: size, borderRadius: size * 0.25, flexShrink: 0,
          background: "linear-gradient(135deg, #6B2737, #3D1020)",
          border: "1px solid rgba(212,160,67,0.3)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <span style={{ color: "#D4A043", fontSize: size * 0.45, lineHeight: 1 }}>♥</span>
        </div>
      )}
      {withText && (
        <div style={{ lineHeight: 1.2 }}>
          <p style={{ fontFamily: "'Playfair Display',Georgia,serif", fontWeight: 600, color: "#F5EAE0", fontSize: size * 0.36, margin: 0 }}>Lerato</p>
          <p style={{ fontFamily: "'Inter',sans-serif", color: "rgba(212,160,67,0.7)", fontSize: size * 0.18, letterSpacing: "0.2em", textTransform: "uppercase", margin: 0 }}>Stories of the Heart</p>
        </div>
      )}
    </div>
  );
}
