/*
 * tradesSection.tsx
 * What it does: the heading on the left and a grid of six square photo tiles on the right, one per trade
 * (masonry, concrete, roofing, framing, earthworks, finishes). Each tile shows one sixth of /assets/quanta-trades.png.
 * What it's for: lets photography show that Quanta covers every stage of a build.
 */

import tradesImage from "@/assets/quanta-trades.png";

export default function TradesSection() {
  return (
    <section className="scroll-mt-[68px] relative md:scroll-mt-[84px] md:h-[min(66.67vw,calc(100svh-140px))] md:min-h-[560px]" id="trades">
      <div className="absolute inset-0 hidden bg-cover bg-center md:block" style={{ backgroundImage: `url(${tradesImage})` }} />
      <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(10,10,10,.8),rgba(10,10,10,.35)_45%,rgba(10,10,10,0)_70%)] md:block" />
      <div className="relative z-[2] px-[18px] pb-10 pt-[90px] md:px-[max(24px,calc((100vw-1272px)/2))] md:pb-0 md:pt-[70px]">
        <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">
          EVERY STAGE OF THE BUILD
        </span>
        <h2 className="mt-[18px] max-w-[440px] text-[42px] font-medium leading-none tracking-[-.055em] text-white md:mt-6 md:text-[length:clamp(42px,4.7vw,68px)]">
          One tool.
          <br />
          Every trade.
        </h2>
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
            className="relative grid grid-cols-1 content-end overflow-hidden p-4 md:p-6"
          >
            <div className={`absolute inset-0 bg-[length:300%_200%] md:hidden ${position}`} style={{ backgroundImage: `url(${tradesImage})` }} />
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(10,10,10,.7),rgba(10,10,10,0)_55%)]" />
            <span className="relative z-[1] mb-[9px] font-mono text-[9px] text-[#f4e0ad]">0{i + 1}</span>
            <h3 className="relative z-[1] text-[19px] font-medium text-white md:text-[26px]">{name}</h3>
          </article>
        ))}
      </div>
    </section>
  );
}
