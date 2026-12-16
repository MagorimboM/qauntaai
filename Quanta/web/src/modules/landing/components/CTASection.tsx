/*
 * ctaSection.tsx
 * What it does: a full-width photo with the closing message and a Register button.
 * What it's for: the last call to action before the footer. The image file /assets/quanta-site.png must be added.
 */

import siteImage from "@/assets/quanta-site.png";
import { Link } from "react-router";

export default function CTASection() {
  return (
    <section className="relative flex h-[650px] items-center bg-cover bg-[position:65%_center] md:h-[620px] md:bg-center" style={{ backgroundImage: `url(${siteImage})` }}>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,10,10,.9),rgba(10,10,10,.25)),linear-gradient(0deg,rgba(10,10,10,.75),transparent)] md:bg-[linear-gradient(90deg,rgba(10,10,10,.8),rgba(10,10,10,.05)),linear-gradient(0deg,rgba(10,10,10,.55),transparent)]" />
      <div className="relative mx-auto w-[calc(100%-36px)] md:w-[min(1272px,calc(100%-48px))]">
        <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">EARLY ACCESS</span>
        <h2 className="my-[30px] text-[62px] font-medium leading-[.9] tracking-[-.07em] md:text-[length:clamp(70px,8vw,116px)] md:leading-[.85]">
          Stop doing
          <br />
          the maths twice.
        </h2>
        <p className="mb-8 max-w-[460px] leading-[1.6] text-[#c2beb3]">
          Join the builders and estimators shaping the next generation of takeoff.
        </p>
        <Link
          className="inline-flex min-h-12 items-center justify-center gap-3 rounded-[2px] border border-transparent bg-[#f4e0ad] px-5 font-mono text-[10px] font-medium tracking-[.08em] text-[#181713] transition-colors hover:bg-[#fff0c9]"
          to="/register"
        >
          REGISTER ↗
        </Link>
      </div>
    </section>
  );
}
