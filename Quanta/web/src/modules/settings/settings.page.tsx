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
 * Settings belong to a company, so a personal workspace (no company) shows a
 * message instead. TODO :: [backend] personal settings, then drop it.
 */
export function SettingsPage() {
  const { companyId } = getActiveScope();

  if (!companyId) {
    return (
      <div className="flex flex-1 items-center justify-center bg-[#f5f5f6] p-4">
        <p className="text-xs text-[#71717a]">
          Select a company workspace to see its settings.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden bg-[#f5f5f6] font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em] text-[#18181b]">
      <header className="relative z-20 flex h-12 shrink-0 items-center gap-3 border-b border-[#e4e4e7] bg-white/80 px-[18px] backdrop-blur-md">
        <h1 className="text-sm font-semibold tracking-[-0.01em]">Settings</h1>
        <span className="h-3 w-px bg-[#e4e4e7]" />
        <p className="text-[#71717a]">
          Manage your company workspace configuration
        </p>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-[18px] py-3.5 [scrollbar-color:#d4d4d8_transparent] [scrollbar-width:thin]">
        <main className="flex w-full flex-col gap-3.5">
          <CompanyProfile companyId={companyId} />
          <CompanyTeamMembers companyId={companyId} />
          <CompanyStandardsComplianceDocs companyId={companyId} />
        </main>
      </div>
    </div>
  );
}