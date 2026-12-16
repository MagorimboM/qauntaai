/*
 * privacySection.tsx
 * What it does: a privacy statement list on the left and a mock-up of the AI assistant chat on the right.
 * What it's for: tells visitors how their data is handled and shows what asking the AI looks like.
 * The privacy statements and AI answer are [placeholders]; only write what is true of the product.
 */

import { Link } from "react-router";

export default function PrivacySection() {
  return (
    <section className="mx-auto grid max-w-[1320px] grid-cols-1 gap-[60px] border-t border-[#2a2a2a] px-[18px] py-[90px] md:min-h-[calc(100svh-230px)] md:grid-cols-[1.1fr_.9fr] md:items-center md:gap-[100px] md:px-6 md:py-20">
      <div>
        <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">PRIVACY AND AI</span>
        <h2 className="mt-6 max-w-[800px] text-[42px] font-medium leading-none tracking-[-.055em] md:text-[54px]">
          Your knowledge belongs to you, not the company.
        </h2>
        <div className="mt-[52px] border-t border-[#2a2a2a]">
          {[
            "Upload a company's policies and standards",
            "Quanta AI reads them, so you never search a PDF again",
            "Create a portfolio for each company you work with",
            "Your calculations remain editable and transparent",
          ].map((x) => (
            <div key={x} className="border-b border-[#2a2a2a] py-[19px] text-[13px] text-[#bdb9ab]">
              <span className="mr-[18px] font-mono text-xs text-[#f4e0ad]">✓</span>
              {x}
            </div>
          ))}
        </div>
        <Link
          className="mt-10 inline-flex min-h-12 items-center justify-center gap-3 rounded-[2px] border border-transparent bg-[#f4e0ad] px-5 font-mono text-[10px] font-medium tracking-[.08em] text-[#181713] transition-colors hover:bg-[#fff0c9]"
          to="/register"
        >
          REGISTER ↗
        </Link>
      </div>
      <div className="min-h-[430px] self-center border border-[#353535] bg-[#1f1f1f] p-[25px] shadow-[0_30px_80px_rgba(0,0,0,.3)] md:min-h-[470px]">
        <div className="flex justify-between border-b border-[#343434] pb-[22px] font-mono text-[9px]">
          <b className="text-[#f4e0ad]">QUANTA AI</b>
          <span className="text-[#7b786f]">PROJECT AWARE</span>
        </div>
        <div className="ml-auto mt-[34px] max-w-[82%] bg-[#2a2a2a] p-3.5 text-xs leading-[1.6]">
          What does this company's standard say about wall waste allowances?
        </div>
        <div className="mt-[34px] grid max-w-[82%] grid-cols-[26px_1fr] gap-[11px] text-xs leading-[1.6]">
          <span className="grid size-[26px] place-items-center bg-[#f4e0ad] font-mono text-[11px] text-[#181714]">Q</span>
          <p>[AI answer from the uploaded standard]</p>
        </div>
        <div className="ml-[37px] mt-4 font-mono text-[8px] text-[#77736a]">[SOURCE: document and page]</div>
        <div className="mt-16 flex h-12 items-center justify-between border border-[#3b3b3b] px-[15px] text-[11px] text-[#6f6c65]">
          Ask about this project…
          <b className="grid size-[25px] place-items-center bg-[#f4e0ad] text-[#181714]">↑</b>
        </div>
      </div>
    </section>
  );
}
