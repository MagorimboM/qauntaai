/*
 * hero.tsx
 * What it does: the first screen of the landing page. The headline and two calls to action sit on the left; on the
 * right, a framed floor-plan photo with the interactive sample recipe card resting on its lower-right corner.
 * On phones the card sits below the plan, overlapping its bottom edge.
 * What it's for: the main message and the two calls to action (Register, Watch it work).
 */

import { Link } from "react-router";

import RecipeCard from "./RecipeCard";
import { PlayButton } from "./LandingIcon";
import heroImage from "@/assets/quanta-hero.png";

export default function Hero() {
  return (
    <section className="relative mx-auto max-w-[1320px] px-[18px] pb-[640px] pt-[60px] md:flex md:min-h-[660px] md:items-center md:px-6 md:py-[40px]">
      <div
        className="absolute inset-x-0 bottom-[60px] h-[520px] bg-contain bg-[position:center_bottom] bg-no-repeat md:inset-y-[40px] md:left-auto md:right-6 md:h-auto md:w-[430px] md:bg-[position:right_center]"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      <div className="relative z-[2] md:w-[640px]">
        <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#8a6a1f]">
          AI-POWERED QUANTITY TAKEOFF
        </span>
        <h1 className="mb-6 mt-5 text-[47px] font-medium leading-[.98] tracking-[-.064em] text-[#151515] md:mb-7 md:mt-[26px] md:text-[length:clamp(44px,4.4vw,64px)] md:leading-[.97]">
          Measure once.
          <br />
          <em className="not-italic text-[#8a6a1f]">Quanta calculates</em>
          <br />
          everything else.
        </h1>
        <p className="max-w-[340px] text-sm leading-[1.6] text-[#5b5a55] md:max-w-[540px] md:text-base md:leading-[1.65]">
          Enter a quantity. Quanta works out everything that depends on it, so your estimate is out in minutes, not hours.
        </p>
        <p className="mt-4 text-sm font-medium text-[#8a6a1f] md:text-base">Built by a quantity surveyor.</p>
        <div className="mt-[30px] flex w-full flex-col items-stretch gap-2.5 md:mt-10 md:w-auto md:flex-row">
          <Link
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-[2px] border border-transparent bg-[#151515] px-5 font-mono text-[10px] font-medium tracking-[.08em] text-white transition-colors hover:bg-[#3a3935]"
            to="/register"
          >
            REGISTER ↗
          </Link>
          <a
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-[2px] border border-[#c9c8c2] px-5 font-mono text-[10px] font-medium tracking-[.08em] text-[#151515] transition-colors hover:border-[#151515]"
            href="#process"
          >
            <PlayButton small /> WATCH IT WORK
          </a>
        </div>
      </div>
      <div className="absolute bottom-[100px] left-[18px] z-[3] origin-bottom-left scale-[.78] md:bottom-[70px] md:left-auto md:right-[185px] md:rotate-1 md:scale-100">
        <RecipeCard />
      </div>
    </section>
  );
}
