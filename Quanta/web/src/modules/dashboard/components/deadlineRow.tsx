/**
 * deadlineRow.tsx
 *
 * DeadlineRow: one project row in the Overdue or Upcoming deadlines panel. It
 * shows the project's name, its type and its due-date label, and clicking it
 * opens the project's bill of quantities.
 */

import { MdChevronRight } from "react-icons/md";
import type { RecentProject } from "@/modules/dashboard/contracts/dashboard.response.contract";
import {
  formatDueDate,
  formatShortDate,
} from "@/modules/dashboard/components/deadLines";
import {
  humanise,
  useOpenProjectTakeoff,
} from "@/modules/dashboard/components/projectCard";

// One project in the Overdue or Upcoming deadlines panel. Clicking it opens its
// bill of quantities. An overdue row also says when it was supposed to be
// submitted ("was due 4 Dec").
export function DeadlineRow({
  project,
  overdue = false,
}: {
  project: RecentProject;
  overdue?: boolean;
}) {
  const openProjectTakeoff = useOpenProjectTakeoff();
  const dateInfo = project.dueDate ? formatDueDate(project.dueDate) : null;

  return (
    <button
      onClick={() => openProjectTakeoff(project.id)}
      className="group flex w-full cursor-pointer items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-[#242424] focus-visible:bg-[#242424] focus-visible:outline-none"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-[#f2efe6]">
          {project.name}
        </p>
        <p className="mt-0.5 truncate text-[13px] text-[#a8a496]">
          <span className="capitalize">{humanise(project.type)}</span>
          {overdue && project.dueDate ? (
            <>
              {" · was due "}
              <span className="font-medium text-[#f2efe6]">
                {formatShortDate(project.dueDate)}
              </span>
            </>
          ) : null}
        </p>
      </div>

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