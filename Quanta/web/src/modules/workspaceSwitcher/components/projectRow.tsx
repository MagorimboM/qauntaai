import { useNavigate } from "react-router";
import {
  formatDueDate,
  formatShortDate,
  urgencyTextClass,
  getColorForName,
} from "@/modules/workspaceSwitcher/components/workspaceSwitcher.utils";
import { rowClass } from "@/modules/workspaceSwitcher/components/workspaceSwitcher.styles";
import type { ProjectSummary } from "@/modules/workspaceSwitcher/contracts/workspaceSwitcher.types";

// One project in the Overdue or Upcoming deadlines panel. An overdue row also
// says when it was supposed to be submitted ("was due 4 Dec").
export function ProjectRow({
  project,
  overdue = false,
}: {
  project: ProjectSummary;
  overdue?: boolean;
}) {
  const navigate = useNavigate();
  const dateInfo = project.dueDate ? formatDueDate(project.dueDate) : null;
  const color = getColorForName(project.companyName);

  function handleClick() {
    localStorage.setItem("companyId", project.companyId);
    localStorage.setItem("projectId", project.id);
    navigate("/projects/bill-of-quants");
  }

  return (
    <button onClick={handleClick} className={rowClass}>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-[#f2efe6]">
          {project.name}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-[#a8a496]">
          <span
            className="size-1.5 shrink-0 rounded-[2px]"
            style={{ backgroundColor: color }}
          />
          <span className="truncate">
            {project.companyName}
            {overdue && project.dueDate ? (
              <>
                {" · was due "}
                <span className="font-medium text-[#f2efe6]">
                  {formatShortDate(project.dueDate)}
                </span>
              </>
            ) : null}
          </span>
        </p>
      </div>

      <div className="min-w-16 shrink-0 text-right">
        {dateInfo ? (
          <span
            className={`text-[13px] tabular-nums ${urgencyTextClass[dateInfo.urgency]}`}
          >
            {dateInfo.label}
          </span>
        ) : (
          <span className="text-[13px] tabular-nums text-[#a8a496]">
            {project.updatedAt}
          </span>
        )}
      </div>
    </button>
  );
}