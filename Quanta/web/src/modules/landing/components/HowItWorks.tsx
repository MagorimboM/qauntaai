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

export default function HowItWorks() {
  const [shown, setShown] = useState({ area: 40.8, rate: 60 });
  const onShownChange = useCallback(
    (area: number, rate: number) => setShown({ area, rate }),
    [],
  );

  return (
    <section
      className="scroll-mt-[68px] border-t border-[#e3e3e0] md:scroll-mt-[84px]"
      id="process"
    >
      <div className="mx-auto max-w-[1320px] px-[18px] py-[90px] md:px-6 md:py-16">
        <div className="mb-12 md:mb-12">
          <SectionHead
            label="THE SOLUTION"
            title="Enter a quantity. Everything that depends on it is calculated at once."
            copy="No more spending hours calculating the dependencies. Change the quantity and everything that depends on it updates, in the office or on site."
          />
        </div>
        <div className="grid grid-cols-1 gap-14 md:grid-cols-2 md:gap-x-10 md:gap-y-16">
          {[
            [
              "01",
              "Measure it from your plans",
              "Take your measurement straight off your plans: walls, roofs, slabs or earthworks.",
            ],
            [
              "02",
              "Ask the AI about your spec",
              "Upload your project spec and ask Quanta AI in plain words. Get the answer in seconds, with the source, instead of flicking through pages of a PDF.",
            ],
            [
              "03",
              "Pick how it's built, then enter the quantity",
              "Choose the build that matches your spec and enter the quantity. Every material that depends on it is worked out for you, all at once.",
            ],
            [
              "04",
              "See everything you need",
              "Every quantity, material by material, with nothing missed and ready to review and export.",
            ],
          ].map(([n, title, copy], i) => (
            <article className="flex flex-col" key={n}>
              <div className="md:min-h-[300px] xl:min-h-[250px]">
                <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#8a6a1f]">
                  STEP {n}
                </span>
                <h3 className="mb-3 mt-4 text-[28px] tracking-[-.04em] text-[#151515] md:text-[30px]">
                  {title}
                </h3>
                <p className="max-w-[520px] leading-[1.65] text-[#5b5a55]">
                  {copy}
                </p>
                {i === 2 && (
                  <div className="mt-4 flex items-center gap-3">
                    <p className="font-medium leading-[1.65] text-[#8a6a1f]">
                      Go ahead, enter a number in the box.
                    </p>
                    <span className="h-0 w-0 shrink-0 animate-bounce border-x-[7px] border-t-[10px] border-x-transparent border-t-[#8a6a1f]" />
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
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-[2px] border border-transparent bg-[#151515] px-5 font-mono text-[10px] font-medium tracking-[.08em] text-white transition-colors hover:bg-[#3a3935]"
            to="/register"
          >
            REGISTER ↗
          </Link>
        </div>
      </div>
    </section>
  );
}
