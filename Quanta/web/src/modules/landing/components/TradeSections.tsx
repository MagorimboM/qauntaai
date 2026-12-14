/*
 * tradesSection.tsx
 * What it does: a grid of six photo tiles, one per trade (masonry, concrete, roofing, framing, earthworks, finishes).
 * What it's for: lets photography show that Quanta covers every stage of a build.
 * The photo URLs are external stock images; swap them for your own before launch.
 */

import SectionHead from "./SectionHead";
import tradesImage from "@/assets/quanta-trades.png";

export default function TradesSection() {
  return (
    <section className="scroll-mt-[68px] md:scroll-mt-[84px] mx-auto max-w-[1320px] border-t border-[#2a2a2a] px-[18px] py-[90px] md:px-6 md:py-[100px]" id="trades">
      <div className="mb-16">
        <SectionHead label="EVERY STAGE OF THE BUILD" title="One tool. Every trade." />
      </div>
      <div className="grid grid-cols-2 gap-0.5 md:grid-cols-3">
        {[
          ["Masonry", "bg-[position:0%_0%]"],
          ["Concrete", "bg-[position:50%_0%]"],
          ["Roofing", "bg-[position:100%_0%]"],
          ["Framing", "bg-[position:0%_100%]"],
          ["Earthworks", "bg-[position:50%_100%]"],
          ["Finishes", "bg-[position:100%_100%]"],
        ].map(([name, position], i) => (
          <article
            key={name}
            className={`group relative grid aspect-square grid-cols-1 content-end overflow-hidden bg-[length:300%_200%] ${position} p-4 md:p-6`}
            style={{ backgroundImage: `url(${tradesImage})` }}
          >
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(10,10,10,.7),rgba(10,10,10,0)_55%)] group-hover:bg-[linear-gradient(0deg,rgba(10,10,10,.75),rgba(244,224,173,.08))]" />
            <span className="relative z-[1] mb-[9px] font-mono text-[9px] text-[#f4e0ad]">0{i + 1}</span>
            <h3 className="relative z-[1] text-[19px] font-medium md:text-[26px]">{name}</h3>
          </article>
        ))}
      </div>
    </section>
  );
}
