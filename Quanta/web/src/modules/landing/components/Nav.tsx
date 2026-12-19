/*
 * nav.tsx
 * What it does: the sticky top bar of the landing page: the Quanta wordmark, section links, Log in and Register.
 * On small screens the section links and Log in move into a menu behind the ☰ button.
 * What it's for: lets visitors jump to a section or go straight to /login or /register.
 */

import { useState } from "react";
import { Link } from "react-router";
import { Arrow, Wordmark } from "./LandingIcon";
import { goldButtonSmall, sectionLinks, wrap } from "./landingStyles";

export default function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header
      className="sticky top-0 z-50 border-b border-[#33312b] bg-[#151515]/95 backdrop-blur-md"
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <nav aria-label="Main navigation" className={`${wrap} flex min-h-[72px] items-center justify-between gap-3`}>
        <Wordmark toTop />
        <div className="hidden items-center gap-8 md:flex">
          {sectionLinks.map(([label, href]) => (
            <a key={href} href={href} className="flex min-h-11 items-center text-sm text-[#d4cfc3] hover:text-[#f4e0ad]">
              {label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/login"
            className="hidden min-h-11 items-center px-3 text-sm text-[#d4cfc3] hover:text-[#f4e0ad] sm:inline-flex"
          >
            Log in
          </Link>
          <Link to="/register" className={goldButtonSmall}>
            REGISTER <Arrow />
          </Link>
          <button
            type="button"
            className="grid min-h-11 min-w-11 place-items-center border border-[#53514b] md:hidden"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="landing-mobile-nav"
            onClick={() => setOpen(!open)}
          >
            <span aria-hidden="true">{open ? "✕" : "☰"}</span>
          </button>
        </div>
      </nav>
      <div id="landing-mobile-nav" hidden={!open} className={`${wrap} border-t border-[#33312b] py-2 md:hidden`}>
        {sectionLinks.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)} className="flex min-h-11 items-center text-sm">
            {label}
          </a>
        ))}
        <Link to="/login" className="flex min-h-11 items-center text-sm text-[#f4e0ad] sm:hidden">
          Log in
        </Link>
      </div>
    </header>
  );
}
