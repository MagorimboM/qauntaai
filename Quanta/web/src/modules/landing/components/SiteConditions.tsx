/*
 * siteConditions.tsx (the result section)
 * What it does: a cream band that fades into a site photo on the right, with the result headline, three benefit
 * cards and a Register button.
 * What it's for: shows what changes for the visitor once their quantities come from Quanta.
 */

import { Link } from "react-router";
import resultImage from "@/assets/quanta-result.jpg";
import SectionHead from "./SectionHead";
import Photo from "./Photo";
import { Arrow } from "./LandingIcon";
import { band, darkButton, mono, wrap } from "./landingStyles";

const benefits = [
  ["01", "Quantities in minutes", "Hours of takeoff become minutes, so you can price the job while it is still open."],
  ["02", "Start sooner", "Quantities ready early means quotes out earlier and jobs started sooner."],
  ["03", "Order exactly what you need", "Nothing missed and nothing re-measured, so no surprise orders on site."],
];

export default function SiteConditions() {
  return (
    <section className={`${band} bg-[#f4efe4] text-[#151515]`}>
      <Photo src={resultImage} alt="" fallback="" className="absolute inset-0 -z-20 h-full w-full object-[65%_center]" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#f4efe4]/95 via-[#f4efe4]/85 to-[#f4efe4]/40 md:via-[#f4efe4]/70 md:to-transparent" />
      <div className={wrap}>
        <SectionHead
          light
          label="04 / THE RESULT"
          title="Measure once. Never do the maths twice."
          copy="Your quantities are done in minutes, not hours. You price and order sooner, and nothing gets missed."
        />
        <div className="mt-9 grid max-w-[880px] gap-2 sm:grid-cols-3">
          {benefits.map(([n, title, copy]) => (
            <article key={n} className="border border-[#a89a79] bg-[#f4efe4]/95 p-4 lg:p-5">
              <p className={`${mono} text-[#735c25]`}>
                <span aria-hidden="true" className="mr-2">✓</span>
                {n}
              </p>
              <h3 className="mt-2 text-base font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#514d43]">{copy}</p>
            </article>
          ))}
        </div>
        <div className="mt-8">
          <Link to="/register" className={darkButton}>
            REGISTER <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
