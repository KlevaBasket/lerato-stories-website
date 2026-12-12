import { getPublishedBooks, getBookGenres, getGenreOrder, withGenres, getPublishedVideos } from "./lib/data";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import BookShelf from "./components/BookShelf";
import Microdramas from "./components/Microdramas";
import AppBanner from "./components/AppBanner";
import AuthorBand from "./components/AuthorBand";
import ValueProps from "./components/ValueProps";
import Footer from "./components/Footer";

export default async function Home() {
  const [books, genres, genreOrder, videos] = await Promise.all([getPublishedBooks(), getBookGenres(), getGenreOrder(), getPublishedVideos(12)]);
  const allBooks = withGenres(books, genres);

  return (
    <main style={{ minHeight: "100vh", background: "#100408" }}>
      <Navbar />
      <Hero />
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px 24px" }}>
        <BookShelf books={allBooks} genreOrder={genreOrder} />
        <Microdramas videos={videos} />
        <AppBanner />
        <AuthorBand />
        <ValueProps />
        <Footer />
      </div>
    </main>
  );
}
