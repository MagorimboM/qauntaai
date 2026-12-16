/*
 * siteConditions.tsx
 * What it does: two footing drawings (firm ground, soft ground) side by side with a recipe card between them.
 * What it's for: shows that changing the site condition changes the whole material recipe, not just one number.
 * Dimensions and quantities are [placeholders] to be filled with real values.
 */

import SectionHead from "./SectionHead";
import resultImage from "@/assets/quanta-result.jpg";
import { Link } from "react-router";

export default function SiteConditions() {
  return (
    <>
      <section
        className="relative bg-cover bg-center md:min-h-[calc(100svh-230px)] md:bg-[position:center_25%]"
        style={{ backgroundImage: `url(${resultImage})` }}
      >
        <div className="absolute inset-0 bg-[linear-gradient(rgba(21,21,21,.6),rgba(21,21,21,.6))] md:bg-[radial-gradient(ellipse_48%_30%_at_32%_36%,rgba(21,21,21,.85),rgba(21,21,21,0))]" />
        <div className="relative flex flex-col justify-center gap-12 md:min-h-[calc(100svh-230px)] px-[18px] py-[90px] md:px-[max(24px,calc((100vw-1272px)/2))] md:py-12">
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
          <div className="md:ml-[220px]">
            <Link
              className="inline-flex min-h-12 items-center justify-center gap-3 rounded-[2px] border border-transparent bg-[#f4e0ad] px-5 font-mono text-[10px] font-medium tracking-[.08em] text-[#181713] transition-colors hover:bg-[#fff0c9]"
              to="/register"
            >
              REGISTER ↗
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}