/*
 * nav.tsx
 * What it does: the top bar of the landing page on a white background with the Quanta wordmark, section links, Log in and Register buttons.
 * What it's for: lets visitors jump to a section or go straight to /login or /register.
 */

import { Link } from "react-router";

export default function Nav() {
  return (
    <nav className="sticky top-0 z-50 mx-auto flex h-[68px] max-w-[1320px] items-center justify-between border-b border-[#e3e3e0] bg-[rgba(255,255,255,.92)] px-[18px] backdrop-blur-[18px] md:grid md:h-[84px] md:grid-cols-[1fr_auto_1fr] md:px-6">
      <Link className="text-xl font-semibold tracking-[-.04em]" to="/">
        QUANTA<span className="text-[#8a6a1f]">.</span>
      </Link>
      <div className="hidden items-center gap-10 text-xs text-[#5b5a55] md:flex">
        <a className="hover:text-[#151515]" href="#process">How it works</a>
        <a className="hover:text-[#151515]" href="#trades">Trades</a>
        <a className="hover:text-[#151515]" href="#story">Our story</a>
      </div>
      <div className="flex items-center gap-2 md:justify-self-end">
        <Link
          className="inline-flex min-h-[38px] items-center justify-center gap-3 rounded-[2px] border border-[#c9c8c2] px-[18px] font-mono text-[10px] font-medium tracking-[.08em] text-[#151515] transition-colors hover:border-[#151515]"
          to="/login"
        >
          LOG IN
        </Link>
        <Link
          className="inline-flex min-h-[38px] items-center justify-center gap-3 rounded-[2px] border border-transparent bg-[#151515] px-[18px] font-mono text-[10px] font-medium tracking-[.08em] text-white transition-colors hover:bg-[#3a3935]"
          to="/register"
        >
          REGISTER ↗
        </Link>
      </div>
    </nav>
  );
}