/*
 * privacy.page.tsx
 * What it does: the Privacy Policy page, at "/privacy". A plain dark reading page: the QUANTA wordmark (back to the landing
 * page), the title, the last-updated date, and the numbered sections. It is shown to signed-out and signed-in people alike.
 * What it's for: tells people what personal information Quanta collects and how it is used and protected. Anything in [BRACKETS] is a detail only the company can fill in.
 * NOTE: this is a plain-language draft written for Quanta, not legal advice. Have an Australian lawyer review it before launch.
 */

import { Link } from "react-router";

export function PrivacyPage() {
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
          Privacy Policy
        </h1>
        <p className="mb-12 font-mono text-xs text-[#77736a]">Last updated: 17 December 2026</p>

        <p className="mb-12 leading-[1.75] text-[#bdb9ab]">
          This policy explains what personal information SoftDeck collects when you use Quanta, why we collect it, who it is shared
          with, and the choices you have. We handle personal information in line with the Privacy Act 1988 (Cth) and the Australian
          Privacy Principles.
        </p>

        <div className="flex flex-col gap-12">
          {[
            {
              title: "Who we are",
              body: [
                "Quanta is run by SoftDeck (ABN [ABN]) of Perth, Western Australia. In this policy, “we”, “us” and “our” mean SoftDeck.",
                "Questions or requests about your information can be sent to [CONTACT EMAIL].",
              ],
            },
            {
              title: "What we collect",
              body: ["We collect only what we need to run Quanta:"],
              list: [
                "Account details: your first and last name, email address and password. Your password is handled by our sign-in provider, Clerk. We never see or store it.",
                "Your content: the projects, measurements, recipes, calculations, portfolios and documents you add, and the questions you ask Quanta AI and the answers it gives.",
                "Technical information: things like your browser, device type, the pages you use and error reports, so we can keep Quanta working and fix problems.",
                "Messages: anything you send us when you contact us.",
              ],
            },
            {
              title: "Why we use it",
              body: ["We use personal information to:"],
              list: [
                "create and secure your account, and confirm it is really you signing in;",
                "provide Quanta: calculate your quantities, store your recipes and answer your questions about the documents you upload;",
                "find and fix errors, keep Quanta secure and improve how it works;",
                "contact you about your account, important changes and support requests;",
                "meet our legal obligations.",
              ],
            },
            {
              title: "Quanta AI and your documents",
              body: [
                "When you upload a document and ask Quanta AI a question, the relevant parts of your document and your question are sent to an AI service provider so it can produce an answer. We use this only to answer you.",
                "We do not use your content to train our own or public AI models. [CONFIRM THIS AGAINST YOUR AI PROVIDER'S TERMS BEFORE LAUNCH]",
                "Please don't upload documents that contain sensitive personal information you don't need Quanta to read, and only upload documents you have the right to share.",
              ],
            },
            {
              title: "Who we share it with",
              body: [
                "We don't sell your personal information. We share it only with the service providers who help us run Quanta, and only what they need to do their job:",
              ],
              list: [
                "Clerk, for sign-in and account security;",
                "Railway, for hosting and our database;",
                "Sentry, for error monitoring;",
                "[AI PROVIDER], for Quanta AI;",
                "[EMAIL PROVIDER], for sending verification and account emails.",
              ],
            },
            {
              title: "Your workspaces and other people",
              body: [
                "Your recipes belong to you, not to any company you work for. Content in a company workspace can be seen by the other people in that workspace, according to the access that workspace gives them. Content in your own personal workspace is private to you.",
              ],
            },
            {
              title: "Overseas storage",
              body: [
                "Some of our service providers store or process information outside Australia, including in the United States. When we use them, we take reasonable steps to make sure they handle your information in a way that is consistent with the Australian Privacy Principles.",
              ],
            },
            {
              title: "Cookies and local storage",
              body: [
                "Quanta uses cookies and similar storage that it needs to work: to keep you signed in, and to remember the workspace you last chose on this browser. We don't use advertising cookies. [UPDATE THIS IF YOU ADD ANALYTICS]",
              ],
            },
            {
              title: "How we keep it safe",
              body: [
                "We use reasonable technical and organisational measures to protect your information, including encrypted connections, access controls and a sign-in provider built for security. No system is completely secure, so please use a strong password and keep your verification codes private.",
                "If a data breach is likely to cause you serious harm, we will tell you and the Office of the Australian Information Commissioner as the law requires.",
              ],
            },
            {
              title: "How long we keep it",
              body: [
                "We keep your information while your account is open. When you close your account, we delete or de-identify your content within a reasonable time, unless the law requires us to keep some of it, for example for tax or legal reasons. Backups are cleared out on a regular cycle.",
              ],
            },
            {
              title: "Your rights",
              body: [
                "You can ask us for a copy of the personal information we hold about you, ask us to correct it, or ask us to delete your account and content. Email [CONTACT EMAIL] and we will respond within a reasonable time, usually within 30 days. We may need to confirm who you are first.",
              ],
            },
            {
              title: "Complaints",
              body: [
                "If you are unhappy about how we have handled your information, tell us at [CONTACT EMAIL] and we will look into it. If you are not satisfied with our response, you can complain to the Office of the Australian Information Commissioner at oaic.gov.au.",
              ],
            },
            {
              title: "Children",
              body: [
                "Quanta is for people aged 18 and over. We don't knowingly collect information from children. If you think a child has given us personal information, contact us and we will delete it.",
              ],
            },
            {
              title: "Changes to this policy",
              body: [
                "We may update this policy as Quanta changes. The date at the top shows when it last changed. If we make a significant change, we will tell you by email or in Quanta.",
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