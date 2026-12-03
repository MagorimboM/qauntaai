import { useNavigate } from "react-router";
import { ChevronRight } from "@/modules/workspaceSwitcher/components/workspaceSwitcherIcons";

// Opens the personal workspace. A personal workspace belongs to no company, so
// only workspaceId is saved and any saved company is cleared. Same pattern as
// CompanyWorkSpaceCard.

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
      className="group flex w-full cursor-pointer flex-col p-4 text-left transition-colors hover:bg-[#fafafa] focus-visible:bg-[#fafafa] focus-visible:outline-none"
    >
      <div className="flex items-start justify-between">
        <div className="grid size-8 select-none place-items-center rounded-lg border border-[#e4e4e7] bg-[#f5f5f6] text-sm text-[#52525b] transition-colors group-hover:border-[#fed7aa] group-hover:bg-[#fff7ed] group-hover:text-[#c2410c]">
          ✦
        </div>
        <span className="mt-1.5 -translate-x-1 text-[#c2410c] opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100">
          <ChevronRight />
        </span>
      </div>

      <p className="mt-3 text-sm font-semibold tracking-[-0.015em] text-[#18181b]">
        My Workspace
      </p>
      <p className="mt-0.5 text-[11px] text-[#71717a]">Active {lastActivity}</p>

      <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[#f0f0f1] pt-4">
        <div>
          <p className="text-xl font-semibold leading-none tracking-tight tabular-nums text-[#18181b]">
            {numberOfProjects}
          </p>
          <p className="mt-1.5 text-[11px] text-[#71717a]">Projects</p>
        </div>
        <div>
          <p className="text-xl font-semibold leading-none tracking-tight tabular-nums text-[#18181b]">
            {numberOfRecipes}
          </p>
          <p className="mt-1.5 text-[11px] text-[#71717a]">Recipes</p>
        </div>
      </div>
    </button>
  );
}