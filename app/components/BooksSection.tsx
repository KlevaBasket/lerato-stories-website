"use client";
import { useState } from "react";

const genres = ["All", "Romance", "Drama", "Mystery", "Short Stories"];

const books = [
  {
    id: 1, title: "Beneath Joburg Skies", author: "Nomsa Dlamini", genre: "Romance",
    synopsis: "Two strangers meet during a blackout in Sandton. As the city goes dark, something between them ignites that neither expected.",
    color1: "#6B2737", color2: "#C4956A", pages: 312, rating: 4.8,
    badge: "Bestseller",
  },
  {
    id: 2, title: "A Heart in Soweto", author: "Thabo Nkosi", genre: "Drama",
    synopsis: "A young architect returns to his kasi roots to renovate his grandmother's home — and finds a love he never knew he was missing.",
    color1: "#4A1A26", color2: "#D4A882", pages: 278, rating: 4.6,
    badge: "New",
  },
  {
    id: 3, title: "Umuntu", author: "Aisha Molefe", genre: "Romance",
    synopsis: "Ubuntu — I am because we are. A story of community, loss, and a love that heals a fractured family in Durban.",
    color1: "#8B3A4D", color2: "#E8B98A", pages: 340, rating: 4.9,
    badge: "Editor's Pick",
  },
  {
    id: 4, title: "Cape Town Muse", author: "Lebo Sithole", genre: "Short Stories",
    synopsis: "Twelve interconnected stories from the Cape Flats to the waterfront — each one a portrait of modern South African love.",
    color1: "#3D1520", color2: "#C4956A", pages: 198, rating: 4.5,
    badge: null,
  },
  {
    id: 5, title: "The Promise at Kruger", author: "Zanele Mahlangu", genre: "Mystery",
    synopsis: "A wildlife researcher vanishes near Kruger. Her sister arrives to find her — and uncovers a secret their family had buried for decades.",
    color1: "#5C2230", color2: "#B87D50", pages: 390, rating: 4.7,
    badge: "New",
  },
  {
    id: 6, title: "Sunday at Vilakazi", author: "Nomsa Dlamini", genre: "Romance",
    synopsis: "On the street where Mandela once lived, two childhood sweethearts meet again after twenty years apart.",
    color1: "#6B2737", color2: "#DDB870", pages: 256, rating: 4.6,
    badge: null,
  },
];

function BookCover({ book }: { book: typeof books[0] }) {
  return (
    <div className="book-wrap relative cursor-pointer group" style={{ perspective: "800px" }}>
      <div className="book-cover relative rounded-md overflow-hidden shadow-cover group-hover:shadow-cover-hover"
           style={{ width: "100%", aspectRatio: "2/3",
                    background: `linear-gradient(145deg, ${book.color1} 0%, ${book.color2}55 60%, ${book.color1}cc 100%)` }}>
        {/* Spine */}
        <div className="absolute left-0 top-0 bottom-0 w-3.5 bg-gradient-to-r from-black/40 to-transparent z-10" />
        {/* Badge */}
        {book.badge && (
          <div className="absolute top-3 right-3 z-10 bg-rose text-white text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded">
            {book.badge}
          </div>
        )}
        {/* Decorative circles */}
        <div className="absolute -bottom-8 -right-8 w-28 h-28 rounded-full opacity-20"
             style={{ background: book.color2 }} />
        <div className="absolute -top-4 -left-4 w-16 h-16 rounded-full opacity-15"
             style={{ background: book.color2 }} />
        {/* Title area */}
        <div className="absolute bottom-0 left-3.5 right-0 p-4 pt-8 bg-gradient-to-t from-black/70 to-transparent">
          <p className="text-white/50 text-[10px] font-body uppercase tracking-wider mb-1">{book.author}</p>
          <p className="text-white font-display font-semibold text-sm leading-tight">{book.title}</p>
        </div>
      </div>
    </div>
  );
}

export default function BooksSection() {
  const [activeGenre, setActiveGenre] = useState("All");
  const [hoveredBook, setHoveredBook] = useState<number | null>(null);

  const filtered = activeGenre === "All" ? books : books.filter(b => b.genre === activeGenre);

  return (
    <section id="books" className="py-24 bg-cream">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="mb-14 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <p className="text-rose font-body text-sm tracking-[0.25em] uppercase mb-3">Our Library</p>
            <h2 className="font-display text-4xl md:text-5xl text-charcoal">
              Books you'll <em>love</em>
            </h2>
          </div>
          {/* Genre filter */}
          <div className="flex gap-2 flex-wrap">
            {genres.map(g => (
              <button
                key={g}
                onClick={() => setActiveGenre(g)}
                className={`px-4 py-1.5 rounded-full text-sm font-body transition-all ${
                  activeGenre === g
                    ? "bg-wine text-cream shadow-md"
                    : "bg-blush text-charcoal hover:bg-blush-dark"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
          {filtered.map(book => (
            <div
              key={book.id}
              className="group"
              onMouseEnter={() => setHoveredBook(book.id)}
              onMouseLeave={() => setHoveredBook(null)}
            >
              <BookCover book={book} />
              {/* Tooltip card */}
              <div className={`mt-3 transition-all duration-300 ${hoveredBook === book.id ? "opacity-100" : "opacity-0 pointer-events-none"} md:block hidden`}>
                <div className="bg-white rounded-xl p-4 shadow-lg border border-blush-dark -mx-2">
                  <p className="font-display text-sm font-semibold text-charcoal mb-1">{book.title}</p>
                  <p className="text-rose text-xs font-body mb-2">{book.author}</p>
                  <p className="text-charcoal/70 text-xs font-body leading-relaxed line-clamp-3">{book.synopsis}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-charcoal/50 font-body">{book.pages} pages</span>
                    <span className="text-xs text-rose font-bold">★ {book.rating}</span>
                  </div>
                  <a href="#preview" className="mt-3 block text-center bg-wine text-cream text-xs font-body font-bold py-2 rounded-full hover:bg-wine-light transition-colors">
                    Preview
                  </a>
                </div>
              </div>
              {/* Mobile: always show title */}
              <div className="mt-2 md:hidden">
                <p className="font-display text-xs font-semibold text-charcoal truncate">{book.title}</p>
                <p className="text-rose text-[10px] font-body">{book.author}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <a href="#app" className="inline-flex items-center gap-2 border border-wine/30 text-wine font-body font-semibold px-8 py-3 rounded-full hover:bg-blush transition-colors">
            View all books in the app
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
