/*
 * productFrame.tsx
 * What it does: a small mock-up of the Quanta app window. Step 1 shows a plan with a measurement tag,
 * step 2 shows a recipe card, step 3 shows a quantities table.
 * What it's for: the picture under each "How it works" step and inside the first video-clip frame.
 */

import RecipeCard from "./RecipeCard";
import QuantitiesTable from "@/modules/landing/components/quantitiesTable";
import measuringImage from "@/assets/measuring-plan.png";


export default function ProductFrame({
  step,
  large = false,
  shown = { area: 40.8, rate: 60 },
  onShownChange,
}: {
  step: number;
  large?: boolean;
  shown?: { area: number; rate: number };
  onShownChange?: (area: number, rate: number) => void;
}) {
  return (
    <div
      className={`border border-[#393939] bg-[#181818] text-[#f2efe6] shadow-[0_14px_40px_rgba(0,0,0,.25)] ${large ? "w-full" : "w-[90%]"}`}
    >
      <div
        className={`flex items-center border-b border-[#303030] font-mono text-[7px] text-[#817e76] ${
          large ? "h-[34px] md:h-[46px]" : "h-[34px]"
        }`}
      >
        <b
          className={`grid place-items-center bg-[#f4e0ad] text-xs text-[#1b1a16] ${
            large ? "size-[34px] md:size-[46px]" : "size-[34px]"
          }`}
        >
          Q
        </b>
        <span className="ml-3">[PROJECT NAME] / TAKEOFF</span>
        <i className="ml-auto mr-3 size-1 bg-[#8dae7e]" />
      </div>
      <div className={`flex ${large ? "h-[510px] md:h-[500px]" : "h-[190px]"}`}>
        <div
          className={`flex flex-col items-center gap-[15px] border-r border-[#303030] pt-[15px] ${
            large ? "w-[34px] md:w-[46px]" : "w-[34px]"
          }`}
        >
          {[0, 1, 2, 3, 4].map((n) => (
            <span
              key={n}
              className={`size-2 border ${n === 0 ? "border-[#f4e0ad] bg-[#f4e0ad]" : "border-[#5a5751]"}`}
            />
          ))}
        </div>
        <div className="relative grid flex-1 place-items-center overflow-hidden bg-[#1d1d1d]">
          {step === 1 && (
            <>
              <div className="absolute inset-[5%] bg-contain bg-center bg-no-repeat shadow-[0_8px_25px_rgba(0,0,0,.35)]" style={{ backgroundImage: `url(${measuringImage})` }} />
              <div className="absolute left-[46%] top-[34%] bg-[#f4e0ad] px-2 py-1.5 font-mono text-[8px] text-[#181714]">
                40.8 m²
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <span className="absolute right-3 top-3 border border-[#f4e0ad] px-2 py-1 font-mono text-[9px] font-medium tracking-[.12em] text-[#f4e0ad]">
                EXAMPLE
              </span>
              <div className="w-[88%] max-w-[420px] border border-[#353535] bg-[#1f1f1f] p-[22px]">
                <div className="flex justify-between border-b border-[#343434] pb-[18px] font-mono text-[9px]">
                  <b className="text-[#f4e0ad]">QUANTA AI</b>
                  <span className="text-[#7b786f]">PROJECT AWARE</span>
                </div>
                <div className="ml-auto mt-7 max-w-[88%] bg-[#2a2a2a] p-3.5 text-xs leading-[1.6] text-[#f2efe6]">
                  What does the spec say about waste allowances for brickwork?
                </div>
                <div className="mt-7 grid max-w-[88%] grid-cols-[26px_1fr] gap-[11px] text-xs leading-[1.6] text-[#f2efe6]">
                  <span className="grid size-[26px] place-items-center bg-[#f4e0ad] font-mono text-[11px] text-[#181714]">Q</span>
                  <p>[AI answer from the uploaded spec]</p>
                </div>
                <div className="ml-[37px] mt-4 font-mono text-[8px] text-[#77736a]">[SOURCE: document and page]</div>
                <div className="mt-10 flex h-11 items-center justify-between border border-[#3b3b3b] px-[15px] text-[11px] text-[#6f6c65]">
                  Ask about this project…
                  <b className="grid size-[25px] place-items-center bg-[#f4e0ad] text-[#181714]">↑</b>
                </div>
              </div>
            </>
          )}
          {step === 3 && (
            <div className="scale-[.8]">
              <RecipeCard onShownChange={onShownChange} />
            </div>
          )}
          {step === 4 && (
            <QuantitiesTable area={shown.area} rate={shown.rate} />
          )}
        </div>
      </div>
    </div>
  );
}