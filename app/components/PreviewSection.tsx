"use client";
import { useState } from "react";

const previewBook = {
  title: "Beneath Joburg Skies",
  author: "Nomsa Dlamini",
  genre: "Romance",
  color1: "#6B2737",
  color2: "#C4956A",
  excerpt: `The city went dark at 8:47 PM.

Nandi heard the hum of the refrigerator die first, then the television, then the ambient electronic heartbeat of everything that made her Sandton apartment feel like home. She stood at her window watching the streetlights blink out one by one, a slow dark wave rolling south from Midrand.

She had lived in Johannesburg long enough to know that load shedding arrived like an old relative — uninvited, inconvenient, and impossible to ignore.

What she did not expect was the knock at her door.

"Hi." The man on the other side held a candle stub in one hand and a bottle of Amarula in the other. He was tall — that registered first — with the kind of careful eyes that looked like they had seen too many sunsets alone. "I'm in 14B. I think we share a generator that isn't working. I thought..." He raised the bottle. "We could share something that does."

Nandi stared at him for three full seconds before she realised she was smiling.

"I don't even know your name," she said.

"Neo." He tilted his head toward the darkness behind him. "The blackout felt like the right time to introduce myself."`,
};

export default function PreviewSection() {
  const [readMore, setReadMore] = useState(false);

  const lines = previewBook.excerpt.split("\n\n");
  const visible = readMore ? lines : lines.slice(0, 4);

  return (
    <section id="preview" className="py-24 bg-gradient-to-b from-blush to-cream overflow-hidden">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-12 text-center">
          <p className="text-rose font-body text-sm tracking-[0.25em] uppercase mb-3">Read Before You Commit</p>
          <h2 className="font-display text-4xl md:text-5xl text-charcoal">
            A little taste
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Book cover large */}
          <div className="flex justify-center">
            <div className="relative" style={{ perspective: "1000px" }}>
              {/* Shadow book (stack effect) */}
              <div className="absolute inset-0 rounded-xl translate-x-3 translate-y-3 opacity-30"
                   style={{ background: previewBook.color1 }} />
              <div className="absolute inset-0 rounded-xl translate-x-1.5 translate-y-1.5 opacity-20"
                   style={{ background: previewBook.color1 }} />
              {/* Main cover */}
              <div
                className="relative rounded-xl overflow-hidden shadow-cover book-cover"
                style={{
                  width: 260, height: 390,
                  background: `linear-gradient(145deg, ${previewBook.color1} 0%, ${previewBook.color2}66 70%, ${previewBook.color1}bb 100%)`,
                }}
              >
                <div className="absolute left-0 top-0 bottom-0 w-4 bg-gradient-to-r from-black/50 to-transparent" />
                {/* Decorative pattern */}
                <div className="absolute inset-0 opacity-10"
                     style={{
                       backgroundImage: `repeating-linear-gradient(45deg, ${previewBook.color2} 0, ${previewBook.color2} 1px, transparent 0, transparent 50%)`,
                       backgroundSize: "20px 20px",
                     }} />
                <div className="absolute -bottom-12 -right-12 w-40 h-40 rounded-full opacity-25"
                     style={{ background: previewBook.color2 }} />
                <div className="absolute bottom-0 left-4 right-0 p-6 pt-16 bg-gradient-to-t from-black/80 to-transparent">
                  <div className="text-rose/70 text-xs font-body tracking-widest uppercase mb-2">Featured Preview</div>
                  <p className="text-white/60 text-xs font-body mb-1">{previewBook.author}</p>
                  <p className="text-white font-display font-semibold text-xl leading-tight">{previewBook.title}</p>
                  <div className="mt-3 inline-block bg-rose/20 border border-rose/40 text-rose text-xs font-body px-3 py-1 rounded-full">
                    {previewBook.genre}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Excerpt */}
          <div>
            <div className="relative">
              {/* Opening quote */}
              <div className="font-display text-8xl text-wine/15 leading-none absolute -top-6 -left-4 select-none">"</div>
              <div className="space-y-4 relative">
                {visible.map((para, i) => (
                  <p key={i} className="font-body text-charcoal/80 leading-relaxed text-[15px]">{para}</p>
                ))}
              </div>
              {/* Fade if collapsed */}
              {!readMore && (
                <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-blush to-transparent" />
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <button
                onClick={() => setReadMore(!readMore)}
                className="border border-wine/30 text-wine font-body font-semibold px-6 py-3 rounded-full hover:bg-blush-dark transition-colors text-sm"
              >
                {readMore ? "Show less" : "Continue reading"}
              </button>
              <a
                href="https://www.facebook.com/WhereLoveComesAlive"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-[#1877F2] text-white font-body font-semibold px-6 py-3 rounded-full hover:bg-[#1668d4] transition-colors text-sm"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073C24 5.406 18.627 0 12 0S0 5.406 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.49 0-1.956.93-1.956 1.887v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/>
                </svg>
                Read more on Facebook
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
