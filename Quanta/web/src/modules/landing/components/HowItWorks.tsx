/*
 * howItWorks.tsx
 * What it does: three numbered steps (measure the plan, apply your recipe, use the quantities),
 * each beside a mock-up of the app screen for that step.
 * What it's for: explains the product flow from plan to bill of quantities.
 */

import ProductFrame from "@/modules/landing/components/ProductFrame"
import SectionHead from "./SectionHead";
import { useCallback, useState } from "react";

export default function HowItWorks() {
  const [shown, setShown] = useState({ area: 40.8, rate: 60 });
  const onShownChange = useCallback((area: number, rate: number) => setShown({ area, rate }), []);

  return (
    <section className="scroll-mt-[68px] md:scroll-mt-[84px] mx-auto max-w-[1320px] px-[18px] py-[90px] md:px-6 md:py-[100px]" id="process">
      <div className="mb-[55px] md:mb-[92px]">
        <SectionHead
          label="THE SOLUTION"
          title="Enter it once. Quanta calculates the rest."
          copy="No more manually calculating every piece of the wall. Enter it once and Quanta calculates the rest of that wall."
        />
      </div>
      <div className="border-t border-[#2a2a2a]">
        {[
          ["01", "Measure it from your plans", "Take your measurement straight off your plans: walls, roofs, slabs or earthworks."],
          ["02", "Punch in your quantity", "Using the recipe you created, punch in your quantity. Every material in the recipe is worked out for you."],
          ["03", "View your bill of quantities", "See the breakdown of every quantity, material by material, ready to review and export."],
        ].map(([n, title, copy], i) => (
          <article
            className="grid grid-cols-1 items-center gap-[35px] border-b border-[#2a2a2a] py-12 md:min-h-[440px] md:grid-cols-[1fr_1.6fr] md:gap-[90px] md:py-[44px]"
            key={n}
          >
            <div>
              <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">STEP {n}</span>
              <h3 className="mb-[18px] mt-[25px] text-[32px] tracking-[-.04em] md:text-[40px]">{title}</h3>
              <p className="max-w-[390px] leading-[1.65] text-[#bdb9ab]">{copy}</p>
              {i === 1 && (
                <div className="mt-5 flex flex-col items-start gap-3 md:flex-row md:items-center md:gap-4">
                  <p className="font-medium leading-[1.65] text-[#f4e0ad]">Go ahead, enter a number in the recipe box.</p>
                  <span className="hidden animate-pulse items-center md:flex">
                    <span className="h-[2px] w-20 bg-[#f4e0ad]" />
                    <span className="h-0 w-0 border-y-[6px] border-l-[10px] border-y-transparent border-l-[#f4e0ad]" />
                  </span>
                  <span className="h-0 w-0 animate-bounce border-x-[7px] border-t-[10px] border-x-transparent border-t-[#f4e0ad] md:hidden" />
                </div>
              )}
            </div>
            <ProductFrame step={i + 1} large shown={shown} onShownChange={onShownChange} />
          </article>
        ))}
      </div>
      <div className="mt-[60px] md:mt-[90px]">
        <a
          className="inline-flex min-h-12 items-center justify-center gap-3 rounded-[2px] border border-transparent bg-[#f4e0ad] px-5 font-mono text-[10px] font-medium tracking-[.08em] text-[#181713] transition-colors hover:bg-[#fff0c9]"
          href="/register"
        >
          REGISTER ↗
        </a>
      </div>
    </section>
  );
}
