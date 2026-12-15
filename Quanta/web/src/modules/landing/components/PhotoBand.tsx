/*
 * photoBand.tsx
 * What it does: a full-width site photograph with a short headline over it.
 * What it's for: lets an image carry the message between the problem and how-it-works sections.
 * The image file /assets/quanta-site.png must be added to the public folder.
 */

import siteImage from "@/assets/quanta-site.png";

export default function PhotoBand() {
  return (
    <section className="relative flex min-h-[900px] flex-col justify-center bg-cover bg-[position:62%_center] px-[18px] py-[90px] md:min-h-[780px] md:bg-center md:px-[max(24px,calc((100vw-1272px)/2))] md:py-[110px]" style={{ backgroundImage: `url(${siteImage})` }}>
      <div className="absolute inset-0 bg-[rgba(12,12,12,.5)]" />
      <p className="relative font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">
        WHAT IT COSTS YOU
      </p>
      <h2 className="relative mt-6 text-5xl font-medium leading-[.98] tracking-[-.06em] text-white md:text-[length:clamp(56px,6.6vw,96px)]">
        Every re-measure costs
        <br />
        time and money.
      </h2>
      <div className="relative mt-12 grid grid-cols-1 gap-3.5 md:mt-16 md:grid-cols-3">
        {[
          ["TIME", "Hours spent re-measuring", "Every plan change sends you back to the start of the takeoff."],
          ["MONEY", "What gets missed gets paid for", "Materials left out of the takeoff turn into late orders and extra trips to site."],
          ["DELAYS", "The job waits on the maths", "Work stalls and the schedule slips while quantities are redone."],
        ].map(([label, title, copy]) => (
          <div key={label} className="border border-[#f4e0ad]/60 bg-[rgba(21,21,21,.55)] p-6 md:p-8">
            <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">{label}</span>
            <strong className="mb-2 mt-4 block text-[22px] font-medium leading-[1.2] text-white">{title}</strong>
            <p className="leading-[1.6] text-[#f2efe6]">{copy}</p>
          </div>
        ))}
      </div>
      <div className="absolute bottom-[22px] left-[18px] font-mono text-[9px] text-[#c5c0b5] md:bottom-[40px] md:left-auto md:right-[max(24px,calc((100vw-1272px)/2))]">
        [PROJECT / LOCATION]
      </div>
    </section>
  );
}
