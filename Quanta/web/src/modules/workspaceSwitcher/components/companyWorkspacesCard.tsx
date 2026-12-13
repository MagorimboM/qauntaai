/**
 * companyWorkspacesCard.tsx
 *
 * CompanyWorkSpaceCard: one company as a row in the Workspaces list. Clicking
 * it opens the company's workspace.
 */

import { useNavigate } from "react-router";
import { ChevronRight } from "@/modules/workspaceSwitcher/components/workspaceSwitcherIcons";
import { getInitials } from "@/modules/workspaceSwitcher/utils/workspaceSwitcher.utils";

// TODO :: [backend] badge (e.g. "5 due this week") needs per-company due-date
// aggregation that doesn't exist yet -- left out until that data is real.

// One company, as a row in the Workspaces list. Clicking it opens the company's
// workspace.
export function CompanyWorkSpaceCard({
  id,
  companyId,
  companyName,
  numberOfProjects,
  numberOfRecipes,
  lastActivity,
}: {
  id: string;
  companyId: string;
  companyName: string;
  numberOfProjects: number;
  numberOfRecipes: number;
  lastActivity: string;
}) {
  const navigate = useNavigate();

  function goToWorkSpace() {
    localStorage.setItem("workspaceId", id);
    localStorage.setItem("companyId", companyId);
    navigate("/dashboard");
  }

  const initials = getInitials(companyName);

  return (
    <button
      onClick={goToWorkSpace}
      className="group flex w-full cursor-pointer items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-[#242424] focus-visible:bg-[#242424] focus-visible:outline-none"
    >
      <div className="grid size-8 shrink-0 select-none place-items-center rounded-[2px] border border-[#333333] bg-[#262626] text-[11px] font-semibold text-[#a8a496] transition-colors group-hover:border-[#f4e0ad]/50 group-hover:text-[#f4e0ad]">
        {initials}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-[#f2efe6]">
          {companyName}
        </p>
        <p className="mt-0.5 truncate text-[13px] tabular-nums text-[#a8a496]">
          {numberOfProjects} projects · {numberOfRecipes} recipes · Active{" "}
          {lastActivity}
        </p>
      </div>

      <span className="shrink-0 -translate-x-1 text-[#f4e0ad] opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
        <ChevronRight />
      </span>
    </button>
  );
}