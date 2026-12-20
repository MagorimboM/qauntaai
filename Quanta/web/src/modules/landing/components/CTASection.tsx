/*
 * ctaSection.tsx
 * What it does: the closing message on a plain light grey band, with no picture behind it: early access label, headline, the one-line promise, the Register button,
 * "Free for now." and a quiet line about the alternative.
 * What it's for: the last call to action before the footer.
 */

import { Link } from "react-router";

export default function CTASection() {
  return (
    <section className="border-t border-[#e3e3e0] bg-[#f6f6f4]">
      <div className="mx-auto w-[calc(100%-36px)] max-w-[1272px] py-[100px] md:w-[calc(100%-48px)] md:py-[90px]">
        <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#8a6a1f]">EARLY ACCESS</span>
        <h2 className="my-[30px] text-[62px] font-medium leading-[.9] tracking-[-.07em] text-[#151515] md:text-[length:clamp(70px,8vw,116px)] md:leading-[.85]">
          Stop doing
          <br />
          the maths twice.
        </h2>
        <p className="mb-8 max-w-[520px] leading-[1.6] text-[#5b5a55]">
          Enter a quantity. Quanta works out everything that depends on it, so your estimate goes out in minutes, not hours.
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-[2px] border border-transparent bg-[#151515] px-5 font-mono text-[10px] font-medium tracking-[.08em] text-white transition-colors hover:bg-[#3a3935]"
            to="/register"
          >
            REGISTER ↗
          </Link>
          <span className="font-mono text-[10px] font-medium tracking-[.08em] text-[#8a6a1f]">FREE FOR NOW.</span>
        </div>
        <p className="mt-8 text-sm text-[#8b8a84]">Or keep recalculating every dependency by hand.</p>
      </div>
    </section>
  );
}
