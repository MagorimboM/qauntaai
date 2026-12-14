/*
 * productFrame.tsx
 * What it does: a small mock-up of the Quanta app window. Step 1 shows a plan with a measurement tag,
 * step 2 shows a recipe card, step 3 shows a quantities table.
 * What it's for: the picture beside each "How it works" step and inside the first video-clip frame.
 */

import RecipeCard from "./RecipeCard";
import planImage from "@/assets/quanta-measure.jpg";
import QuantitiesTable from "@/modules/landing/components/quantitiesTable"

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
      className={`border border-[#393939] bg-[#181818] shadow-[0_14px_40px_rgba(0,0,0,.45)] ${large ? "w-full" : "w-[90%]"}`}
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
      <div className={`flex ${large ? "h-[510px] md:h-[580px]" : "h-[190px]"}`}>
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
              <div className="absolute inset-[5%] bg-cover bg-center bg-no-repeat shadow-[0_8px_25px_rgba(0,0,0,.35)]" style={{ backgroundImage: `url(${measuringImage})` }} />
              <div className="absolute left-[46%] top-[34%] bg-[#f4e0ad] px-2 py-1.5 font-mono text-[8px] text-[#181714]">
                40.8 m²
              </div>
            </>
          )}
          {step === 2 && (
            <div className="max-md:scale-[.8]">
              <RecipeCard onShownChange={onShownChange} />
            </div>
          )}
          {step === 3 && (
            <QuantitiesTable area={shown.area} rate={shown.rate} />
          )}
        </div>
      </div>
    </div>
  );
}
