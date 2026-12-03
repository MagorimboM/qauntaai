import { useNavigate } from "react-router";
import {
  formatDueDate,
  urgencyTextClass,
  getColorForName,
} from "@/modules/workspaceSwitcher/components/workspaceSwitcher.utils";
import type { ProjectSummary } from "@/modules/workspaceSwitcher/contracts/workspaceSwitcher.types";

export function ProjectRow({ project }: { project: ProjectSummary }) {
  const navigate = useNavigate();
  const dateInfo = project.dueDate ? formatDueDate(project.dueDate) : null;
  const color = getColorForName(project.companyName);

  function handleClick() {
    localStorage.setItem("companyId", project.companyId);
    localStorage.setItem("projectId", project.id);
    navigate("/projects/bill-of-quants");
  }

  return (
    <button
      onClick={handleClick}
      className="flex min-h-12 w-full cursor-pointer items-center gap-3 border-b border-[#f0f0f1] px-3 py-2 text-left transition-colors hover:bg-[#fafafa] focus-visible:bg-[#fafafa] focus-visible:outline-none"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-[#18181b]">
          {project.name}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#71717a]">
          <span
            className="size-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span className="truncate">{project.companyName}</span>
        </p>
      </div>

      <div className="min-w-16 shrink-0 text-right">
        {dateInfo ? (
          <span
            className={`text-[11px] tabular-nums ${urgencyTextClass[dateInfo.urgency]}`}
          >
            {dateInfo.label}
          </span>
        ) : (
          <span className="text-[11px] tabular-nums text-[#71717a]">
            {project.updatedAt}
          </span>
        )}
      </div>
    </button>
  );
}