/*
 * founderSection.tsx
 * What it does: the "Created by" section: a portrait card, the quote and story, qualification chips, and a
 * four-step journey timeline across the bottom.
 * What it's for: tells visitors who built Quanta, their qualifications, and why the app exists.
 * The photo is /assets/creator.jpg; if it is missing the card shows the initials instead.
 */

import creatorImage from "@/assets/creator.jpg";

export default function FounderSection() {
  return (
    <section
      className="scroll-mt-[68px] border-t border-[#e3e3e0] md:scroll-mt-[84px]"
      id="story"
    >
      <div className="mx-auto max-w-[1320px] px-[18px] py-[90px] md:px-6 md:py-12">
        <span className="mb-8 block font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#8a6a1f]">
          CREATED BY
        </span>
        <div className="grid grid-cols-1 gap-10 md:ml-[220px] md:grid-cols-[320px_1fr] md:gap-x-20">
          <article className="self-start border border-[#d9d8d2] bg-white">
            <img className="block h-auto w-full contrast-110 grayscale" src={creatorImage} alt="Mark Magorimbo" />
            <div className="p-6">
              <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#8a6a1f]">
                CREATOR
              </span>
              <h3 className="mb-1 mt-3 text-[25px] font-semibold text-[#151515]">
                Mark Magorimbo
              </h3>
              <p className="text-xs text-[#5b5a55]">
                Quantity Surveyor and Software Engineer
              </p>
            </div>
          </article>
          <div>
            <h2 className="mb-6 text-[42px] font-medium leading-none tracking-[-.055em] text-[#151515] md:text-[44px]">
              I've lived this.
            </h2>
            <p className="mb-6 max-w-[660px] text-[25px] leading-[1.28] tracking-[-.025em] text-[#151515] md:text-[26px]">
              “Every missed item is a late delivery and a lost afternoon. I got
              tired of paying for it.”
            </p>
            <p className="max-w-[620px] text-sm leading-[1.75] text-[#5b5a55]">
              I spent four years as a quantity surveyor, close to the things
              that decide whether a project holds together: what blows the
              budget, what blows the programme, and what only shows up once the
              money is spent. Whether a project succeeds or fails often comes
              down to the numbers, and I know what the old way costs:
              recalculating every dependency by hand, and the calls from site
              that start with "do you need sand and cement too?". So I built my
              own estimating template, then rebuilt it as Quanta with the same
              logic I already trusted. I'm also a qualified software engineer,
              so when I think of something better, I can build it in.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {[
                "4 YEARS AS A QUANTITY SURVEYOR",
                "QUALIFIED SOFTWARE ENGINEER",
                "BUILDING QUANTA IN PUBLIC",
              ].map((q) => (
                <span
                  key={q}
                  className="border border-[#c9c8c2] p-3 font-mono text-[8px] text-[#8a6a1f]"
                >
                  {q}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="ml-[5px] mt-10 block border-l border-[#d9d8d2] md:ml-[220px] md:mt-10 md:grid md:grid-cols-4 md:border-l-0 md:border-t">
          {[
            [
              "2020–2024",
              "Quantity surveyor",
              "On projects where the quantities decide the outcome.",
            ],
            [
              "2023–PRESENT",
              "Software engineer",
              "Qualified in software engineering, building with React, TypeScript, NestJS and PostgreSQL.",
            ],
            [
              "2023–2025",
              "My own template",
              "An estimating template built my way, with logic I trusted.",
            ],
            [
              "2026–PRESENT",
              "Quanta",
              "The template rebuilt as an app that evolves as I do. Built in public.",
            ],
          ].map(([years, milestone, line]) => (
            <div
              key={milestone}
              className="relative grid grid-cols-[88px_1fr] pb-10 pl-[25px] md:grid-cols-[88px_1fr] md:pb-0 md:pl-0 md:pr-6 md:pt-8"
            >
              <span className="absolute left-[-4px] top-1 size-[7px] border border-[#8a6a1f] bg-white md:left-0 md:-top-1" />
              <b className="font-mono text-[9px] font-normal text-[#8a6a1f]">
                {years}
              </b>
              <h4 className="text-sm font-medium text-[#151515]">{milestone}</h4>
              <p className="col-start-2 mt-2 max-w-[190px] text-[11px] leading-normal text-[#5b5a55]">
                {line}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-8 md:ml-[220px]">
          <a
            className="font-mono text-[10px] font-medium tracking-[.08em] text-[#151515] underline underline-offset-4 hover:text-[#8a6a1f]"
            href="https://www.linkedin.com/in/mark-magorimbo-645065212"
            target="_blank"
            rel="noreferrer"
          >
            READ MY FULL STORY ON LINKEDIN →
          </a>
        </div>
      </div>
    </section>
  );
}
