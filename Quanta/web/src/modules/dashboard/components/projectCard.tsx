import { MdChevronRight } from "react-icons/md";
import { useNavigate } from "react-router";
import type { RecentProject } from "@/modules/dashboard/contracts/dashboard.response.contract";
import { setActiveProject } from "@/common/storage/activeScope";
import { timeAgo } from "@/common/utils/timeAgo";

// Stored values look like "in_progress" or "single_storey"; shown with spaces,
// and the `capitalize` class gives them a capital letter.
function humanise(value: string): string {
  return value.replace(/_/g, " ");
}

// In progress takes the accent tint; anything else (drafts, completed) is grey
function statusClass(status: string): string {
  if (status === "in_progress") return "bg-[#fff7ed] text-[#c2410c]";
  return "bg-[#f4f4f5] text-[#52525b]";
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

// One project on the dashboard, as a row. Clicking it opens that project's takeoff.
//
// TODO :: [backend] The design also shows a project number ("PRJ-204"), the
// client name and a "128 line items" pill. The recent projects contract
// doesn't have them, so the type and update time are shown instead.
export function ProjectCard({ project }: { project: RecentProject }) {
  const openProjectTakeoff = useOpenProjectTakeoff();

  return (
    <button
      onClick={() => openProjectTakeoff(project.id)}
      className="group flex w-full cursor-pointer items-center gap-3 border-b border-[#f0f0f1] px-3 py-2.5 text-left transition-colors hover:bg-[#fafafa] focus-visible:bg-[#fafafa] focus-visible:outline-none"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="min-w-0 flex-1 truncate text-xs font-medium text-[#18181b]">
            {project.name}
          </h3>
          <span
            className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-medium capitalize ${statusClass(project.status)}`}
          >
            {humanise(project.status)}
          </span>
        </div>
        <p className="mt-0.5 truncate text-[11px] text-[#71717a]">
          <span className="capitalize">{humanise(project.type)}</span>
          {" · "}Updated {timeAgo(project.updatedAt)}
        </p>
      </div>
      <MdChevronRight
        size={16}
        className="shrink-0 text-[#a1a1aa] transition-colors group-hover:text-[#c2410c]"
      />
    </button>
  );
}