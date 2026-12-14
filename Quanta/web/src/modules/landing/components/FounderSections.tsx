/*
 * founderSection.tsx
 * What it does: the "Created by" profile: photo card, a quote and story, qualification chips and a four-step journey timeline.
 * What it's for: tells visitors who built Quanta, their qualifications, the company they work under, and why the app exists.
 * Everything personal is a [placeholder] to fill in. Add the photo at /assets/landing/creator.jpg.
 */

import SectionHead from "./SectionHead";
import creatorImage from "@/assets/creator.jpg";


export default function FounderSection() {
  return (
    <section className="scroll-mt-[68px] md:scroll-mt-[84px] mx-auto max-w-[1320px] border-t border-[#2a2a2a] px-[18px] py-[90px] md:px-6 md:py-[100px]" id="story">
      <div className="mb-[50px] md:mb-[76px]">
        <SectionHead label="CREATED BY" title="Built from inside the industry." />
      </div>
      <div className="grid grid-cols-1 gap-10 md:ml-[220px] md:grid-cols-[320px_1fr] md:gap-x-20 md:gap-y-[60px]">
        <article className="grid grid-cols-[46%_1fr] border border-[#2a2a2a] bg-[#1f1f1f] md:block">
          <div className="h-[245px] bg-cover bg-[position:center_20%] contrast-110 grayscale md:h-[340px]" style={{ backgroundImage: `linear-gradient(0deg, rgba(18,18,18,.3), transparent), url(${creatorImage})` }} />
          <div className="self-end p-6">
            <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">CREATOR</span>
            <h3 className="mb-1 mt-3 text-[25px] font-semibold">[Your name]</h3>
            <p className="text-xs text-[#bdb9ab]">[Your title], [Company]</p>
          </div>
        </article>
        <div>
          <p className="mb-8 max-w-[660px] text-[25px] leading-[1.28] tracking-[-.025em] md:text-[30px]">
            “[Your quote about why you built Quanta]”
          </p>
          <p className="max-w-[620px] text-sm leading-[1.75] text-[#bdb9ab]">
            [A short paragraph about your background and the gap Quanta fills.]
          </p>
          <div className="mt-10 flex flex-wrap gap-2">
            {["[QUALIFICATION 1]", "[QUALIFICATION 2]", "[QUALIFICATION 3]"].map((q) => (
              <span key={q} className="border border-[#3a3935] p-3 font-mono text-[8px] text-[#f4e0ad]">
                {q}
              </span>
            ))}
          </div>
        </div>
        <div className="ml-[5px] mt-5 block border-l border-[#2a2a2a] md:col-span-2 md:ml-0 md:grid md:grid-cols-4 md:border-l-0 md:border-t">
          {["01", "02", "03", "04"].map((n) => (
            <div
              key={n}
              className="relative grid grid-cols-[55px_1fr] pb-10 pl-[25px] md:grid-cols-[48px_1fr] md:pb-0 md:pl-0 md:pr-6 md:pt-8"
            >
              <span className="absolute left-[-4px] top-1 size-[7px] border border-[#f4e0ad] bg-[#151515] md:left-0 md:-top-1" />
              <b className="font-mono text-[9px] font-normal text-[#f4e0ad]">[YEAR]</b>
              <h4 className="text-sm font-medium">[Milestone {n}]</h4>
              <p className="col-start-2 mt-2 max-w-[170px] text-[11px] leading-normal text-[#bdb9ab]">[A line about this step.]</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
