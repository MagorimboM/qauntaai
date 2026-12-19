/*
 * legalLayout.tsx
 * What it does: the shared layout for the Terms and Privacy pages: the sticky header (wordmark and back link), a title
 * band, an "On this page" contents list that stays in view on wide screens, the numbered sections, and the site footer.
 * What it's for: keeps both legal pages on the same grid and in the same style as the landing page.
 */

import { Link } from "react-router";
import Footer from "./Footer";
import { Wordmark } from "./LandingIcon";
import { mono, wrap } from "./landingStyles";

export type LegalSection = { title: string; body: string[]; list?: string[] };

const slug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const number = (index: number) => String(index + 1).padStart(2, "0");

export default function LegalLayout({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <main className="min-h-svh bg-[#151515] font-body text-[#f2efe6]">
      <header className="sticky top-0 z-50 border-b border-[#33312b] bg-[#151515]/95 backdrop-blur-md">
        <div className={`${wrap} flex min-h-[72px] items-center justify-between gap-3`}>
          <Wordmark />
          <Link to="/" className={`${mono} inline-flex min-h-11 items-center text-[#bdb9ab] hover:text-[#f4e0ad]`}>
            ← BACK TO HOME
          </Link>
        </div>
      </header>

      <section className="border-b border-[#39352c]">
        <div className={`${wrap} py-14 md:py-20`}>
          <p className={`${mono} mb-4 text-[#f4e0ad]`}>LEGAL</p>
          <h1 className="text-[clamp(2.65rem,5.15vw,5rem)] leading-[0.99] font-medium tracking-[-0.068em]">{title}</h1>
          <p className={`${mono} mt-5 text-[#bdb9ab]`}>LAST UPDATED · {updated.toUpperCase()}</p>
          <p className="mt-6 max-w-[64ch] text-base leading-relaxed text-[#d4cfc3]">{intro}</p>
        </div>
      </section>

      <div className={`${wrap} grid gap-10 py-14 md:py-20 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16`}>
        <nav aria-label="On this page" className="hidden lg:sticky lg:top-[104px] lg:block lg:self-start">
          <p className={`${mono} mb-4 text-[#f4e0ad]`}>ON THIS PAGE</p>
          <ol className="grid border-t border-[#2a2a2a] pt-2 text-sm">
            {sections.map((section, index) => (
              <li key={section.title}>
                <a
                  href={`#${slug(section.title)}`}
                  className="flex min-h-9 items-baseline gap-3 py-1 text-[#bdb9ab] hover:text-[#f4e0ad]"
                >
                  <span className={`${mono} text-[#8f8b80]`}>{number(index)}</span>
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="max-w-[720px]">
          {sections.map((section, index) => (
            <section
              key={section.title}
              id={slug(section.title)}
              className="scroll-mt-[96px] border-t border-[#2a2a2a] py-8 first:border-t-0 first:pt-0"
            >
              <h2 className="flex items-baseline gap-4 text-[22px] font-medium tracking-[-.03em] md:text-[26px]">
                <span className={`${mono} text-[#f4e0ad]`}>{number(index)}</span>
                {section.title}
              </h2>
              <div className="mt-4 flex flex-col gap-4 leading-[1.75] text-[#bdb9ab] md:pl-10">
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {section.list && (
                  <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-[#f4e0ad]">
                    {section.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </article>
      </div>

      <Footer />
    </main>
  );
}
