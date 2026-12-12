export default function MarqueeStrip() {
  const tags = [
    "African Romance", "Love Stories", "South African Fiction",
    "Zulu", "Sotho", "Xhosa", "Joburg", "Cape Town", "Durban",
    "Black Love", "Ubuntu", "Modern Africa", "African Authors",
  ];

  const repeated = [...tags, ...tags];

  return (
    <div className="py-5 bg-wine overflow-hidden">
      <div className="flex whitespace-nowrap">
        <div className="marquee-track flex gap-8 pr-8">
          {repeated.map((tag, i) => (
            <span key={i} className="font-body text-sm text-rose/80 tracking-wider">
              <span className="text-rose/40 mr-8">✦</span>
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
