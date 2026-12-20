/*
 * siteConditions.tsx (the result section)
 * What it does: a cream band that fades into a site photo on the right, with the result headline, three benefit
 * cards and a Register button.
 * What it's for: shows what changes for the visitor once their quantities come from Quanta.
 */

import { Link } from "react-router";
import resultImage from "@/assets/quanta-result.jpg";

export default function SiteConditions() {
  return (
    <section className="relative bg-cover bg-center md:h-[min(66.67vw,calc(100svh-140px))] md:min-h-[640px]" style={{ backgroundImage: `url(${resultImage})` }}>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(21,21,21,.82),rgba(21,21,21,.55)_60%,rgba(21,21,21,.3))]" />
      <div className="relative flex flex-col justify-center gap-12 px-[18px] py-[90px] md:h-full md:gap-8 md:px-[max(24px,calc((100vw-1272px)/2))] md:py-8">
        <div>
          <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">THE RESULT</span>
          <h2 className="mt-5 max-w-[800px] text-[42px] font-medium leading-none tracking-[-.055em] text-white md:text-[length:clamp(40px,4.2vw,60px)]">
            Measure once. Never do the maths twice.
          </h2>
          <p className="mt-5 max-w-[570px] leading-[1.65] text-[#f2efe6]">
            Your quantities are done in minutes, not hours. Nothing gets missed, and site never waits on the office.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          <div className="border border-white/25 bg-[rgba(21,21,21,.72)] p-5 md:p-7">
            <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">
              01
            </span>
            <strong className="mb-1.5 mt-3 block text-xl text-white">
              Quantities in minutes
            </strong>
            <small className="text-sm leading-[1.6] text-[#e4dfd0]">
              Hours of calculating the dependencies become minutes, so your estimate goes out sooner and you spend your time on the problems that win the job.
            </small>
          </div>
          <div className="border border-white/25 bg-[rgba(21,21,21,.72)] p-5 md:p-7">
            <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">
              02
            </span>
            <strong className="mb-1.5 mt-3 block text-xl text-white">
              Nothing missed
            </strong>
            <small className="text-sm leading-[1.6] text-[#e4dfd0]">
              Every dependency is in the list, and the spec's details are one question away, so there's nothing to pay for later.
            </small>
          </div>
          <div className="border border-white/25 bg-[rgba(21,21,21,.72)] p-5 md:p-7">
            <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">
              03
            </span>
            <strong className="mb-1.5 mt-3 block text-xl text-white">
              No waiting on site
            </strong>
            <small className="text-sm leading-[1.6] text-[#e4dfd0]">
              Supervisors enter the quantity and get the full list on the spot, so crews keep working and your margin stays where it should be.
            </small>
          </div>
        </div>
        <div>
          <Link
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-[2px] border border-transparent bg-white px-5 font-mono text-[10px] font-medium tracking-[.08em] text-[#151515] transition-colors hover:bg-[#f4e0ad]"
            to="/register"
          >
            REGISTER ↗
          </Link>
        </div>
      </div>
    </section>
  );
}
