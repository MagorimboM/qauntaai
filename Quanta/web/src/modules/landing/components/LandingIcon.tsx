/*
 * landingIcons.tsx
 * What it does: the small shared marks used on the landing and legal pages: the gold play button, the ↗ arrow
 * and the QUANTA. wordmark.
 * What it's for: the play button sits on the clip frames and the "Watch it work" button; the wordmark heads every page.
 */

import { Link } from "react-router";

export function PlayButton({ small = false }: { small?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`grid place-items-center rounded-full bg-[#f4e0ad] ${
        small ? "size-[22px]" : "size-[37px] shadow-[0_0_0_8px_rgba(244,224,173,.08)]"
      }`}
    >
      <span
        className={`ml-[3px] h-0 w-0 border-y-transparent border-l-[#1a1916] ${
          small ? "border-y-[3px] border-l-[5px]" : "border-y-[5px] border-l-[8px]"
        }`}
      />
    </span>
  );
}

export function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

// toTop: on the landing page the wordmark scrolls back to the top instead of navigating
export function Wordmark({ toTop = false }: { toTop?: boolean }) {
  const className = "inline-flex min-h-11 items-center text-xl font-semibold tracking-[-.04em] text-[#f2efe6]";
  const mark = (
    <>
      QUANTA<span className="text-[#f4e0ad]">.</span>
    </>
  );
  return toTop ? (
    <a href="#top" aria-label="Quanta home" className={className}>
      {mark}
    </a>
  ) : (
    <Link to="/" aria-label="Quanta home" className={className}>
      {mark}
    </Link>
  );
}
