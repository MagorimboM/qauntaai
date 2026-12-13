/**
 * settings.page.tsx
 *
 * SettingsPage: the settings for the active company. Its company details, team
 * and standards and compliance documents each load and save on their own.
 */

import { CompanyProfile } from "@/modules/settings/components/companyProfile ";
import { CompanyTeamMembers } from "@/modules/settings/components/companyTeamMembersList";
import { CompanyStandardsComplianceDocs } from "@/modules/settings/components/companyStandardsCompliantsDocs";
import { getActiveScope } from "@/common/storage/activeScope";

/**
 * Settings for the active company: who the company is, who is on its team, and
 * the standards and compliance documents it holds.
 *
 * Each section loads and saves on its own, so a change is saved the moment the
 * user confirms it in that section, and a problem in one section never blocks
 * the others.
 *
 * Laid out like Projects and Recipes: a title row, then the sections filling
 * the page in a full-width column. The company details run full width; the team
 * and the documents sit side by side below and share the height left.
 *
 * Settings belong to a company, so a personal workspace (no company) shows a
 * message instead. TODO :: [backend] personal settings, then drop it.
 */
export function SettingsPage() {
  const { companyId } = getActiveScope();

  if (!companyId) {
    return (
      <div
        className="font-['Inter',ui-sans-serif,system-ui,sans-serif] tracking-[-0.01em] flex flex-1 items-center justify-center bg-[#151515] p-4"
      >
        <p className="text-sm text-[#a8a496]">
          Select a company workspace to see its settings.
        </p>
      </div>
    );
  }

  return (
    <div
      className="font-['Inter',ui-sans-serif,system-ui,sans-serif] tracking-[-0.01em] flex h-full min-h-0 w-full flex-1 flex-col overflow-y-auto bg-[#151515] text-sm text-[#f2efe6]"
    >
      <div className="flex min-h-0 w-full flex-1 flex-col gap-6 px-7 pb-7 pt-8">
        <header>
          <h1 className="text-[26px] font-semibold leading-8 tracking-[-0.02em]">
            Settings
          </h1>
          <p className="mt-0.5 text-[#a8a496]">
            Manage your company workspace configuration.
          </p>
        </header>

        <main className="flex min-h-0 flex-1 flex-col gap-4">
          <CompanyProfile companyId={companyId} />

          <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
            <CompanyTeamMembers companyId={companyId} />
            <CompanyStandardsComplianceDocs companyId={companyId} />
          </div>
        </main>
      </div>
    </div>
  );
}