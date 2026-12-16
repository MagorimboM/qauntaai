/*
 * founderSection.tsx
 * What it does: the "Created by" profile: photo card, a quote and story, qualification chips and a four-step journey timeline.
 * What it's for: tells visitors who built Quanta, their qualifications, the company they work under, and why the app exists.
 * Everything personal is a [placeholder] to fill in. Add the photo at /assets/landing/creator.jpg.
 */

import creatorImage from "@/assets/creator.jpg";

export default function FounderSection() {
  return (
    <>
      <section
        className="scroll-mt-[68px] md:scroll-mt-[84px] mx-auto max-w-[1320px] border-t border-[#2a2a2a] px-[18px] py-[90px] md:flex md:min-h-[calc(100svh-230px)] md:flex-col md:justify-center md:px-6 md:py-14"
        id="story"
      >
        <span className="mb-10 font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">
          CREATED BY
        </span>
        <div className="grid w-full grid-cols-1 gap-10 md:ml-[220px] md:grid-cols-[320px_1fr] md:gap-x-20">
          <article className="grid grid-cols-[46%_1fr] border border-[#2a2a2a] bg-[#1f1f1f] md:block">
            <div
              className="h-[245px] bg-cover bg-[position:center_20%] contrast-110 grayscale md:h-[220px]"
              style={{
                backgroundImage: `linear-gradient(0deg, rgba(18,18,18,.3), transparent), url(${creatorImage})`,
              }}
            />
            <div className="self-end p-6">
              <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">
                CREATOR
              </span>
              <h3 className="mb-1 mt-3 text-[25px] font-semibold">
                Mark Magorimbo
              </h3>
              <p className="text-xs text-[#bdb9ab]">
                Quantity Surveyor and Software Engineer
              </p>
            </div>
          </article>
          <div>
            <p className="mb-8 max-w-[660px] text-[25px] leading-[1.28] tracking-[-.025em] md:text-[30px]">
              “Whether a project succeeds or fails often comes down to the
              numbers a quantity surveyor gets right.”
            </p>
            <p className="max-w-[620px] text-sm leading-[1.75] text-[#bdb9ab]">
              I spent five years as a quantity surveyor, close to the things
              that decide whether a project holds together: what blows the
              budget, what blows the programme, and what only shows up once the
              money is spent. I built my own estimating template, then rebuilt
              it as Quanta with the same logic I already trusted. I am also a
              qualified software engineer, so when I think of something better,
              I can build it in.
            </p>
            <div className="mt-10 flex flex-wrap gap-2">
              {[
                "5 YEARS AS A QUANTITY SURVEYOR",
                "QUALIFIED SOFTWARE ENGINEER",
                "BUILDING QUANTA IN PUBLIC",
              ].map((q) => (
                <span
                  key={q}
                  className="border border-[#3a3935] p-3 font-mono text-[8px] text-[#f4e0ad]"
                >
                  {q}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="ml-[5px] mt-10 block border-l border-[#2a2a2a] md:ml-[220px] md:mt-12 md:grid md:grid-cols-4 md:border-l-0 md:border-t">
          {[
            [
              "2020–2023",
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
              <span className="absolute left-[-4px] top-1 size-[7px] border border-[#f4e0ad] bg-[#151515] md:left-0 md:-top-1" />
              <b className="font-mono text-[9px] font-normal text-[#f4e0ad]">
                {years}
              </b>
              <h4 className="text-sm font-medium">{milestone}</h4>
              <p className="col-start-2 mt-2 max-w-[190px] text-[11px] leading-normal text-[#bdb9ab]">
                {line}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
