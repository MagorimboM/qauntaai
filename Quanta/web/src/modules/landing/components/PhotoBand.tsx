/*
 * photoBand.tsx
 * What it does: a full-width site photograph with a short headline over it.
 * What it's for: lets an image carry the message between the problem and how-it-works sections.
 * The image file /assets/quanta-site.png must be added to the public folder.
 */

import siteImage from "@/assets/quanta-site.png";

export default function PhotoBand() {
  return (
    <section className="relative flex h-[570px] flex-col justify-center bg-cover bg-[position:62%_center] px-[18px] py-10 md:h-[540px] md:bg-center md:px-[max(24px,calc((100vw-1272px)/2))] md:py-20" style={{ backgroundImage: `url(${siteImage})` }}>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,12,12,.6),rgba(12,12,12,0)_70%),linear-gradient(0deg,rgba(12,12,12,.6),transparent_55%)]" />
      <p className="relative font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">
        WHAT IT COSTS YOU
      </p>
      <h2 className="relative mt-6 text-5xl font-medium leading-[.98] tracking-[-.06em] md:text-[length:clamp(52px,6vw,88px)]">
        Every re-measure costs
        <br />
        time and money.
      </h2>
      <div className="absolute bottom-[22px] left-[18px] font-mono text-[9px] text-[#c5c0b5] md:bottom-[82px] md:left-auto md:right-[max(24px,calc((100vw-1272px)/2))]">
        [PROJECT / LOCATION]
      </div>
    </section>
  );
}
