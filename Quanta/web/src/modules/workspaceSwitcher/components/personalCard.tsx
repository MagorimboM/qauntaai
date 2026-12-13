/**
 * personalCard.tsx
 *
 * PersonalWorkSpaceCard: the personal workspace as the first row of the
 * Workspaces list. Clicking it opens the personal workspace.
 */

import { useNavigate } from "react-router";
import { ChevronRight } from "@/modules/workspaceSwitcher/components/workspaceSwitcherIcons";

// Opens the personal workspace. A personal workspace belongs to no company, so
// only workspaceId is saved and any saved company is cleared. Same pattern as
// CompanyWorkSpaceCard. It is the first row of the Workspaces list, tagged
// "Personal", not a column of its own.

export function PersonalWorkSpaceCard({
  id,
  numberOfProjects,
  numberOfRecipes,
  lastActivity,
}: {
  id: string;
  numberOfProjects: number;
  numberOfRecipes: number;
  lastActivity: string;
}) {
  const navigate = useNavigate();

  function goToWorkSpace() {
    localStorage.setItem("workspaceId", id);
    localStorage.removeItem("companyId");
    navigate("/dashboard");
  }

  return (
    <button
      onClick={goToWorkSpace}
      className="group flex w-full cursor-pointer items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-[#242424] focus-visible:bg-[#242424] focus-visible:outline-none"
    >
      <div className="grid size-8 shrink-0 select-none place-items-center rounded-[2px] border border-[#333333] bg-[#262626] text-[11px] font-semibold text-[#a8a496] transition-colors group-hover:border-[#f4e0ad]/50 group-hover:text-[#f4e0ad]">
        ME
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-[#f2efe6]">
          My Workspace
          <span className="ml-2 rounded-[2px] border border-[#3a3a3a] px-2 py-px text-[11px] font-medium text-[#a8a496]">
            Personal
          </span>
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