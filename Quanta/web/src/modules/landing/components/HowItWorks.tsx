/*
 * howItWorks.tsx
 * What it does: three numbered steps (measure the plan, apply your recipe, use the quantities),
 * each beside a mock-up of the app screen for that step.
 * What it's for: explains the product flow from plan to bill of quantities.
 */

import ProductFrame from "@/modules/landing/components/ProductFrame"
import SectionHead from "./SectionHead";
import { useCallback, useState } from "react";

import { Link } from "react-router";

export default function HowItWorks() {
  const [shown, setShown] = useState({ area: 40.8, rate: 60 });
  const onShownChange = useCallback(
    (area: number, rate: number) => setShown({ area, rate }),
    [],
  );

  return (
    <>
      <section
        className="scroll-mt-[68px] md:scroll-mt-[84px] mx-auto max-w-[1320px] px-[18px] py-[90px] md:px-6 md:py-16"
        id="process"
      >
        <div className="mb-12 md:mb-12">
          <SectionHead
            label="THE SOLUTION"
            title="Enter it once. Quanta calculates the rest."
            copy="No more manually calculating every piece of the wall. Enter it once and Quanta calculates the rest of that wall."
          />
        </div>
        <div className="grid grid-cols-1 gap-14 md:grid-cols-[repeat(3,minmax(0,1fr))] md:gap-10">
          {[
            [
              "01",
              "Measure it from your plans",
              "Take your measurement straight off your plans: walls, roofs, slabs or earthworks.",
            ],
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
          ].map(([n, title, copy], i) => (
            <article className="flex flex-col" key={n}>
              <div className="md:min-h-[280px]">
                <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">
                  STEP {n}
                </span>
                <h3 className="mb-3 mt-4 text-[28px] tracking-[-.04em] md:text-[30px]">
                  {title}
                </h3>
                <p className="leading-[1.65] text-[#bdb9ab]">{copy}</p>
                {i === 1 && (
                  <div className="mt-4 flex items-center gap-3">
                    <p className="font-medium leading-[1.65] text-[#f4e0ad]">
                      Go ahead, enter a number in the recipe box.
                    </p>
                    <span className="h-0 w-0 shrink-0 animate-bounce border-x-[7px] border-t-[10px] border-x-transparent border-t-[#f4e0ad]" />
                  </div>
                )}
              </div>
              <ProductFrame
                step={i + 1}
                large
                shown={shown}
                onShownChange={onShownChange}
              />
            </article>
          ))}
        </div>
        <div className="mt-14">
          <Link
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-[2px] border border-transparent bg-[#f4e0ad] px-5 font-mono text-[10px] font-medium tracking-[.08em] text-[#181713] transition-colors hover:bg-[#fff0c9]"
            to="/register"
          >
            REGISTER ↗
          </Link>
        </div>
      </section>
    </>
  );
}