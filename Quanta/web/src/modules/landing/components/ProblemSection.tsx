/*
 * problemSection.tsx
 * What it does: three short statements of the problem Quanta solves, in a bordered three-column strip over a desk photo.
 * What it's for: sets up why a builder or estimator would want the product, before the cost band and how-it-works.
 */

import deskImage from "@/assets/quanta-desk.png";
import SectionHead from "./SectionHead";
import Photo from "./Photo";
import { band, mono, wrap } from "./landingStyles";

const problems = [
  [
    "01",
    "Quantifying by hand takes hours",
    "Working out every material for every part of a build by hand is slow. One element can eat an hour, and the rest of the building is still waiting.",
  ],
  [
    "02",
    "What gets missed gets paid for on site",
    "No one remembers everything. When something is left out of the takeoff, materials arrive late, work stalls, the rest of the schedule slips, and you pay to bring tradies back.",
  ],
  [
    "03",
    "Every change means starting over",
    "When the design changes, even a little, the whole calculation has to be redone. You spend the same hours again, and the work never ends.",
  ],
];

export default function ProblemSection() {
  return (
    <section className={`${band} border-b border-white/15 bg-[#26231e]`}>
      <Photo src={deskImage} alt="" fallback="" className="absolute inset-0 -z-20 h-full w-full" />
      <div className="absolute inset-0 -z-10 bg-[#151515]/70" />
      <div className={wrap}>
        <SectionHead label="01 / THE PROBLEM" title="The plan changes. The maths starts again." />
        <div className="mt-10 grid border-y border-white/40 md:mt-16 md:grid-cols-3">
          {problems.map(([n, title, copy]) => (
            <article
              key={n}
              className="border-b border-white/40 bg-[#151515]/40 p-5 last:border-b-0 md:border-r md:border-b-0 md:p-7 md:last:border-r-0"
            >
              <span className={`${mono} text-[#f4e0ad]`}>{n}</span>
              <h3 className="mt-2 text-xl font-medium">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#f2efe6]">{copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
