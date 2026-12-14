/*
 * problemSection.tsx
 * What it does: three short statements of the problem Quanta solves.
 * What it's for: sets up why a builder or estimator would want the product, before the photo band and how-it-works.
 */

import SectionHead from "./SectionHead";
import deskImage from "@/assets/quanta-desk.png";

export default function ProblemSection() {
  return (
    <section className="relative border-t border-[#2a2a2a] bg-cover bg-center px-[18px] py-[90px] md:px-[max(24px,calc((100vw-1272px)/2))] md:py-[100px]" style={{ backgroundImage: `url(${deskImage})` }}>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(21,21,21,.88),rgba(21,21,21,.62))]" />
      <div className="relative mb-[50px] md:mb-[76px]">
        <SectionHead label="THE PROBLEM" title="The plan changes. The maths starts again." />
      </div>
      <div className="relative grid grid-cols-1 md:ml-[220px] md:grid-cols-3">
        {[
          ["01", "Quantifying by hand takes hours", "Working out every material for every part of a build by hand is slow. One element can eat an hour, and the rest of the building is still waiting."],
          ["02", "What gets missed gets paid for on site", "No one remembers everything. When something is left out of the takeoff, materials arrive late, work stalls, the rest of the schedule slips, and you pay to bring tradies back."],
          ["03", "Every change means starting over", "When the design changes, even a little, the whole calculation has to be redone. You spend the same hours again, and the work never ends."],
        ].map(([n, t, c]) => (
          <article
            className="grid grid-cols-[40px_1fr] border-t border-[#4a4842] py-[25px] md:block md:min-h-[210px] md:border-l md:border-t-0 md:px-8 md:pb-[18px] md:pt-0"
            key={n}
          >
            <span className="font-mono text-base font-medium text-[#f4e0ad]">{n}</span>
            <h3 className="mb-2.5 max-w-[260px] text-[22px] leading-[1.18] md:mb-4 md:mt-12 md:text-[25px]">{t}</h3>
            <p className="col-start-2 text-sm leading-[1.65] text-[#e4dfd2] md:text-[15px] md:col-start-auto">{c}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
