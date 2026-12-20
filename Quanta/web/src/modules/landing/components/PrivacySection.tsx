/*
 * privacySection.tsx
 * What it does: a cream band with the privacy statements on the left and a mock-up of the AI assistant chat on the right.
 * What it's for: tells visitors how their data is handled and shows what asking the AI looks like.
 * The AI answer and source are [placeholders]; only write what is true of the product.
 */

import { Link } from "react-router";
import SectionHead from "./SectionHead";

export default function PrivacySection() {
  return (
    <section className="border-t border-[#e3e3e0] bg-[#f6f6f4]">
      <div className="mx-auto max-w-[1320px] px-[18px] py-[90px] md:px-6 md:py-14">
        <SectionHead
          label="PRIVACY AND AI"
          title="Your data stays yours."
          copy="Straight answers to what people ask before they upload anything."
        />
        <div className="mt-12 grid grid-cols-1 gap-x-10 md:ml-[220px] md:mt-10 md:grid-cols-2">
          {[
            ["Will anyone else use my data?", "No. Your projects, recipes and documents are used only to run Quanta for you. We don't sell your data."],
            ["Who can see it?", "Only you, and the people you add to a workspace. Your personal workspace is private to you."],
            ["Does the AI learn from what I upload?", "No. Quanta AI reads your spec only to answer your questions. Your content is never used to train AI models."],
            ["Do my recipes belong to my employer?", "No. Your knowledge belongs to you, not the company, so you take it with you from job to job."],
            ["Can I check the calculations?", "Yes. Every calculation stays editable and transparent."],
          ].map(([q, a]) => (
            <div key={q} className="border-t border-[#c9c8c2] py-6">
              <h3 className="text-[19px] font-medium leading-[1.25] text-[#151515]">{q}</h3>
              <p className="mt-2 max-w-[460px] text-sm leading-[1.65] text-[#5b5a55]">{a}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 md:ml-[220px]">
          <Link className="font-mono text-[10px] font-medium tracking-[.08em] text-[#151515] underline underline-offset-4 hover:text-[#8a6a1f]" to="/privacy">
            READ OUR PRIVACY POLICY →
          </Link>
        </div>
      </div>
    </section>
  );
}
