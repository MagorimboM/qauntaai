/*
 * terms.page.tsx
 * What it does: the Terms and Conditions page, at "/terms". A plain dark reading page: the QUANTA wordmark (back to the landing
 * page), the title, the last-updated date, and the numbered sections. It is shown to signed-out and signed-in people alike.
 * What it's for: the legal terms for using Quanta. Anything in [BRACKETS] is a detail only the company can fill in.
 * NOTE: this is a plain-language draft written for Quanta, not legal advice. Have an Australian lawyer review it before launch.
 */

import { Link } from "react-router";

export function TermsPage() {
  return (
    <main className="min-h-svh bg-[#151515] text-[#f2efe6]">
      <header className="mx-auto flex h-20 max-w-[820px] items-center justify-between px-6">
        <Link to="/" className="text-xl font-semibold tracking-[-.04em]">
          QUANTA<span className="text-[#f4e0ad]">.</span>
        </Link>
        <Link
          to="/"
          className="font-mono text-[10px] font-medium tracking-[.08em] text-[#bdb9ab] hover:text-[#f4e0ad]"
        >
          ← BACK TO HOME
        </Link>
      </header>

      <article className="mx-auto max-w-[820px] border-t border-[#2a2a2a] px-6 pb-24 pt-14">
        <span className="font-mono text-[10px] font-medium leading-[1.3] tracking-[.17em] text-[#f4e0ad]">
          LEGAL
        </span>
        <h1 className="mb-3 mt-4 text-[42px] font-medium leading-[1.02] tracking-[-.05em] md:text-[56px]">
          Terms and Conditions
        </h1>
        <p className="mb-12 font-mono text-xs text-[#77736a]">Last updated: 17 December 2026</p>

        <p className="mb-12 leading-[1.75] text-[#bdb9ab]">
          These terms are the agreement between you and SoftDeck about how you use Quanta. Please read them. By creating an
          account or using Quanta, you agree to them. If you don't agree, please don't use Quanta.
        </p>

        <div className="flex flex-col gap-12">
          {[
            {
              title: "Who we are",
              body: [
                "Quanta is a quantity takeoff service run by SoftDeck (ABN [ABN]) of Perth, Western Australia. In these terms, “we”, “us” and “our” mean SoftDeck, and “you” means the person using Quanta, or the company they are using it for.",
                "You can contact us at [CONTACT EMAIL].",
              ],
            },
            {
              title: "Your account",
              body: [
                "You need an account to use Quanta. You must be at least 18 and able to enter into a contract. If you use Quanta for a company, you confirm you are allowed to accept these terms for that company.",
                "Sign-in is handled by our authentication provider, Clerk. Give us accurate details, and keep your password and any verification codes to yourself.",
              ],
              list: [
                "You are responsible for everything done through your account.",
                "Tell us straight away if you think someone else has got into your account.",
                "One account is for one person. Please don't share it.",
              ],
            },
            {
              title: "Early access",
              body: [
                "Quanta is in early access. Features may change, be removed, or be unavailable from time to time, and there may be bugs. We will do our best to look after your data and tell you about significant changes, but early access is provided as it is.",
                "Quanta is free during early access. If we introduce fees, we will tell you in advance and you can choose whether to continue.",
              ],
            },
            {
              title: "Your content and your recipes",
              body: [
                "Your content is what you put into Quanta: your projects, measurements, recipes, calculations, documents and portfolios. It stays yours. We don't own it.",
                "You give us a limited licence to store, process and display your content, only so we can run Quanta for you. That includes passing it to the service providers we use to host and operate Quanta.",
                "You promise that you have the right to use the content you upload, including company policies, standards and plans, and that uploading it doesn't break anyone else's rights or any agreement you have with them.",
              ],
            },
            {
              title: "Quanta AI",
              body: [
                "Quanta AI reads the documents you upload and answers your questions about them, showing the source where it can. AI can make mistakes. It can misread a document, miss a clause, or give an answer that sounds right and isn't.",
                "Always check important answers against the original document before you rely on them. Quanta AI is a tool to help you find information. It is not engineering, legal, financial or other professional advice.",
              ],
            },
            {
              title: "Quantities and calculations",
              body: [
                "Quanta works out quantities from the measurements and recipes you enter. The results are only as good as that input. Sample figures shown on our website and in demonstrations are examples only.",
                "You are responsible for checking quantities, allowances and recipes before you price, order, build or submit anything. We don't guarantee that any quantity is correct or suits your project, and we aren't responsible for materials over-ordered or under-ordered, pricing or tender outcomes, or delays.",
              ],
            },
            {
              title: "What you can't do",
              body: ["When you use Quanta, you must not:"],
              list: [
                "break the law or anyone else's rights;",
                "upload content that is unlawful, harmful or that you have no right to share;",
                "try to get into accounts, data or systems that aren't yours, or to disrupt or overload Quanta;",
                "copy, reverse engineer or resell Quanta, or use it to build a competing product;",
                "use scripts or bots to collect data from Quanta in bulk.",
              ],
            },
            {
              title: "Our intellectual property",
              body: [
                "Quanta, including its software, design, name and logo, belongs to SoftDeck. These terms don't give you any ownership of it. We give you a personal, non-exclusive right to use Quanta while you follow these terms.",
                "If you send us feedback or ideas, we can use them to improve Quanta without paying you.",
              ],
            },
            {
              title: "Privacy",
              body: [
                "We collect and use personal information, such as your name, email address and the content you add, to run Quanta. How we handle it is explained in our Privacy Policy [LINK TO PRIVACY POLICY]. We handle personal information in line with the Privacy Act 1988 (Cth).",
              ],
            },
            {
              title: "Availability",
              body: [
                "We aim to keep Quanta available, but we can't promise it will always be uninterrupted or error-free. We may pause it for maintenance, updates or reasons outside our control. We recommend you keep your own copies of anything important, and you can export your takeoffs.",
              ],
            },
            {
              title: "Our responsibility to you",
              body: [
                "Nothing in these terms takes away rights you have under the Australian Consumer Law or any other law that can't be excluded.",
                "Subject to that, and to the extent the law allows: we provide Quanta without any promise that it will meet your needs, and we are not liable for indirect or consequential loss, or for loss of profit, revenue, data or opportunity, arising from your use of Quanta. Our total liability to you for anything connected with Quanta is limited to [LIABILITY CAP, e.g. the amount you paid us in the previous 12 months, or $100 if nothing].",
                "If our failure to comply with a guarantee under the Australian Consumer Law can be fixed by us re-supplying the service or paying the cost of re-supplying it, we may choose to do so.",
              ],
            },
            {
              title: "Suspending or closing your account",
              body: [
                "You can stop using Quanta and ask us to delete your account at any time by contacting [CONTACT EMAIL]. We may suspend or close your account if you break these terms, put Quanta or other people at risk, or if the law requires it. Where we reasonably can, we will tell you why first.",
                "When an account is closed, we will delete or de-identify your content within a reasonable time, unless the law requires us to keep it.",
              ],
            },
            {
              title: "Changes to these terms",
              body: [
                "We may update these terms as Quanta grows. When we make a significant change, we will tell you by email or in Quanta. If you keep using Quanta after a change takes effect, you accept the updated terms. If you don't agree with them, you can close your account.",
              ],
            },
            {
              title: "General",
              body: [
                "These terms are governed by the laws of Western Australia, Australia, and you and we submit to the courts of Western Australia. If part of these terms can't be enforced, the rest still applies. If we don't enforce a right straight away, we haven't given it up. These terms are the whole agreement between you and us about Quanta.",
                "Questions about these terms? Email [CONTACT EMAIL].",
              ],
            },
          ].map((section, index) => (
            <section key={section.title}>
              <h2 className="mb-4 flex items-baseline gap-4 text-[22px] font-medium tracking-[-.03em]">
                <span className="font-mono text-[11px] tracking-[.12em] text-[#f4e0ad]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {section.title}
              </h2>
              <div className="flex flex-col gap-4 pl-0 leading-[1.75] text-[#bdb9ab] md:pl-10">
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {section.list ? (
                  <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-[#f4e0ad]">
                    {section.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </section>
          ))}
        </div>
      </article>

      <footer className="border-t border-[#2a2a2a] py-8 text-center font-mono text-[10px] text-[#77736a]">
        © {new Date().getFullYear()} SoftDeck · Perth, Australia
      </footer>
    </main>
  );
}