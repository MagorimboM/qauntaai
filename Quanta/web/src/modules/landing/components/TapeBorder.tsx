/*
 * tapeBorder.tsx
 * What it does: a slim gold strip drawn like the edge of a tape measure, with small and large tick marks.
 * What it's for: the bottom border of the hero, problem and cost sections, so each section ends on a "measure once" detail.
 */

export default function TapeBorder() {
  return (
    <div aria-hidden="true" className="relative h-[26px] overflow-hidden bg-[#f4e0ad]">
      <div className="absolute inset-x-0 top-0 h-[9px] bg-[repeating-linear-gradient(90deg,#181713_0,#181713_1px,transparent_1px,transparent_10px)]" />
      <div className="absolute inset-x-0 top-0 h-[15px] bg-[repeating-linear-gradient(90deg,#181713_0,#181713_1px,transparent_1px,transparent_50px)]" />
      <div className="absolute inset-x-0 top-0 h-[22px] bg-[repeating-linear-gradient(90deg,#181713_0,#181713_2px,transparent_2px,transparent_100px)]" />
    </div>
  );
}