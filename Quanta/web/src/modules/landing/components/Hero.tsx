/*
 * hero.tsx
 * What it does: the first screen of the landing page. A faint house floor plan sits behind the headline,
 * with a sample recipe card floating on the right.
 * What it's for: the main message and the two calls to action (Register, Watch it work).
 */

import RecipeCard from "./RecipeCard";
import { PlayButton } from "./LandingIcon";
import planImage from "@/assets/quanta-plan.png";
import { Link } from "react-router";

export default function Hero() {
  return (
    <section className="relative mx-auto block min-h-[900px] max-w-[1320px] overflow-hidden border-b border-[#2a2a2a] px-[18px] pt-[86px] md:flex md:min-h-[640px] md:items-center md:px-6 md:pt-0">
      <div className="absolute -left-[120px] -right-[220px] bottom-0 top-[210px] bg-cover bg-[position:60%_center] bg-no-repeat md:inset-0 md:bg-[position:right_center]" style={{ backgroundImage: `url(${planImage})` }} />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#151515_0%,rgba(21,21,21,.92)_40%,rgba(21,21,21,.35)_69%,#151515_100%)] md:bg-[linear-gradient(90deg,#151515_5%,rgba(21,21,21,.96)_33%,rgba(21,21,21,.25)_70%,rgba(21,21,21,.08)_100%),linear-gradient(0deg,#151515,transparent_22%,transparent_82%,rgba(21,21,21,.65))]" />
      <div className="relative z-[2] md:w-[720px] md:pb-[38px]">
        <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">
          AI-POWERED QUANTITY TAKEOFF
        </span>
        <h1 className="mb-6 mt-5 text-[47px] font-medium leading-[.98] tracking-[-.064em] md:mb-7 md:mt-[26px] md:text-[length:clamp(58px,5.65vw,82px)] md:leading-[.97]">
          Measure once.
          <br />
          <em className="not-italic text-[#f4e0ad]">Quanta calculates</em>
          <br />
          everything else.
        </h1>
        <p className="-mt-2 mb-5 text-sm font-medium text-[#f4e0ad] md:mb-6 md:text-base">Built by a quantity surveyor.</p>
        <p className="max-w-[340px] text-sm leading-[1.6] text-[#bdb9ab] md:max-w-[540px] md:text-base md:leading-[1.65]">
          Turn marked-up plans into precise material quantities. Draw it, define how it is built, and let Quanta do the maths.
        </p>
        <div className="mt-[30px] flex w-full flex-col items-stretch gap-2.5 md:mt-10 md:w-auto md:flex-row">
          <Link
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-[2px] border border-transparent bg-[#f4e0ad] px-5 font-mono text-[10px] font-medium tracking-[.08em] text-[#181713] transition-colors hover:bg-[#fff0c9]"
            to="/register"
          >
            REGISTER ↗
          </Link>
          <a
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-[2px] border border-[#4a4842] px-5 font-mono text-[10px] font-medium tracking-[.08em] text-[#f2efe6] transition-colors hover:border-[#f4e0ad] hover:text-[#f4e0ad]"
            href="#process"
          >
            <PlayButton small /> WATCH IT WORK
          </a>
        </div>
      </div>
      <div className="absolute right-[14px] top-[530px] z-[3] origin-top-right scale-[.78] md:right-[38px] md:top-[40px] md:rotate-1 md:scale-100">
        <RecipeCard />
      </div>
      <div className="absolute bottom-7 right-6 hidden gap-[34px] font-mono text-[10px] text-[#777369] md:flex">
        <span>01 / DRAW</span>
        <span>02 / DEFINE</span>
        <span>03 / QUANTIFY</span>
      </div>
    </section>
  );
}