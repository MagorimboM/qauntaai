# Quanta AI: legal and compliance guide

Checked on 31 December 2026 against this repository and public sources. **This is not legal advice.** Confidence is medium: code facts were read in the repository, but turnover and contracts are unknown and several legal points rest on regulator summaries. Have an Australian lawyer review it before real users sign up.

**Assumed setup:** SoftDeck, in Perth, Western Australia, sells to Australian businesses and quantity surveyors. If users are outside Australia, see [Outside Australia](#outside-australia).

- [Fix before launch](#fix-before-launch)
- [Which laws apply](#which-laws-apply)
- [Where personal and customer data goes](#where-personal-and-customer-data-goes)
- [Checklist](#checklist)
- [Things to look out for](#things-to-look-out-for)
- [Sources](#sources)

## Fix before launch

The website already makes promises. A false promise can breach the Australian Consumer Law even if the Privacy Act does not apply to you yet, because businesses must not mislead customers ([ACCC][accc-claims]).

| # | What the site says | What the code does | Fix |
| --- | --- | --- | --- |
| 1 | Only "the relevant parts of your document" go to the AI (`privacy.page.tsx:74`) | Every question sends the **whole text** of the project's documents (`assistant.service.ts:124,147`). Creating a company sends the whole policy PDF for indexing (`workspace.repository.ts:191`) | Change the wording, or send only matching passages |
| 2 | Hosting and database are on Railway; the AI provider is `[AI PROVIDER]` (`privacy.page.tsx:86-88`) | `render.yaml` uses Render in Singapore; files are on Amazon S3 in Sydney; the AI is OpenAI | List every real provider and its country |
| 3 | You and "the people you add to a workspace" can see your data (`PrivacySection.tsx:23`, `privacy.page.tsx:95`) | Only the company's owner can (`access.service.ts:76-91`). "Team members" are contact records, not logins | Rewrite both statements |
| 4 | Close your account and your content is deleted (`privacy.page.tsx:120`, `terms.page.tsx:131`) | There is no route to delete an account, company or project, and Clerk's `user.deleted` event is ignored (`auth.service.ts:32`) | Build deletion (database, S3 files, Clerk), or write down the manual steps and follow them |
| 5 | Cookies and storage are only what the app needs (`privacy.page.tsx:107`) | Sentry records 10% of sessions, and every session with an error (`instrument.ts:7,17-18`) | Disclose session replay, or remove it |
| 6 | `[ABN]`, `[CONTACT EMAIL]`, `[EMAIL PROVIDER]`, `[LIABILITY CAP]`, `[LINK TO PRIVACY POLICY]` | Placeholders are live text | Fill in all of them |
| 7 | "Your knowledge belongs to you, not the company" (`PrivacySection.tsx:25`) | This is a legal claim about employee work, not a product feature | Ask a lawyer. An employer may own what an employee makes at work, or bar them from taking it |
| 8 | You can export your takeoffs (`terms.page.tsx:117`), "ready to review and export" (`HowItWorks.tsx:53`) | No export code was found in the web app or API | Build export, or remove the promise |
| 9 | "Nothing gets missed" (`SiteConditions.tsx:22`), "with nothing missed" (`HowItWorks.tsx:53`) | No product can promise this | Remove both |
| 10 | The AI quotes Australian Standards exactly (`quantitySurveyorAssistant.md:50`), and any PDF can be uploaded | Standards Australia [bans putting its content into any AI system][stds-au] without written consent, and bans letting others do it | Get written consent, or block and warn on uploads of Standards and remove the quoting instruction |

The terms also say the AI shows "the source where it can". Confirm that works.

## Which laws apply

| Area | Applies when | What it asks of you |
| --- | --- | --- |
| **Privacy Act 1988** and the 13 Australian Privacy Principles (APPs) | Annual turnover over AU$3 million in any year since 2002, or an exception such as trading in personal information or working as a Commonwealth contractor or subcontractor ([OAIC checklist][oaic-small]). A small business can also opt in | A clear privacy policy (APP 1), notice at collection (APP 5), security and deletion of data you no longer need (APP 11), care with overseas recipients (APP 8) |
| **Your own privacy policy** | Now. The page says you follow the Privacy Act | Do what it says, whatever your turnover |
| **Privacy tort** (people can sue for serious invasion of privacy) | Since 10 June 2025. Reaches businesses the Privacy Act does not otherwise cover ([OAIC][oaic-tort]) | Do not expose or misuse people's information |
| **Automated decisions** (APP 1.7 to 1.9) | Since 10 December 2026, for APP entities ([OAIC][oaic-adm]) | If software makes or shapes decisions that significantly affect a person, say so in the privacy policy. Quanta answers document questions and calculates quantities, so it probably does not. Recheck if you add scoring or approvals about people |
| **Data breach notification** | APP entities | If a breach is likely to cause serious harm, tell the people affected and the regulator ([OAIC][oaic-ndb]). Assess a suspected breach within 30 days ([Act][ndb-act]) |
| **Australian Consumer Law: guarantees** | Services under AU$100,000, including most business customers ([ACCC][accc-guarantees]) | Due care and skill. Terms cannot remove this. Whether this and the unfair-terms rules reach a **free** service was not checked |
| **Unfair contract terms** | Standard terms offered to consumers or small businesses (under 100 employees or under AU$10 million turnover). Penalties apply since 9 November 2023 ([ACCC][accc-uct], [ASIC][asic-uct]) | Review the liability cap, one-sided changes, "you accept by continuing to use", and suspension rights |
| **Spam Act 2003** | Any marketing email or SMS | Consent, say who you are, a working unsubscribe honoured within 5 working days ([ACMA][acma]) |
| **Copyright** | Users upload specifications, policies and standards | See [Things to look out for](#things-to-look-out-for) |
| **Disability Discrimination Act** | Your website and app | Make them accessible. Follow the April 2025 guidelines, which build on WCAG ([AHRC][ahrc]) |
| **Ransomware payment reporting** | Turnover of AU$3 million or more, and you pay a ransom | Report within 72 hours ([Home Affairs][ransom]) |
| **GST** | GST turnover reaches the threshold (AU$75,000 for most businesses) | Register within 21 days ([ATO][ato-gst]). The app is free today |

**Possible change:** a draft Privacy Amendment (Personal Data Protection) Bill 2026 adds a "fair and reasonable" test for using data. Consultation closed on 18 September 2026. Law-firm summaries say it keeps the small business exemption ([Dentons][dentons]). It is a draft, not law. It also proposes new breach notification timing, so recheck it when introduced.

### Outside Australia

- **EU users:** the GDPR can apply to a business outside the EU that offers services to people in the EU, even free ones ([Article 3][gdpr]). It needs a lawful basis, processor contracts, transfer safeguards and user rights. The UK has a similar law. New Zealand has its own Privacy Act. None of these were researched in detail.
- **If you do not want these users yet:** say the service is for Australia only, and do not market elsewhere.

## Where personal and customer data goes

| Data | Where it is kept or sent | Notes |
| --- | --- | --- |
| Name, email, password, sign-in | Clerk; a copy of name and email in PostgreSQL | Clerk is a US processor ([DPA][clerk-dpa]) |
| Company details; team members' names, emails and phones; client and site contacts | PostgreSQL (Render, Singapore) | These people are **not your users** and may not know you hold their details |
| Uploaded PDFs | Amazon S3, Sydney | |
| Text of uploaded PDFs | PostgreSQL | |
| Questions, chat history (last 20 messages), document text | OpenAI | API data is not used for training by default. Abuse logs are kept up to 30 days ([OpenAI][openai]). The code does not set `store: false`, so OpenAI may also keep responses for at least 30 days |
| Errors, traces, session replays | Sentry (the web address is a US one) | Replay masks text and inputs and blocks images by default ([Sentry][sentry]) |
| Server logs | Your host's logs, and Sentry if `SENTRY_DNS` is set | They currently contain client details and policy text (below). Sentry [attaches console output to error reports by default][sentry-console] |
| Selected workspace and project IDs | The browser's local storage | |

## Checklist

### Business

- [ ] Register the business and ABN; put the legal name and ABN on the site.
- [ ] Settle the turnover question, and write down whether the Privacy Act applies. Consider opting in: business customers may ask.
- [ ] Search IP Australia for trade marks on "Quanta" and "Quanta AI", then consider registering.
- [ ] Get written assignment of rights from everyone who has written code or made designs. The repository has more than one author and no licence file.
- [ ] Decide whether the GitHub repository should be public. It is today.
- [ ] Buy professional indemnity and cyber insurance, and confirm the policy covers AI-generated answers.

### Privacy

- [ ] Fix the ten items in [Fix before launch](#fix-before-launch).
- [ ] Link the privacy policy and terms on the sign-up screen, with a clear "I agree". Record the version and time.
- [ ] Tell users they need permission to enter other people's details.
- [ ] Sign or accept the data processing terms of OpenAI, Clerk, Sentry, Amazon and Render, and keep a list with each one's country.
- [ ] Set `store: false` on OpenAI calls, or disclose the retention.
- [ ] Stop logging personal data: `console.log` in `projects.service.ts:55`, `projects.repository.ts:118` and `workspace.service.ts:104`.
- [ ] Set retention periods for chats, documents, logs, replays and backups.
- [ ] Have a way to answer "send me my data", "correct it" and "delete it" (the policy says usually within 30 days).
- [ ] Write a data breach plan: who decides, who is told, by when.

### Terms

- [ ] Lawyer review for unfair terms and consumer guarantees.
- [ ] Say who owns a company's content when several people will use it.
- [ ] Say the AI can be wrong, and show that **inside the chat window**, not only in the terms.
- [ ] Say quantities must be checked by a competent person before ordering or tendering.

### Security

- [ ] Turn on multi-factor sign-in for GitHub, Render, AWS, Clerk, OpenAI and Sentry.
- [ ] Keep the S3 bucket private and encrypted.
- [ ] Keep secrets out of Git. The `.env` history holds only public browser keys and addresses (checked 31 December 2026). Other files were not scanned for secrets.
- [ ] Test that one customer cannot read another's files, chats or projects, on every route.
- [ ] Run dependency security checks regularly.

### Intellectual property and content

- [ ] Settle the Australian Standards licence (item 10).
- [ ] Confirm you may use the AIQS-style trade codes in `seed.sql`.
- [ ] Record where each website image came from and that you may use it. Some SVG logos carry content-provenance (C2PA) metadata, so check which tool made them and its terms.
- [ ] Ship a third-party notices file. Scanned packages are mostly MIT, ISC, Apache and BSD. Check the terms for the fonts (OFL), `lightningcss` (MPL), `libvips` (LGPL), the `sentry` package (FSL).

### Marketing and accessibility

- [ ] Back up claims such as "minutes, not hours", and remove "Nothing gets missed" (item 9).
- [ ] Do not present sample figures or mock AI answers as real.
- [ ] Add unsubscribe and consent records before any marketing email.
- [ ] Run an accessibility check: keyboard use, contrast, form labels, very small text.

## Things to look out for

1. **Australian Standards.** This is the sharpest content risk. [Standards Australia's terms][stds-au] ban uploading or embedding Standards into AI systems without written consent, and [Standards New Zealand][stds-nz] says the same for joint AS/NZS ones. Specifications often copy from Standards, so also have a way to take content down.
2. **Wrong quantities.** A missed item can cost a tender or an order. A disclaimer does not remove the duty of due care and skill.
3. **Confidential client documents.** Specifications are often covered by contracts that forbid sending them to third parties or overseas. Government and large builders may require data to stay in Australia; yours goes to Singapore and the United States.
4. **AI instructions hidden in documents.** An uploaded file can contain text that tries to steer the assistant. Treat answers as unverified.
5. **Sensitive information.** Uploads can contain health, safety or employee details. Warn users not to upload them.
6. **Other people's details.** Client and site contacts are collected from a user, not from the person.
7. **Changing a provider or AI model.** Update the privacy policy first.
8. **Crossing AU$3 million turnover.** Privacy Act, breach notification and ransomware reporting duties start to matter. Plan before you get there.
9. **Review dates.** Recheck this file every six months, and when the privacy bill moves, you add payments, teams or a new country, or you add a new kind of data.

## Not checked

- Contracts you have already signed, your turnover, ABN, insurance and trade marks: none are in the repository.
- Clerk, Sentry, Render and AWS account settings, including which region each account uses.
- Whether the live site matches this branch.
- State laws, employment law, and sector rules for government customers.
- Who owns employee-made work under section 35(6) of the Copyright Act 1968: read the section or ask a lawyer.

## Sources

- [OAIC: privacy checklist for small business][oaic-small]
- [OAIC: statutory privacy tort][oaic-tort]
- [OAIC: automated decision transparency][oaic-adm]
- [OAIC: when to report a data breach][oaic-ndb]
- [Privacy Amendment (Notifiable Data Breaches) Act 2017][ndb-act]
- [OAIC: Australian Privacy Principles](https://www.oaic.gov.au/privacy/australian-privacy-principles/read-the-australian-privacy-principles)
- [Dentons: the 2026 draft privacy bill][dentons]
- [ACCC: consumer rights and guarantees][accc-guarantees]
- [ACCC: contracts][accc-uct]
- [ACCC: false or misleading claims][accc-claims]
- [ASIC: unfair contract terms reforms][asic-uct]
- [ACMA: avoid sending spam][acma]
- [Home Affairs: ransomware payment reporting][ransom]
- [ATO: registering for GST][ato-gst]
- [AHRC: web accessibility][ahrc]
- [GDPR Article 3][gdpr]
- [OpenAI: data controls][openai]
- [Sentry: session replay privacy][sentry]
- [Sentry: console integration][sentry-console]
- [Standards Australia: general terms][stds-au]
- [Clerk: data processing addendum][clerk-dpa]
- [Standards New Zealand: standards in AI tools][stds-nz]

[oaic-small]: https://www.oaic.gov.au/privacy/privacy-guidance-for-organisations-and-government-agencies/organisations/small-business
[oaic-tort]: https://www.oaic.gov.au/privacy/your-privacy-rights/more-privacy-rights/statutory-tort-for-serious-invasions-of-privacy
[oaic-adm]: https://www.oaic.gov.au/news/media-centre/new-resources-on-transparency-for-use-of-ai-and-automated-decision-making
[oaic-ndb]: https://www.oaic.gov.au/privacy/notifiable-data-breaches/when-to-report-a-data-breach
[ndb-act]: https://www.legislation.gov.au/C2017A00012/latest/latest/text/original/epub/OEBPS/document_1/document_1.html
[dentons]: https://dentons.com/en/insights/articles/2026/september/3/privacy-reform-take-two-a-substantial-rewrite-of-australias-privacy-act
[accc-guarantees]: https://www.accc.gov.au/business/selling-products-and-services/consumer-rights-and-guarantees
[accc-uct]: https://www.accc.gov.au/business/selling-products-and-services/contracts
[accc-claims]: https://www.accc.gov.au/consumers/advertising-and-promotions/false-or-misleading-claims
[asic-uct]: https://www.asic.gov.au/about-asic/news-centre/news-items/unfair-contract-terms-reforms-commence
[acma]: https://www.acma.gov.au/avoid-sending-spam
[ransom]: https://www.homeaffairs.gov.au/cyber-security-subsite/files/factsheet-ransomware-payment-reporting.pdf
[ato-gst]: https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst/registering-for-gst
[ahrc]: https://humanrights.gov.au/resource-hub/by-resource-type/guidelines-and-standards/guides-and-standards-disability-rights/guidelines-equal-access-digital-goods-and-services
[gdpr]: https://gdpr-info.eu/art-3-gdpr
[openai]: https://developers.openai.com/api/docs/guides/your-data
[sentry]: https://docs.sentry.io/platforms/javascript/session-replay/privacy
[clerk-dpa]: https://clerk.com/legal/dpa
[sentry-console]: https://docs.sentry.io/platforms/javascript/guides/nestjs/configuration/integrations/console
[stds-au]: https://www.standards.org.au/legal/terms-and-conditions
[stds-nz]: https://standards.govt.nz/news-and-updates/using-standards-content-in-digital-and-ai-tools-what-you-need-to-know
