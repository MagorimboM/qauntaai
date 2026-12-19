/*
 * footer.tsx
 * What it does: one row with the wordmark, the section and legal links, and the company line.
 * What it's for: the bottom of the landing page and the Terms and Privacy pages. Section links point at "/#…"
 * so they also work from the legal pages.
 */

import { Link } from "react-router";
import { Wordmark } from "./LandingIcon";
import { sectionLinks, wrap } from "./landingStyles";

export default function Footer() {
  const link = "flex min-h-11 items-center hover:text-[#f4e0ad]";
  return (
    <footer className="border-t border-[#39352c] bg-[#151515]">
      <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-7 gap-y-3 py-7`}>
        <Wordmark />
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 text-sm text-[#d4cfc3]">
          {sectionLinks.map(([label, href]) => (
            <a key={href} href={`/${href}`} className={link}>
              {label}
            </a>
          ))}
          <Link to="/terms" className={link}>
            Terms
          </Link>
          <Link to="/privacy" className={link}>
            Privacy
          </Link>
        </nav>
        <p className="text-sm text-[#bdb9ab]">© {new Date().getFullYear()} SoftDeck · Perth, Australia</p>
      </div>
    </footer>
  );
}
