/*
 * photoBand.tsx
 * What it does: a full-width site photograph with the cost headline and three gold-edged cards (time, money, delays).
 * What it's for: lets an image carry the message between the problem and how-it-works sections.
 */

import siteImage from "@/assets/quanta-site.png";
import SectionHead from "./SectionHead";
import Photo from "./Photo";
import { band, mono, wrap } from "./landingStyles";

const costs = [
  ["TIME", "Hours spent re-measuring", "Every plan change sends you back to the start of the takeoff."],
  ["MONEY", "What gets missed gets paid for", "Materials left out of the takeoff turn into late orders and extra trips to site."],
  ["DELAYS", "The job waits on the maths", "Work stalls and the schedule slips while quantities are redone."],
];

export default function PhotoBand() {
  return (
    <section className={`${band} bg-[#24221e]`}>
      <Photo src={siteImage} alt="" fallback="" className="absolute inset-0 -z-20 h-full w-full object-[62%_center]" />
      <div className="absolute inset-0 -z-10 bg-[#151515]/55" />
      <div className={wrap}>
        <SectionHead label="02 / WHAT IT COSTS YOU" title="Every re-measure costs time and money." />
        <div className="mt-9 grid gap-3 md:mt-14 md:grid-cols-3">
          {costs.map(([label, title, copy]) => (
            <article key={label} className="border border-[#f4e0ad]/75 bg-[#151515]/60 p-5 lg:p-6">
              <span className={`${mono} text-[#f4e0ad]`}>{label}</span>
              <h3 className="mt-3 text-lg font-medium text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#f2efe6]">{copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
