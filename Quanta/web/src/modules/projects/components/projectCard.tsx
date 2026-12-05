import { MdOutlineArrowRightAlt } from "react-icons/md";
import { HiOutlineClock } from "react-icons/hi2";
import { useNavigate } from "react-router";
import { setActiveProject } from "@/common/storage/activeScope";
import { timeAgo } from "@/common/utils/timeAgo";
import { secondaryButton } from "@/modules/projects/components/projects.styles";

// Stored values look like "in_progress" or "single_storey"; shown with spaces,
// and the `capitalize` class gives them a capital letter.
export function humanise(value: string): string {
  return value.replace(/_/g, " ");
}

function testObservability() {
  throw new Error("clicked me");
}

// In-progress projects get the orange tint, everything else a quiet grey
export function statusBadgeClass(status: string): string {
  return status === "in_progress"
    ? "border-[#fed7aa] bg-[#fff7ed] text-[#c2410c]"
    : "border-[#e4e4e7] bg-[#f5f5f6] text-[#52525b]";
}

export const statusChip =
  "inline-flex h-5 items-center rounded-md border px-1.5 text-[11px] font-medium capitalize";

// Records the project as the active one and opens its takeoff. The company is
// already the active one (both lists are scoped to it).
export function useOpenProjectTakeoff() {
  const navigate = useNavigate();

  return function openProjectTakeoff(projectId: string) {
    setActiveProject(projectId);
    navigate("/projects/bill-of-quants");
  };
}

type ProjectCardProject = {
  id: string;
  name: string;
  type: string;
  status: string;
  updatedAt: string;
  numberOfLineItems?: number;
};

// One project, as a list row, shown on the dashboard and on the projects list.
//
// On the dashboard (no `onSelect`) clicking the row opens the takeoff. On the
// projects list `onSelect` is given: clicking the row only SELECTS it (the
// detail panel shows it) and the "Open takeoff" button opens it. `numberOfLineItems`
// is optional because the dashboard doesn't load it.
//
// NOTE :: the dashboard has its own copy of this card (dashboardNeutral/
// projectCard.tsx). Have the dashboard import this one so they can't drift.
export function ProjectCard({
  project,
  selected = false,
  onSelect,
}: {
  project: ProjectCardProject;
  selected?: boolean;
  onSelect?: () => void;
}) {
  const openProjectTakeoff = useOpenProjectTakeoff();

  function activate() {
    if (onSelect) onSelect();
    else openProjectTakeoff(project.id);
  }

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={activate}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      }}
      className={`group flex w-full cursor-pointer items-center justify-between gap-4 border-b border-l-2 border-b-[#f0f0f1] px-3 py-2.5 text-left outline-none transition-colors focus-visible:bg-[#fafafa] ${
        selected
          ? "border-l-[#c2410c] bg-[#fff7ed]"
          : "border-l-transparent hover:bg-[#fafafa]"
      }`}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h2
          className={`truncate text-xs font-medium ${
            selected ? "text-[#c2410c]" : "text-[#18181b]"
          }`}
        >
          {project.name}
        </h2>
        <p className="truncate text-[11px] capitalize text-[#71717a]">
          {humanise(project.type)}
        </p>
        <div className="mt-1 flex items-center gap-3 text-[11px] text-[#a1a1aa]">
          <p className="flex items-center gap-1">
            <HiOutlineClock size={12} /> Updated {timeAgo(project.updatedAt)}
          </p>
          {project.numberOfLineItems !== undefined ? (
            <p className="tabular-nums">
              {project.numberOfLineItems} item
              {project.numberOfLineItems === 1 ? "" : "s"}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span className={`${statusChip} ${statusBadgeClass(project.status)}`}>
          {humanise(project.status)}
        </span>

        {onSelect ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openProjectTakeoff(project.id);
              testObservability();
            }}
            className={`${secondaryButton} h-7 px-2.5`}
          >
            Open takeoff
            <MdOutlineArrowRightAlt size={16} />
          </button>
        ) : (
          <MdOutlineArrowRightAlt
            className="text-[#a1a1aa] transition-colors group-hover:text-[#c2410c]"
            size={18}
          />
        )}
      </div>
    </article>
  );
}