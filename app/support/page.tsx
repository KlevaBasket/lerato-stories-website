import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

// >>> CHANGE THIS to your real support email before building <<<
const SUPPORT_EMAIL = "supportlerato@klevabasket.com";
const FACEBOOK_URL = "https://www.facebook.com/WhereLoveComesAlive";
const PRIVACY_URL = "https://www.klevabasket.com/lerato/admin/leratostoriesprivacy.html";
const DELETE_URL = "https://www.klevabasket.com/lerato/admin/delete-account.html";

const FAQS = [
  { q: "How do I delete my account and data?", a: "Open the Delete Account page linked below and follow the steps. Your account and associated data are removed within the processing period shown on that page." , link: { href: DELETE_URL, label: "Delete my account" } },
  { q: "I bought a book but can't see it.", a: "Sign in with the same account you used to purchase, then pull down to refresh your library. If it still doesn't appear, email us with your account email and the book title." },
  { q: "How do I restore my purchases or subscription?", a: "Sign in on the new device with the same account. Your purchased books and active subscription sync automatically. If not, contact us and we will help." },
  { q: "I can't sign in or reset my password.", a: "Use the 'Forgot password' option on the sign-in screen. If the email doesn't arrive, check spam, then contact us." },
  { q: "I'm an author. How do I publish a book?", a: "Use the Author Portal to upload your book and cover. Submissions are reviewed before they go live.", link: { href: "https://www.klevabasket.com/lerato/admin/author-portal.html", label: "Author Portal" } },
];

export const metadata = { title: "Support | Lerato Stories" };

export default function SupportPage() {
  const card = { background: "#1E0812", border: "1px solid rgba(212,160,67,0.2)", borderRadius: 14, padding: 24 } as const;
  const gold = "#D4A043";
  return (
    <main style={{ background: "#100408", minHeight: "100vh", color: "#F5EAE0" }}>
      <Navbar />
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "110px 20px 60px" }}>
        <p style={{ color: gold, fontSize: 12, letterSpacing: 2, textTransform: "uppercase", margin: 0 }}>Support</p>
        <h1 style={{ fontSize: 36, margin: "8px 0 12px", fontWeight: 700 }}>How can we help?</h1>
        <p style={{ opacity: 0.75, lineHeight: 1.6, marginBottom: 28 }}>
          Questions about the Lerato Stories app, your account, purchases or publishing? We usually reply within 2 business days.
        </p>

        <div style={{ ...card, marginBottom: 28 }}>
          <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>Contact us</h2>
          <p style={{ margin: "0 0 14px", opacity: 0.75 }}>Email is the fastest way to reach our team.</p>
          <a href={`mailto:${SUPPORT_EMAIL}`} style={{ display: "inline-block", background: gold, color: "#100408", fontWeight: 700, padding: "10px 18px", borderRadius: 8, textDecoration: "none" }}>{SUPPORT_EMAIL}</a>
          <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" style={{ marginLeft: 12, color: gold, textDecoration: "none" }}>or message us on Facebook ↗</a>
        </div>

        <h2 style={{ fontSize: 22, margin: "0 0 14px" }}>Frequently asked questions</h2>
        <div style={{ display: "grid", gap: 12 }}>
          {FAQS.map((f) => (
            <div key={f.q} style={card}>
              <h3 style={{ margin: "0 0 6px", fontSize: 16 }}>{f.q}</h3>
              <p style={{ margin: 0, opacity: 0.75, lineHeight: 1.6 }}>{f.a}</p>
              {f.link && <a href={f.link.href} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", marginTop: 10, color: gold, textDecoration: "none" }}>{f.link.label} ↗</a>}
            </div>
          ))}
        </div>

        <p style={{ marginTop: 32, opacity: 0.6, fontSize: 14 }}>
          <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer" style={{ color: gold }}>Privacy Policy</a>
        </p>
      </div>
      <Footer />
    </main>
  );
}
