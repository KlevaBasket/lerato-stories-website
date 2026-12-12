import Link from "next/link";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { AUTHOR_PORTAL_URL, GOOGLE_PLAY_URL } from "../lib/assets";

export const metadata = {
  title: "About | Lerato Stories",
  description: "Lerato Stories is a home for African books and stories, with an app for reading anywhere and a portal for authors to publish.",
};

const h2 = { fontFamily: "'Playfair Display',Georgia,serif", fontWeight: 700, fontSize: 24, color: "#F5E3C8", margin: "36px 0 10px" } as const;
const p = { fontFamily: "'Inter',sans-serif", fontSize: 15, lineHeight: 1.75, color: "rgba(245,234,224,0.75)", margin: "0 0 12px" } as const;
const a = { color: "#D4A043" } as const;

export default function About() {
  return (
    <main style={{ minHeight: "100vh", background: "#100408" }}>
      <Navbar />
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "110px 24px 24px" }}>
        <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, fontWeight: 600, letterSpacing: "0.3em", textTransform: "uppercase", color: "#D4A043", margin: "0 0 10px" }}>About</p>
        <h1 style={{ fontFamily: "'Playfair Display',Georgia,serif", fontStyle: "italic", fontWeight: 700, fontSize: "clamp(34px,6vw,50px)", color: "#F5E3C8", margin: "0 0 20px", lineHeight: 1.1 }}>Our Story</h1>
        <p style={p}>Lerato Stories is a home for African books and stories. Readers can discover new titles, read a free preview, and then read in the Lerato Stories app, either by buying a single book or by subscribing.</p>
        <p style={p}>Authors can register, upload their books and manage their titles through the Author Portal. Every submission is reviewed before it is published in the app.</p>

        <h2 style={h2}>For readers</h2>
        <p style={p}>Download the app on <a style={a} href={GOOGLE_PLAY_URL} target="_blank" rel="noopener noreferrer">Google Play</a>. An iOS version is coming soon. Browse the <Link style={a} href="/#books">bookshelf</Link> on this site to see what is available.</p>

        <h2 style={h2}>For authors</h2>
        <p style={p}>Ready to publish? <a style={a} href={AUTHOR_PORTAL_URL} target="_blank" rel="noopener noreferrer">Register or log in to the Author Portal</a> to submit your book.</p>

        <h2 style={h2}>Need help?</h2>
        <p style={p}>Visit our <Link style={a} href="/support">support page</Link> for answers to common questions and to contact us.</p>
      </div>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px 24px" }}><Footer /></div>
    </main>
  );
}
