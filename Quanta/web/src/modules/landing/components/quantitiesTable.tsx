/*
 * quantitiesTable.tsx
 * What it does: the sample bill of quantities shown in step 3 of "How it works". It follows the area and rate
 * typed into the recipe card in step 2.
 * What it's for: shows the finished, material-by-material list a takeoff produces.
 */

import { Fragment } from "react";
import { ingredients } from "./RecipeCard";


export default function QuantitiesTable({ area, rate }: { area: number; rate: number }) {
  return (
    <div className="w-[92%] max-w-[560px] border border-[#3a3935] bg-[rgba(31,31,31,.96)] text-[#f2efe6] shadow-[0_20px_70px_rgba(0,0,0,.3)]">
      <div className="flex items-center justify-between border-b border-[#2a2a2a] px-5 py-4">
        <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">BILL OF QUANTITIES</span>
        <span className="flex items-center gap-1.5 font-mono text-[9px] text-[#a9c89b]">
          <span className="size-[5px] bg-[#8db07c]" />
          SAMPLE
        </span>
      </div>
      <div className="px-5 pt-4 font-mono text-[10px] text-[#bdb9ab]">
        <p>[PROJECT NAME]</p>
        <p className="mt-1 text-[#f2efe6]">
          110mm brick wall · {area.toFixed(1)} m² · {Math.round(rate)} bricks per m²
        </p>
      </div>
      <div className="grid grid-cols-[28px_1fr_auto_52px] px-5 pb-2 pt-5 font-mono text-[9px] tracking-[.12em] text-[#77746c]">
        <span>NO.</span>
        <span>ITEM</span>
        <span className="text-right">QTY</span>
        <span className="pl-3">UNIT</span>
      </div>
      <div className="grid grid-cols-[28px_1fr_auto_52px] border-t border-[#2a2a2a] px-5 font-mono text-[11px] text-[#f2efe6]">
        <span className="border-b border-[#2a2a2a] py-2.5 text-[#77746c]">1</span>
        <span className="border-b border-[#2a2a2a] py-2.5">Common bricks</span>
        <span className="border-b border-[#2a2a2a] py-2.5 text-right text-[#f4e0ad]">
          {Math.round(area * rate).toLocaleString("en-US")}
        </span>
        <span className="border-b border-[#2a2a2a] py-2.5 pl-3 text-[#bdb9ab]">ea</span>
        {ingredients.map(([name, perM2, decimals, unit], i) => (
          <Fragment key={name}>
            <span className="border-b border-[#2a2a2a] py-2.5 text-[#77746c]">{i + 2}</span>
            <span className="border-b border-[#2a2a2a] py-2.5">{name}</span>
            <span className="border-b border-[#2a2a2a] py-2.5 text-right text-[#f4e0ad]">
              {(area * perM2).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
            </span>
            <span className="border-b border-[#2a2a2a] py-2.5 pl-3 text-[#bdb9ab]">{unit}</span>
          </Fragment>
        ))}
      </div>
      <p className="px-5 py-4 font-mono text-[9px] text-[#77746c]">Quantities update with the number you enter in step 3.</p>
    </div>
  );
}
