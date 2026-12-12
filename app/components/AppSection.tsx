export default function AppSection() {
  const features = [
    { icon: "📖", label: "Offline Reading", desc: "Download chapters and read anywhere, anytime." },
    { icon: "🔖", label: "Bookmarks", desc: "Save your place across all your devices seamlessly." },
    { icon: "🎨", label: "Night Mode", desc: "Easy on the eyes for late-night reading sessions." },
    { icon: "💬", label: "Author Notes", desc: "Read behind-the-scenes commentary from authors." },
  ];

  return (
    <section id="app" className="py-24 bg-cream">
      <div className="max-w-6xl mx-auto px-6">
        <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-wine to-charcoal relative">
          {/* Decorative */}
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10 -translate-y-1/3 translate-x-1/3"
               style={{ background: "#C4956A" }} />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-10 translate-y-1/3 -translate-x-1/3"
               style={{ background: "#C4956A" }} />

          <div className="relative grid md:grid-cols-2 gap-0">
            {/* Left */}
            <div className="p-10 md:p-16 flex flex-col justify-center">
              <p className="text-rose font-body text-sm tracking-[0.25em] uppercase mb-4">Available Now</p>
              <h2 className="font-display text-4xl md:text-5xl text-white leading-tight mb-6">
                Take Lerato Stories
                <br />
                <em className="text-rose">everywhere you go</em>
              </h2>
              <p className="text-white/60 font-body leading-relaxed mb-8">
                The Lerato Stories app brings our full library to your phone. 
                Read offline, pick up where you left off, and discover new authors 
                every week. Built for South African readers.
              </p>

              <div className="grid grid-cols-2 gap-4 mb-10">
                {features.map(f => (
                  <div key={f.label} className="bg-white/10 rounded-xl p-4">
                    <p className="text-2xl mb-2">{f.icon}</p>
                    <p className="text-white font-body font-bold text-sm mb-1">{f.label}</p>
                    <p className="text-white/50 text-xs font-body leading-relaxed">{f.desc}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                {/* Google Play */}
                <a
                  href="#"
                  className="flex items-center gap-3 bg-black/40 hover:bg-black/60 border border-white/20 text-white rounded-xl px-5 py-3 transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-7 h-7 flex-shrink-0" fill="currentColor">
                    <path d="M3.18 23.76a2 2 0 0 0 2.08-.22l.1-.06 11.65-6.72-.02-.02-3.36-3.36-10.45 10.38ZM.5 1.18C.19 1.6 0 2.17 0 2.88v18.24c0 .71.2 1.28.51 1.7l.09.09L12.14 11.5v-.28L.59 1.1 .5 1.18Zm18.6 8.4-3.12-1.8-3.5 3.5 3.5 3.5 3.14-1.81a2.16 2.16 0 0 0 0-3.4ZM3.26.48l-.08.08 11.64 11.55.02-.02L3.26.48Z"/>
                  </svg>
                  <div>
                    <p className="text-white/60 text-[10px] font-body uppercase tracking-wide">Get it on</p>
                    <p className="text-white font-bold text-sm font-body">Google Play</p>
                  </div>
                </a>

                {/* App Store */}
                <a
                  href="#"
                  className="flex items-center gap-3 bg-black/40 hover:bg-black/60 border border-white/20 text-white rounded-xl px-5 py-3 transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-7 h-7 flex-shrink-0" fill="currentColor">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98l-.09.06c-.22.15-2.22 1.3-2.2 3.88.03 3.07 2.7 4.1 2.73 4.1-.03.07-.42 1.44-1.38 2.64M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11Z"/>
                  </svg>
                  <div>
                    <p className="text-white/60 text-[10px] font-body uppercase tracking-wide">Download on the</p>
                    <p className="text-white font-bold text-sm font-body">App Store</p>
                  </div>
                </a>
              </div>
            </div>

            {/* Right: Phone mockup */}
            <div className="hidden md:flex items-end justify-center px-10 pt-10">
              <div className="relative">
                {/* Phone frame */}
                <div className="w-56 h-[480px] rounded-[40px] bg-charcoal border-4 border-white/20 shadow-2xl relative overflow-hidden flex flex-col">
                  {/* Screen */}
                  <div className="flex-1 bg-gradient-to-b from-[#1A0A10] to-wine/80 relative overflow-hidden p-4 pt-8">
                    {/* Notch */}
                    <div className="absolute top-2 left-1/2 -translate-x-1/2 w-16 h-4 bg-charcoal rounded-full" />
                    {/* App UI simulation */}
                    <p className="text-white/40 text-[9px] font-body text-center mb-4 mt-4">LERATO STORIES</p>
                    <p className="text-white font-display text-sm font-semibold mb-3">Continue Reading</p>
                    <div className="bg-white/10 rounded-lg p-2 flex gap-2 mb-4">
                      <div className="w-10 h-14 rounded flex-shrink-0"
                           style={{ background: "linear-gradient(135deg, #6B2737, #C4956A55)" }} />
                      <div className="flex-1">
                        <p className="text-white text-[9px] font-bold font-body leading-tight">Beneath Joburg Skies</p>
                        <p className="text-white/50 text-[8px] font-body">Ch. 3 of 24</p>
                        <div className="mt-2 h-1 bg-white/20 rounded-full overflow-hidden">
                          <div className="h-full bg-rose rounded-full" style={{ width: "35%" }} />
                        </div>
                      </div>
                    </div>
                    <p className="text-white font-display text-sm font-semibold mb-3">New this week</p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        ["#6B2737","#C4956A"],
                        ["#4A1A26","#D4A882"],
                        ["#8B3A4D","#E8B98A"],
                      ].map(([c1,c2],i) => (
                        <div key={i} className="aspect-[2/3] rounded"
                             style={{ background: `linear-gradient(135deg, ${c1}, ${c2}44)` }} />
                      ))}
                    </div>
                  </div>
                  {/* Home bar */}
                  <div className="h-6 bg-charcoal flex items-center justify-center">
                    <div className="w-16 h-1 bg-white/30 rounded-full" />
                  </div>
                </div>
                {/* Glow */}
                <div className="absolute inset-0 rounded-[40px] shadow-[0_0_60px_rgba(196,149,106,0.25)] pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
