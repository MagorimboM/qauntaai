/*
 * privacySection.tsx
 * What it does: a cream band with the privacy statements on the left and a mock-up of the AI assistant chat on the right.
 * What it's for: tells visitors how their data is handled and shows what asking the AI looks like.
 * The AI answer and source are [placeholders]; only write what is true of the product.
 */

import { Link } from "react-router";
import SectionHead from "./SectionHead";
import { Arrow } from "./LandingIcon";
import { band, darkButton, mono, wrap } from "./landingStyles";

const points = [
  "Upload a company's policies and standards",
  "Quanta AI reads them, so you never search a PDF again",
  "Create a portfolio for each company you work with",
  "Your calculations remain editable and transparent",
];

export default function PrivacySection() {
  return (
    <section id="privacy" className={`${band} bg-[#f4efe4] text-[#151515]`}>
      <div className={`${wrap} grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16`}>
        <div>
          <SectionHead light label="06 / PRIVACY AND AI" title="Your knowledge belongs to you, not the company." />
          <ul className="mt-7 divide-y divide-[#c7bead] border-y border-[#c7bead]">
            {points.map((point) => (
              <li key={point} className="flex gap-3 py-3 text-sm font-medium">
                <span aria-hidden="true" className="text-[#735c25]">✓</span>
                {point}
              </li>
            ))}
          </ul>
          <Link to="/register" className={`${darkButton} mt-8`}>
            REGISTER <Arrow />
          </Link>
        </div>

        <article className="border border-[#bdb19a] bg-[#fffcf5] p-4 shadow-[0_24px_60px_rgba(60,45,20,.12)] sm:p-6">
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d4cab8] pb-4">
            <h3 className={`${mono} text-[#735c25]`}>QUANTA AI</h3>
            <span className="text-sm text-[#514d43]">Project aware</span>
          </header>
          <p className="mt-5 ml-auto w-fit max-w-[85%] bg-[#ece3d1] px-4 py-3 text-sm">
            What does this company's standard say about wall waste allowances?
          </p>
          <div className="mt-3 flex max-w-[90%] gap-3">
            <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center bg-[#151515] font-mono text-xs text-[#f4e0ad]">
              Q
            </span>
            <p className="border-l-2 border-[#a98b4a] bg-[#f4efe4] px-4 py-3 text-sm leading-relaxed">
              [AI answer from the uploaded standard]
            </p>
          </div>
          <p className="mt-3 ml-10 text-sm font-medium text-[#735c25]">[Source: document and page]</p>
          <div className="mt-8 flex h-12 items-center justify-between border border-[#d4cab8] px-4 text-sm text-[#6f6a60]">
            Ask about this project…
            <span aria-hidden="true" className="grid size-7 place-items-center bg-[#151515] text-[#f4e0ad]">↑</span>
          </div>
        </article>
      </div>
    </section>
  );
}
