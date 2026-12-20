/*
 * footer.tsx
 * What it does: the bottom of the landing page on white with the wordmark, section links, Terms and Privacy links and copyright line.
 * What it's for: closes the page and repeats the main section links. The copyright year updates itself.
 */

import { Link } from "react-router";

export default function Footer() {
  return (
    <footer className="border-t border-[#e3e3e0]">
      <div className="mx-auto flex max-w-[1320px] flex-col items-start gap-[34px] px-[18px] py-[55px] md:grid md:min-h-[220px] md:grid-cols-[1fr_auto_1fr] md:items-center md:px-6 md:py-0">
        <Link className="text-xl font-semibold tracking-[-.04em]" to="/">
          QUANTA<span className="text-[#8a6a1f]">.</span>
        </Link>
        <div className="flex flex-wrap gap-x-7 gap-y-[18px] text-[11px] text-[#5b5a55] md:gap-[30px]">
          <a href="#process">How it works</a>
          <a href="#trades">Trades</a>
          <a href="#story">Our story</a>
          <Link to="/terms">Terms</Link>
          <Link to="/privacy">Privacy</Link>
        </div>
        <p className="font-mono text-[8px] leading-[1.8] text-[#8b8a84] md:justify-self-end md:text-right">
          © {new Date().getFullYear()} SoftDeck
          <br />
          Perth, Australia
        </p>
      </div>
    </footer>
  );
}