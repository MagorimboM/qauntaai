import { useNavigate } from "react-router";
import { ChevronRight } from "@/modules/workspaceSwitcher/components/workspaceSwitcherIcons";
import { getInitials } from "@/modules/workspaceSwitcher/components/workspaceSwitcher.utils";
import {
  rowClass,
  rowAvatar,
  rowChevron,
} from "@/modules/workspaceSwitcher/components/workspaceSwitcher.styles";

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
    <button onClick={goToWorkSpace} className={rowClass}>
      <div className={rowAvatar}>{initials}</div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-[#f2efe6]">
          {companyName}
        </p>
        <p className="mt-0.5 truncate text-[13px] tabular-nums text-[#a8a496]">
          {numberOfProjects} projects · {numberOfRecipes} recipes · Active{" "}
          {lastActivity}
        </p>
      </div>

      <span className={rowChevron}>
        <ChevronRight />
      </span>
    </button>
  );
}