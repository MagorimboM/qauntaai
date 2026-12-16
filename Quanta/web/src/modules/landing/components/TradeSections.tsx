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
    <section className="scroll-mt-[68px] md:scroll-mt-[84px] relative overflow-hidden md:min-h-[calc(100svh-230px)]" id="trades">
      <div className="relative z-[2] px-[18px] pb-10 pt-[90px] md:absolute md:inset-x-0 md:top-0 md:px-[max(24px,calc((100vw-1272px)/2))] md:pb-0 md:pt-[100px]">
        <SectionHead label="EVERY STAGE OF THE BUILD" title="One tool. Every trade." />
      </div>
      <div className="grid aspect-[2/3] grid-cols-2 grid-rows-3 md:absolute md:inset-0 md:aspect-auto md:grid-cols-3 md:grid-rows-2">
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
            className={`group relative grid grid-cols-1 content-end overflow-hidden bg-[length:300%_200%] md:bg-[length:300%_auto] ${position} p-4 md:p-6`}
            style={{ backgroundImage: `url(${tradesImage})` }}
          >
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(10,10,10,.7),rgba(10,10,10,0)_55%)] group-hover:bg-[linear-gradient(0deg,rgba(10,10,10,.75),rgba(244,224,173,.08))]" />
            <span className="relative z-[1] mb-[9px] font-mono text-[9px] text-[#f4e0ad]">0{i + 1}</span>
            <h3 className="relative z-[1] text-[19px] font-medium md:text-[26px]">{name}</h3>
          </article>
        ))}
      </div>
      <div className="absolute inset-0 z-[1] hidden bg-[linear-gradient(180deg,rgba(10,10,10,.8),rgba(10,10,10,0)_50%)] md:block" />
    </section>
  );
}
