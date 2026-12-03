import { useNavigate } from "react-router";
import { ChevronRight } from "@/modules/workspaceSwitcher/components/workspaceSwitcherIcons";
import { getInitials } from "@/modules/workspaceSwitcher/components/workspaceSwitcher.utils";

// TODO :: [backend] badge (e.g. "5 due this week") needs per-company due-date
// aggregation that doesn't exist yet -- left out until that data is real.

// One company, as a row in the Companies panel. Clicking it opens the company's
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
      className="group flex w-full cursor-pointer items-center gap-2.5 border-b border-[#f0f0f1] px-3 py-2.5 text-left transition-colors hover:bg-[#fafafa] focus-visible:bg-[#fafafa] focus-visible:outline-none"
    >
      <div className="grid size-8 shrink-0 select-none place-items-center rounded-lg border border-[#e4e4e7] bg-[#f5f5f6] text-[10px] font-semibold text-[#52525b] transition-colors group-hover:border-[#fed7aa] group-hover:bg-[#fff7ed] group-hover:text-[#c2410c]">
        {initials}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-[#18181b]">
          {companyName}
        </p>
        <p className="mt-0.5 truncate text-[11px] tabular-nums text-[#71717a]">
          {numberOfProjects} projects · {numberOfRecipes} recipes · Active{" "}
          {lastActivity}
        </p>
      </div>

      <span className="shrink-0 -translate-x-1 text-[#c2410c] opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100">
        <ChevronRight />
      </span>
    </button>
  );
}