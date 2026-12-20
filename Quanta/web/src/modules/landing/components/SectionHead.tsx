/*
 * sectionHead.tsx
 * What it does: the small gold label, large title and optional paragraph that open each landing page section, in dark text for the white page.
 * What it's for: keeps every section heading on the page identical.
 */

export default function SectionHead({ label, title, copy }: { label: string; title: string; copy?: string }) {
  return (
    <div className="grid items-start md:grid-cols-[220px_minmax(0,1fr)]">
      <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#8a6a1f]">{label}</span>
      <h2 className="mt-[18px] max-w-[800px] text-[42px] font-medium leading-none tracking-[-.055em] text-[#151515] md:mt-0 md:text-[length:clamp(42px,4.7vw,68px)]">
        {title}
      </h2>
      {copy && <p className="mt-5 max-w-[570px] leading-[1.65] text-[#5b5a55] md:col-start-2 md:mt-6">{copy}</p>}
    </div>
  );
}