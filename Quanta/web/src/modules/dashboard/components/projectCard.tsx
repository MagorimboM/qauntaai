/**
 * projectCard.tsx
 *
 * ProjectCard: one project row in the dashboard's Projects list, showing its
 * name, type, last update, status and due-date label. Also holds the helpers
 * the dashboard rows share: humanise (stored values written with spaces) and
 * useOpenProjectTakeoff (records the project as active and opens its bill of
 * quantities).
 */

import { MdChevronRight } from "react-icons/md";
import { useNavigate } from "react-router";
import type { RecentProject } from "@/modules/dashboard/contracts/dashboard.response.contract";
import { setActiveProject } from "@/common/storage/activeScope";
import { timeAgo } from "@/common/utils/timeAgo";
import { formatDueDate } from "@/modules/dashboard/components/deadLines";

// Stored values look like "in_progress" or "single_storey"; shown with spaces,
// and the `capitalize` class gives them a capital letter.
export function humanise(value: string): string {
  return value.replace(/_/g, " ");
}

// In progress is outlined in gold; anything else (drafts, completed) is grey
function statusClass(status: string): string {
  if (status === "in_progress") return "border border-[#f4e0ad] text-[#f4e0ad]";
  return "border border-[#3a3a3a] text-[#a8a496]";
}

// Records the project as active and opens its takeoff. The company is already
// the active one (everything on the dashboard belongs to it).
export function useOpenProjectTakeoff() {
  const navigate = useNavigate();

  return function openProjectTakeoff(projectId: string) {
    setActiveProject(projectId);
    navigate("/projects/bill-of-quants");
  };
}

// One project in the Projects list, as a row. Clicking it opens that project's
// takeoff. The due label shows only when the project has a due date.
//
// TODO :: [backend] The design also shows the client name. The project contract
// doesn't have it, so the type and update time are shown instead.
export function ProjectCard({ project }: { project: RecentProject }) {
  const openProjectTakeoff = useOpenProjectTakeoff();
  const dateInfo = project.dueDate ? formatDueDate(project.dueDate) : null;

  return (
    <button
      onClick={() => openProjectTakeoff(project.id)}
      className="group flex w-full cursor-pointer items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-[#242424] focus-visible:bg-[#242424] focus-visible:outline-none"
    >
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-medium text-[#f2efe6]">
          {project.name}
        </h3>
        <p className="mt-0.5 truncate text-[13px] text-[#a8a496]">
          <span className="capitalize">{humanise(project.type)}</span>
          {" · "}Updated {timeAgo(project.updatedAt)}
        </p>
      </div>

      <span
        className={`shrink-0 rounded-[2px] px-2.5 py-0.5 text-xs font-medium capitalize ${statusClass(project.status)}`}
      >
        {humanise(project.status)}
      </span>

      {dateInfo ? (
        <span
          className={`min-w-16 shrink-0 text-right text-[13px] tabular-nums ${
            dateInfo.urgency === "overdue"
              ? "text-[#ff8a7a] font-medium"
              : dateInfo.urgency === "soon"
                ? "text-[#f4e0ad] font-medium"
                : "text-[#a8a496]"
          }`}
        >
          {dateInfo.label}
        </span>
      ) : null}

      <span className="shrink-0 -translate-x-1 text-[#f4e0ad] opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
        <MdChevronRight size={16} />
      </span>
    </button>
  );
}