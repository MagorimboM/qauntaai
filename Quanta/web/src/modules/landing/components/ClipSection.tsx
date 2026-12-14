/*
 * clipsSection.tsx
 * What it does: three video-clip frames: the dashboard, how the maths is done, and asking the AI.
 * What it's for: shows visitors the product moving. Each frame is a picture with a play button; swap the
 * visual for a <video> element when the clips are recorded.
 */

import ProductFrame from "./ProductFrame";
import RecipeCard from "./RecipeCard";
import SectionHead from "./SectionHead";
import { PlayButton } from "./LandingIcon";

export default function ClipsSection() {
  return (
    <section className="scroll-mt-[68px] md:scroll-mt-[84px] mx-auto max-w-[1320px] px-[18px] py-[90px] md:px-6 md:py-[100px]" id="clips">
      <div className="mb-[42px] md:mb-[60px]">
        <SectionHead label="SEE IT IN ACTION" title="Your takeoff, moving at site speed." />
      </div>
      <div className="grid grid-cols-1 gap-[50px] md:grid-cols-3 md:gap-4">
        {[
          ["01", "Dashboard", "Every project. One clear view."],
          ["02", "How the maths is done", "No black box. Every figure shown."],
          ["03", "Ask the AI", "Answers grounded in your project."],
        ].map(([n, title, copy], i) => (
          <article className="border-t border-[#48453e]" key={n}>
            <div className="relative grid h-[270px] place-items-center overflow-hidden bg-[#1f1f1f] md:h-[290px]">
              {i === 0 ? (
                <ProductFrame step={1} />
              ) : i === 1 ? (
                <RecipeCard small />
              ) : (
                <div className="grid w-3/4 grid-cols-[28px_1fr] gap-2 text-[#f2efe6]">
                  <span className="grid size-[25px] place-items-center bg-[#f4e0ad] font-mono text-xs text-[#181714]">Q</span>
                  <p className="bg-[#292929] p-3 text-[11px]">How much concrete for the strip footings?</p>
                  <b className="col-start-2 font-mono text-[22px] text-[#f4e0ad]">[answer]</b>
                  <small className="col-start-2 text-[8px] text-[#bdb9ab]">[source]</small>
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,transparent,rgba(0,0,0,.25))]" />
              <span className="absolute bottom-[22px] left-[22px] z-[4]">
                <PlayButton />
              </span>
            </div>
            <div className="grid grid-cols-[38px_1fr] pt-5">
              <span className="font-mono text-[10px] text-[#f4e0ad]">{n}</span>
              <h3 className="text-base font-medium">{title}</h3>
              <p className="col-start-2 mt-2 text-xs text-[#bdb9ab]">{copy}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
