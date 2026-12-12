import { getPublishedBooks, getDistinctStories, getBookGenres, getGenreOrder, withGenres } from "../lib/data";
import Navbar from "../components/Navbar";
import BooksGrid from "../components/BooksGrid";
import Footer from "../components/Footer";

export const metadata = {
  title: "Books | Lerato Stories",
  description: "Browse African books on Lerato Stories and read a preview before you download the app.",
};

export default async function BooksPage() {
  const [raw, stories, genres, genreOrder] = await Promise.all([getPublishedBooks(), getDistinctStories(), getBookGenres(), getGenreOrder()]);
  const books = withGenres(raw, genres);
  return (
    <main style={{ minHeight: "100vh", background: "#100408" }}>
      <Navbar />
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "110px 24px 24px" }}>
        <BooksGrid initialBooks={books} stories={stories} title="All Books" sectionId="books" genreOrder={genreOrder} />
        <Footer />
      </div>
    </main>
  );
}
