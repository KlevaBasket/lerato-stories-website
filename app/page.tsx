import { getPublishedBooks, getNewBooks, getDistinctStories, getFeaturedBooks } from "./lib/data";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import NewRow from "./components/NewRow";
import BooksGrid from "./components/BooksGrid";
import AppBanner from "./components/AppBanner";
import Footer from "./components/Footer";


export default async function Home() {
  const [allBooks, newBooks, featuredBooks, stories] = await Promise.all([
    getPublishedBooks(),
    getNewBooks(8),
    getFeaturedBooks(5),
    getDistinctStories(),
  ]);

  return (
    <main style={{ minHeight: "100vh", background: "#100408" }}>
      <Navbar />
      <Hero books={featuredBooks.length > 0 ? featuredBooks : newBooks.slice(0, 5)} />

      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px 24px" }}>
        <div style={{ paddingTop: 40 }}>
          <NewRow books={newBooks} />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16, margin: "8px 0 24px" }}>
          <div style={{ flex: 1, height: 1, background: "rgba(212,160,67,0.08)" }} />
          <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 10, color: "rgba(212,160,67,0.3)", letterSpacing: "0.25em", textTransform: "uppercase" }}>All Books</span>
          <div style={{ flex: 1, height: 1, background: "rgba(212,160,67,0.08)" }} />
        </div>

        <BooksGrid initialBooks={allBooks} stories={stories} title="Trending" sectionId="books" />
        <AppBanner />
        <Footer />
      </div>
    </main>
  );
}
