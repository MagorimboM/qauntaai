/*
 * hero.tsx
 * What it does: the first screen of the landing page. The headline and two calls to action sit on the left; on the
 * right, a framed floor-plan photo with the interactive sample recipe card resting on its lower-right corner.
 * On phones the card sits below the plan, overlapping its bottom edge.
 * What it's for: the main message and the two calls to action (Register, Watch it work).
 */

import { Link } from "react-router";
import planImage from "@/assets/quanta-plan.png";
import RecipeCard from "./RecipeCard";
import Photo from "./Photo";
import { Arrow, PlayButton } from "./LandingIcon";
import { band, goldButton, mono, outlineButton, wrap } from "./landingStyles";

export default function Hero() {
  return (
    <section className={`${band} border-b border-[#39352c] md:min-h-[calc(93svh-72px)]`}>
      <div className={`${wrap} grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-12`}>
        <div>
          <p className={`${mono} mb-5 text-[#f4e0ad]`}>AI-POWERED QUANTITY TAKEOFF</p>
          <h1 className="text-[clamp(2.65rem,5.15vw,5rem)] leading-[0.99] font-medium tracking-[-0.068em]">
            Measure once.
            <br />
            <span className="text-[#f4e0ad]">Quanta calculates</span>
            <br />
            everything else.
          </h1>
          <p className="mt-6 text-base font-medium text-[#f2efe6]">Built by a quantity surveyor.</p>
          <p className="mt-3 max-w-[540px] text-base leading-relaxed text-[#bdb9ab]">
            Turn marked-up plans into precise material quantities. Draw it, define how it is built, and let Quanta do
            the maths.
          </p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            <Link to="/register" className={goldButton}>
              REGISTER FOR EARLY ACCESS <Arrow />
            </Link>
            <a href="#process" className={outlineButton}>
              <PlayButton small /> WATCH IT WORK
            </a>
          </div>
        </div>

        <div className="relative">
          <figure className="relative h-[340px] overflow-hidden border border-[#474031] bg-[#21201b] sm:h-[560px]">
            <Photo
              src={planImage}
              alt="Architectural floor plan drawn in pale lines on dark paper"
              className="absolute inset-0 h-full w-full object-[70%_center]"
              eager
            />
            <figcaption className={`${mono} absolute top-4 left-4 bg-[#151515] px-2 py-1 text-[#f4e0ad]`}>
              01 / FLOOR PLAN
            </figcaption>
          </figure>
          <div className="relative z-10 -mt-24 flex justify-center px-3 sm:absolute sm:right-5 sm:bottom-5 sm:mt-0 sm:px-0">
            <RecipeCard />
          </div>
        </div>
      </div>
    </section>
  );
}
