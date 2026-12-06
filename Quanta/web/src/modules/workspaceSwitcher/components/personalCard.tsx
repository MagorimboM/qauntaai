import { useNavigate } from "react-router";
import { ChevronRight } from "@/modules/workspaceSwitcher/components/workspaceSwitcherIcons";
import {
  rowClass,
  rowAvatar,
  rowChevron,
} from "@/modules/workspaceSwitcher/components/workspaceSwitcher.styles";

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
    <button onClick={goToWorkSpace} className={rowClass}>
      <div className={rowAvatar}>ME</div>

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

      <span className={rowChevron}>
        <ChevronRight />
      </span>
    </button>
  );
}