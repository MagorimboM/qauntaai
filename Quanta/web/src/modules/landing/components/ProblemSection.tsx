/*
 * problemSection.tsx
 * What it does: three short statements of the problem Quanta solves, in a bordered three-column strip over a desk photo.
 * What it's for: sets up why a builder or estimator would want the product, before the cost band and how-it-works.
 */


import SectionHead from "./SectionHead";


export default function ProblemSection() {
  return (
    <section className="border-t border-[#e3e3e0]">
      <div className="mx-auto max-w-[1320px] px-[18px] py-[90px] md:px-6 md:py-14">
        <div className="mb-[50px] md:mb-[52px]">
          <SectionHead label="THE PROBLEM" title="The plan changes. The maths starts again." />
        </div>
        <div className="grid grid-cols-1 md:ml-[220px] md:grid-cols-3">
          {[
            ["01", "What gets missed gets paid for on site", "No one remembers everything all the time. When something is left out of the takeoff, materials arrive late, work stalls, the rest of the schedule slips, and you pay from your margins to bring tradies back or recover the time lost on site."],
            ["02", "Every change means spending hours calculating the dependencies", "For example, lengthen a wall. The bricks change, and so do the mortar, the ties and the damp-proof course. Each one is worked out by hand, one by one, and every change starts the list again."],
            ["03", "Site waits on the office", "The supervisor can't move until someone in the office predicts the quantities and organises the delivery. Every handoff is a chance for a delay."],
          ].map(([n, t, c]) => (
            <article
              className="grid grid-cols-[40px_1fr] border-t border-[#c9c8c2] py-[25px] md:block md:min-h-[210px] md:border-l md:border-t-0 md:px-8 md:pb-[18px] md:pt-0"
              key={n}
            >
              <span className="font-mono text-base font-medium text-[#8a6a1f]">{n}</span>
              <h3 className="mb-2.5 max-w-[280px] text-[22px] leading-[1.18] text-[#151515] md:mb-4 md:mt-12 md:text-[25px]">{t}</h3>
              <p className="col-start-2 text-sm leading-[1.65] text-[#5b5a55] md:text-[15px] md:col-start-auto">{c}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
