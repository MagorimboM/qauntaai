/*
 * howItWorks.tsx
 * What it does: three numbered steps (measure the plan, apply your recipe, view the bill of quantities) on a cream band,
 * each above a mock-up of the app screen for that step. The recipe in step 2 drives the table in step 3.
 * What it's for: explains the product flow from plan to bill of quantities.
 */

import { useCallback, useState } from "react";
import { Link } from "react-router";
import ProductFrame from "@/modules/landing/components/ProductFrame";
import SectionHead from "./SectionHead";
import { Arrow } from "./LandingIcon";
import { anchor, band, darkButton, mono, wrap } from "./landingStyles";

const steps = [
  ["01", "Measure it from your plans", "Take your measurement straight off your plans: walls, roofs, slabs or earthworks."],
  [
    "02",
    "Punch in your quantity",
    "Using the recipe you created, punch in your quantity. Every material in the recipe is worked out for you.",
  ],
  [
    "03",
    "View your bill of quantities",
    "See the breakdown of every quantity, material by material, ready to review and export.",
  ],
];

export default function HowItWorks() {
  const [shown, setShown] = useState({ area: 40.8, rate: 60 });
  const onShownChange = useCallback((area: number, rate: number) => setShown({ area, rate }), []);

  return (
    <section id="process" className={`${band} ${anchor} bg-[#f4efe4] text-[#151515]`}>
      <div className={wrap}>
        <SectionHead
          light
          label="03 / THE SOLUTION"
          title="Enter it once. Quanta calculates the rest."
          copy="No more manually calculating every piece of the wall. Enter it once and Quanta calculates the rest of that wall."
        />
        <div className="mt-10 grid gap-12 md:mt-14 md:grid-cols-3 md:gap-5 lg:gap-6">
          {steps.map(([n, title, copy], i) => (
            <article key={n} className="flex min-w-0 flex-col border-t border-[#b7ab94] pt-4">
              <div className="flex-1 pb-5">
                <p className={`${mono} text-[#735c25]`}>STEP {n}</p>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#514d43]">{copy}</p>
                {i === 1 && (
                  <p className="mt-3 flex items-center gap-3 text-sm font-medium text-[#735c25]">
                    Go ahead, enter a number in the recipe box.
                    <span
                      aria-hidden="true"
                      className="h-0 w-0 shrink-0 animate-bounce border-x-[7px] border-t-[10px] border-x-transparent border-t-[#735c25]"
                    />
                  </p>
                )}
              </div>
              <ProductFrame step={i + 1} large shown={shown} onShownChange={onShownChange} />
            </article>
          ))}
        </div>
        <div className="mt-10">
          <Link to="/register" className={darkButton}>
            REGISTER <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
