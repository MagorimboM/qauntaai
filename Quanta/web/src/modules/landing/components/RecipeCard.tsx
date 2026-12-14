/*
 * recipeCard.tsx
 * What it does: an interactive sample "recipe" card. Visitors can type a measured area and a bricks-per-m² rate and every
 * quantity (bricks, sand, cement, lime, wall ties, damp-proof course, labour) counts smoothly to its new value. If nobody
 * has touched it, the area changes by itself every 3 to 5 seconds so the card always looks alive. A white-on-black
 * "TYPE A NUMBER" tag with a bouncing arrow points at the area box until visitors start typing.
 * onShownChange reports the numbers currently on screen, so another part of the page (the bill of quantities) can follow them.
 * What it's for: shows visitors how a recipe turns a measurement into an order list. The figures are sample data only.
 */

import { Fragment, useEffect, useRef, useState } from "react";

const sampleAreas = ["40.8", "62.5", "28.4", "85.2"];

// [name, amount per m², decimals shown, unit] - sample rates only
export const ingredients = [
  ["Mortar sand", 0.03, 2, "m³"],
  ["Cement", 0.3, 1, "bags"],
  ["Hydrated lime", 0.1, 1, "bags"],
  ["Wall ties", 2.5, 0, "ea"],
  ["Damp-proof course", 0.42, 1, "m"],
  ["Bricklayer labour", 0.9, 1, "hrs"],
] as const;

export default function RecipeCard({
  small = false,
  onShownChange,
}: {
  small?: boolean;
  onShownChange?: (area: number, rate: number) => void;
}) {
  const [area, setArea] = useState(sampleAreas[0]);
  const [rate, setRate] = useState("60");
  const [typing, setTyping] = useState(false);
  const [shownArea, setShownArea] = useState(Number(sampleAreas[0]));
  const [shownRate, setShownRate] = useState(60);
  const areaRef = useRef(Number(sampleAreas[0]));
  const rateRef = useRef(60);
  const targetArea = Number(area) || 0;
  const targetRate = Number(rate) || 0;

  useEffect(() => {
    if (typing) return;
    let i = 0;
    let timer = 0;
    const next = () => {
      timer = window.setTimeout(() => {
        i = (i + 1) % sampleAreas.length;
        setArea(sampleAreas[i]);
        next();
      }, 3000 + Math.random() * 2000);
    };
    next();
    return () => clearTimeout(timer);
  }, [typing]);

  useEffect(() => {
    const fromArea = areaRef.current;
    const fromRate = rateRef.current;
    const startTime = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(Math.max((now - startTime) / 1800, 0), 1);
      const eased = 1 - Math.pow(1 - t, 3);
      areaRef.current = fromArea + (targetArea - fromArea) * eased;
      rateRef.current = fromRate + (targetRate - fromRate) * eased;
      setShownArea(areaRef.current);
      setShownRate(rateRef.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [targetArea, targetRate]);

  useEffect(() => {
    onShownChange?.(shownArea, shownRate);
  }, [shownArea, shownRate, onShownChange]);

  return (
    <article
      className={`border border-[#3a3935] bg-[rgba(31,31,31,.96)] shadow-[0_20px_70px_rgba(0,0,0,.45)] ${
        small ? "w-[290px] p-[18px]" : "w-[330px] p-[22px]"
      }`}
    >
      <div className="flex items-center justify-between border-b border-[#2a2a2a] pb-[18px]">
        <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">RECIPE / MASONRY</span>
        <span className="flex items-center gap-1.5 font-mono text-[9px] text-[#a9c89b]">
          <span className="size-[5px] bg-[#8db07c]" />
          SAMPLE
        </span>
      </div>
      <h3 className="mb-[22px] mt-5 text-lg font-medium">110mm Brick Wall</h3>
      <div className={`mb-4 flex justify-end pr-[18px] ${typing ? "invisible" : ""}`}>
        <span className="relative border border-[#f4e0ad] bg-[#151515] px-2.5 py-1.5 font-mono text-[10px] font-medium tracking-[.08em] text-white">
          TYPE A NUMBER
          <span className="absolute right-[26px] top-full h-0 w-0 animate-bounce border-x-[6px] border-t-[8px] border-x-transparent border-t-[#f4e0ad]" />
        </span>
      </div>
      <div className="grid grid-cols-[1fr_auto] items-center gap-y-3 font-mono text-[10px] text-[#bdb9ab]">
        <span>Measured area</span>
        <label className="flex items-center gap-1.5 text-[#f2efe6]">
          <input
            aria-label="Measured area in square metres"
            className="w-[64px] border border-[#6b6350] bg-[#151515] px-2 py-1 text-right font-mono text-[10px] text-[#f2efe6] outline-none [appearance:textfield] focus:border-[#f4e0ad] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            type="number"
            min="0"
            step="0.1"
            value={area}
            onFocus={() => setTyping(true)}
            onChange={(event) => setArea(event.target.value)}
          />
          m²
        </label>
        <span>Bricks per m²</span>
        <label className="flex items-center text-[#f2efe6]">
          <input
            aria-label="Bricks per square metre"
            className="w-[64px] border border-[#6b6350] bg-[#151515] px-2 py-1 text-right font-mono text-[10px] text-[#f2efe6] outline-none [appearance:textfield] focus:border-[#f4e0ad] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            type="number"
            min="0"
            step="1"
            value={rate}
            onFocus={() => setTyping(true)}
            onChange={(event) => setRate(event.target.value)}
          />
        </label>
      </div>
      {!small && (
        <div className="mt-5 grid grid-cols-[1fr_auto] gap-y-2.5 border-t border-[#2a2a2a] pt-5 font-mono text-[10px] text-[#bdb9ab]">
          {ingredients.map(([name, perM2, decimals, unit]) => (
            <Fragment key={name}>
              <span>{name}</span>
              <strong className="font-normal text-[#f2efe6]">
                {(shownArea * perM2).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })} {unit}
              </strong>
            </Fragment>
          ))}
        </div>
      )}
      <div
        className={`mt-[22px] grid grid-cols-[1fr_auto] items-end bg-[#f4e0ad] py-5 text-[#1b1a17] ${
          small ? "-mx-[18px] px-[18px]" : "-mx-[22px] px-[22px]"
        }`}
      >
        <span className="font-mono text-[9px] tracking-[.12em]">QUANTITY</span>
        <strong className="col-start-1 mt-1.5 font-mono text-[40px] font-medium leading-none">
          {Math.round(shownArea * shownRate).toLocaleString("en-US")}
        </strong>
        <small className="col-start-2 row-span-2 row-start-1 font-mono text-[10px]">BRICKS</small>
      </div>
    </article>
  );
}