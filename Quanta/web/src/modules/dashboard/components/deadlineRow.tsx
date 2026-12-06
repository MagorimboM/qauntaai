import { MdChevronRight } from "react-icons/md";
import type { RecentProject } from "@/modules/dashboard/contracts/dashboard.response.contract";
import { rowClass, rowChevron } from "@/modules/dashboard/components/darkTheme";
import {
  formatDueDate,
  formatShortDate,
  urgencyTextClass,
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
    <button onClick={() => openProjectTakeoff(project.id)} className={rowClass}>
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
          className={`min-w-16 shrink-0 text-right text-[13px] tabular-nums ${urgencyTextClass[dateInfo.urgency]}`}
        >
          {dateInfo.label}
        </span>
      ) : null}

      <span className={rowChevron}>
        <MdChevronRight size={16} />
      </span>
    </button>
  );
}