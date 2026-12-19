import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getPublishedBooks, getCoverUrl } from "../lib/data";
import BooksClient, { type CatalogBook } from "./BooksClient";

export const metadata = {
  title: "Books — Lerato Stories",
  description: "Browse every romance e-book on Lerato Stories. Start reading free in the app.",
};

export default async function BooksPage() {
  const books = await getPublishedBooks();

  // Only what the grid needs. The full book text is never sent to the browser.
  const initialBooks: CatalogBook[] = books.map((b) => ({
    id: b.id,
    title: b.title,
    subtitle: b.subtitle ?? null,
    author_name: b.author_name ?? null,
    description: b.description ?? null,
    cover: getCoverUrl(b.cover_image_url) || null,
    genre: b.genre ?? null,
    price_zar: b.price_zar ?? null,
    free_chapter_count: b.free_chapter_count ?? null,
    rating: b.rating ?? null,
    total_pages: b.total_pages ?? null,
    requires_subscription: b.requires_subscription ?? null,
    created_at: b.created_at,
  }));

  return (
    <main style={{ minHeight: "100vh", background: "#100408" }}>
      <Navbar />
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "100px 24px 60px" }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 10, color: "rgba(212,160,67,0.6)", letterSpacing: "0.3em", textTransform: "uppercase", margin: "0 0 12px" }}>The Library</p>
          <h1 style={{ fontFamily: "'Playfair Display',Georgia,serif", fontSize: "clamp(32px,5vw,56px)", fontWeight: 700, color: "#F5EAE0", margin: "0 0 16px", lineHeight: 1.1 }}>All Books</h1>
          <p style={{ fontFamily: "'Inter',sans-serif", fontSize: 15, color: "rgba(245,234,224,0.45)", maxWidth: 520, margin: "0 auto" }}>
            Every Lerato Stories romance in one place. Start reading free in the app, then keep the ones you love.
          </p>
        </div>

        <BooksClient initialBooks={initialBooks} />

        <Footer />
      </div>
    </main>
  );
}
