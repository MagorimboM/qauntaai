/*
 * founderSection.tsx
 * What it does: the "Created by" section: a portrait card, the quote and story, qualification chips, and a
 * four-step journey timeline across the bottom.
 * What it's for: tells visitors who built Quanta, their qualifications, and why the app exists.
 * The photo is /assets/creator.jpg; if it is missing the card shows the initials instead.
 */

import creatorImage from "@/assets/creator.jpg";
import Photo from "./Photo";
import { anchor, band, mono, wrap } from "./landingStyles";

const qualifications = ["5 YEARS AS A QUANTITY SURVEYOR", "QUALIFIED SOFTWARE ENGINEER", "BUILDING QUANTA IN PUBLIC"];

const journey = [
  ["2020–2023", "Quantity surveyor", "On projects where the quantities decide the outcome."],
  [
    "2023–present",
    "Software engineer",
    "Qualified in software engineering, building with React, TypeScript, NestJS and PostgreSQL.",
  ],
  ["2023–2025", "My own template", "An estimating template built my way, with logic I trusted."],
  ["2026–present", "Quanta", "The template rebuilt as an app that evolves as I do. Built in public."],
];

export default function FounderSection() {
  return (
    <section id="story" className={`${band} ${anchor} bg-[#1f1f1f]`}>
      <div className={wrap}>
        <div className="grid items-center gap-8 md:grid-cols-[.65fr_1fr] lg:gap-16">
          <figure className="border border-[#514b3d] bg-[#26241f]">
            <Photo
              src={creatorImage}
              alt="Portrait of Mark Magorimbo"
              fallback="MM"
              className="aspect-[4/4.5] w-full object-[center_20%] grayscale contrast-110"
            />
            <figcaption className="border-t border-[#514b3d] p-4 sm:p-5">
              <p className={`${mono} text-[#f4e0ad]`}>CREATOR</p>
              <h3 className="mt-2 text-lg font-medium">Mark Magorimbo</h3>
              <p className="mt-1 text-sm text-[#bdb9ab]">Quantity Surveyor and Software Engineer</p>
            </figcaption>
          </figure>

          <div>
            <h2 className={`${mono} mb-5 text-[#f4e0ad]`}>07 / CREATED BY</h2>
            <blockquote className="max-w-[760px] text-[clamp(1.65rem,3.3vw,3rem)] leading-[1.12] tracking-[-0.04em]">
              “Whether a project succeeds or fails often comes down to the numbers a quantity surveyor gets right.”
            </blockquote>
            <p className="mt-5 max-w-[60ch] text-sm leading-relaxed text-[#bdb9ab]">
              I spent five years as a quantity surveyor, close to the things that decide whether a project holds
              together: what blows the budget, what blows the programme, and what only shows up once the money is
              spent. I built my own estimating template, then rebuilt it as Quanta with the same logic I already
              trusted. I am also a qualified software engineer, so when I think of something better, I can build it in.
            </p>
            <ul className="mt-7 flex flex-wrap gap-2">
              {qualifications.map((q) => (
                <li key={q} className={`${mono} border border-[#f4e0ad]/50 px-3 py-2 text-[#f4e0ad]`}>
                  {q}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <ol className="mt-10 grid grid-cols-2 border-t border-[#645c49] md:mt-14 md:grid-cols-4">
          {journey.map(([years, milestone, line]) => (
            <li key={milestone} className="border-b border-[#645c49] py-4 pr-3 md:border-b-0">
              <p className={`${mono} text-[#f4e0ad]`}>{years.toUpperCase()}</p>
              <p className="mt-2 text-sm font-medium">{milestone}</p>
              <p className="mt-1 text-sm leading-relaxed text-[#bdb9ab]">{line}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
