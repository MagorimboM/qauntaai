/*
 * photoBand.tsx
 * What it does: the cost of the problem over a full-width photo of the unfinished house (@/assets/quanta-site.png), dimmed so the words read. The section is as tall as
 * the photo is for its width on desktop, so the whole photo fits behind the text and nothing is cropped. A bright headline and three outlined cards (time, money, profit) sit on top.
 * What it's for: lets the picture carry the message of what the problem costs, between the problem and how-it-works sections.
 * The image file @/assets/quanta-site.png must exist in src/assets.
 */

import siteImage from "@/assets/quanta-site.png";

export default function PhotoBand() {
  return (
    <section className="relative flex flex-col justify-center bg-cover bg-center px-[18px] py-[90px] md:h-[min(56.25vw,calc(100svh-140px))] md:min-h-[600px] md:px-[max(24px,calc((100vw-1272px)/2))] md:py-10" style={{ backgroundImage: `url(${siteImage})` }}>
      <div className="absolute inset-0 bg-[rgba(12,12,12,.5)]" />
      <p className="relative font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">
        WHAT IT COSTS YOU
      </p>
      <h2 className="relative mt-6 text-5xl font-medium leading-[.98] tracking-[-.06em] text-white md:text-[length:clamp(44px,4.8vw,72px)]">
        Every delay is
        <br />
        paid for on site.
      </h2>
      <div className="relative mt-12 grid grid-cols-1 gap-3.5 md:mt-10 md:grid-cols-3">
        {[
          ["TIME", "Hours recalculating.", "Every change sends you back through the list, one dependency at a time."],
          ["MONEY", "Crews paid to wait.", "When materials are missing or late, tradies stand idle or get called back."],
          ["PROFIT", "Your margin pays for it.", "Every delay and every second delivery comes out of what the job earns."],
        ].map(([label, title, copy]) => (
          <div key={label} className="border border-[#f4e0ad]/60 bg-[rgba(21,21,21,.55)] p-6 md:p-8">
            <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">{label}</span>
            <strong className="mb-2 mt-4 block text-[22px] font-medium leading-[1.2] text-white">{title}</strong>
            <p className="leading-[1.6] text-[#f2efe6]">{copy}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
