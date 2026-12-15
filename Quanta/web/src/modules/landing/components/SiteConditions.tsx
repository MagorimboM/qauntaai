/*
 * siteConditions.tsx
 * What it does: two footing drawings (firm ground, soft ground) side by side with a recipe card between them.
 * What it's for: shows that changing the site condition changes the whole material recipe, not just one number.
 * Dimensions and quantities are [placeholders] to be filled with real values.
 */

import RecipeCard from "./RecipeCard";
import SectionHead from "./SectionHead";
import footingsImage from "@/assets/quanta-footings.png";
import resultImage from "@/assets/quanta-result.jpg";

export default function SiteConditions() {
  return (
    <>
      <section
        className="relative bg-cover bg-center md:aspect-[3/2]"
        style={{ backgroundImage: `url(${resultImage})` }}
      >
        <div className="absolute inset-0 bg-[linear-gradient(rgba(21,21,21,.6),rgba(21,21,21,.6))] md:bg-[radial-gradient(ellipse_48%_30%_at_32%_36%,rgba(21,21,21,.85),rgba(21,21,21,0))]" />
        <div className="relative flex h-full flex-col justify-center gap-12 px-[18px] py-[90px] md:px-[max(24px,calc((100vw-1272px)/2))] md:py-12">
          <div className="[&_p]:text-[#f2efe6]">
            <SectionHead
              label="THE RESULT"
              title="Measure once. Never do the maths twice."
              copy="Your quantities are done in minutes, not hours. You price and order sooner, and nothing gets missed."
            />
          </div>
          <div className="grid grid-cols-1 gap-3.5 md:ml-[220px] md:grid-cols-3">
            <div className="border border-[#2a2a2a] bg-[#1f1f1f] p-5 md:p-7">
              <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">
                01
              </span>
              <strong className="mb-1.5 mt-3 block text-xl">
                Quantities in minutes
              </strong>
              <small className="text-[#bdb9ab]">
                Hours of takeoff become minutes, so you can price the job while
                it is still open.
              </small>
            </div>
            <div className="border border-[#2a2a2a] bg-[#1f1f1f] p-5 md:p-7">
              <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">
                02
              </span>
              <strong className="mb-1.5 mt-3 block text-xl">
                Start sooner
              </strong>
              <small className="text-[#bdb9ab]">
                Quantities ready early means quotes out earlier and jobs started
                sooner.
              </small>
            </div>
            <div className="border border-[#2a2a2a] bg-[#1f1f1f] p-5 md:p-7">
              <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">
                03
              </span>
              <strong className="mb-1.5 mt-3 block text-xl">
                Order exactly what you need
              </strong>
              <small className="text-[#bdb9ab]">
                Nothing missed and nothing re-measured, so no surprise orders on
                site.
              </small>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[1320px] border-t border-[#2a2a2a] px-[18px] py-[90px] md:px-6 md:py-[100px]">
        <div className="relative grid grid-cols-1 gap-3.5 md:ml-[220px] md:grid-cols-2">
          <div className="min-h-[370px] border border-[#2a2a2a] bg-[#1f1f1f] p-5 md:min-h-[420px] md:p-7">
            <div className="grid">
              <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">
                VARIANT A
              </span>
              <strong className="mb-1.5 mt-3 text-xl">Firm ground</strong>
              <small className="text-[#bdb9ab]">[footing size]</small>
            </div>
            <div
              className="mb-[18px] mt-5 h-[225px] bg-[length:200%_auto] bg-no-repeat bg-[position:0%_37%] shadow-[0_10px_30px_rgba(0,0,0,.32)] brightness-[.82] contrast-[1.08] sepia-[.08] md:h-[320px]"
              style={{ backgroundImage: `url(${footingsImage})` }}
            />
            <b className="font-mono text-[25px] font-medium">
              [qty] m³ <small className="ml-1 text-[9px]">CONCRETE</small>
            </b>
          </div>
          <div className="min-h-[370px] border border-[#2a2a2a] bg-[#1f1f1f] p-5 md:min-h-[420px] md:p-7">
            <div className="grid">
              <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">
                VARIANT B
              </span>
              <strong className="mb-1.5 mt-3 text-xl">Soft ground</strong>
              <small className="text-[#bdb9ab]">[footing size]</small>
            </div>
            <div
              className="mb-[18px] mt-5 h-[225px] bg-[length:200%_auto] bg-no-repeat bg-[position:100%_37%] shadow-[0_10px_30px_rgba(0,0,0,.32)] brightness-[.82] contrast-[1.08] sepia-[.08] md:h-[320px]"
              style={{ backgroundImage: `url(${footingsImage})` }}
            />
            <b className="font-mono text-[25px] font-medium">
              [qty] m³ <small className="ml-1 text-[9px]">CONCRETE</small>
            </b>
          </div>
          <div className="md:absolute md:left-[calc(50%-165px)] md:top-[85px] md:z-[2]">
            <RecipeCard small />
          </div>
        </div>
        <div className="mt-12 md:ml-[220px]">
          <a
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-[2px] border border-transparent bg-[#f4e0ad] px-5 font-mono text-[10px] font-medium tracking-[.08em] text-[#181713] transition-colors hover:bg-[#fff0c9]"
            href="/register"
          >
            REGISTER ↗
          </a>
        </div>
      </section>
    </>
  );
}
