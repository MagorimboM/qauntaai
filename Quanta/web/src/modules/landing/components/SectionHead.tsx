/*
 * sectionHead.tsx
 * What it does: the small numbered label, large title and optional paragraph that open each landing page section.
 * What it's for: keeps every section heading identical. Use light on the cream (#f4efe4) sections.
 */

import { mono } from "./landingStyles";

export default function SectionHead({
  label,
  title,
  copy,
  light = false,
}: {
  label: string;
  title: string;
  copy?: string;
  light?: boolean;
}) {
  return (
    <div>
      <p className={`${mono} mb-4 ${light ? "text-[#735c25]" : "text-[#f4e0ad]"}`}>{label}</p>
      <h2 className="max-w-[840px] text-[clamp(2.3rem,5vw,4.65rem)] leading-[1.02] font-medium tracking-[-0.06em]">
        {title}
      </h2>
      {copy && (
        <p className={`mt-5 max-w-[60ch] text-base leading-relaxed ${light ? "text-[#514d43]" : "text-[#d4cfc3]"}`}>
          {copy}
        </p>
      )}
    </div>
  );
}
