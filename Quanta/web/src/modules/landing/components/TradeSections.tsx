/*
 * tradesSection.tsx
 * What it does: the heading on the left and a grid of six square photo tiles on the right, one per trade
 * (masonry, concrete, roofing, framing, earthworks, finishes). Each tile shows one sixth of /assets/quanta-trades.png.
 * What it's for: lets photography show that Quanta covers every stage of a build.
 */

import tradesImage from "@/assets/quanta-trades.png";
import SectionHead from "./SectionHead";
import { anchor, band, mono, wrap } from "./landingStyles";

const trades = [
  ["Masonry", "bg-[position:0%_0%]"],
  ["Concrete", "bg-[position:50%_0%]"],
  ["Roofing", "bg-[position:100%_0%]"],
  ["Framing", "bg-[position:0%_100%]"],
  ["Earthworks", "bg-[position:50%_100%]"],
  ["Finishes", "bg-[position:100%_100%]"],
];

export default function TradesSection() {
  return (
    <section id="trades" className={`${band} ${anchor} bg-[#1b1b1b]`}>
      <div className={`${wrap} grid items-center gap-9 lg:grid-cols-[.7fr_1fr] lg:gap-14`}>
        <SectionHead label="05 / EVERY STAGE OF THE BUILD" title="One tool. Every trade." />
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {trades.map(([name, position], i) => (
            <li
              key={name}
              className={`group relative isolate flex aspect-square items-end overflow-hidden border border-[#4d4940] bg-[#252525] bg-[length:300%_200%] ${position}`}
              style={{ backgroundImage: `url(${tradesImage})` }}
            >
              <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/10 to-transparent transition-colors group-hover:via-black/25" />
              <div className="p-3 sm:p-4">
                <span className={`${mono} block text-[#f4e0ad]`}>0{i + 1}</span>
                <span className="mt-1 block text-base font-medium sm:text-lg">{name}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
