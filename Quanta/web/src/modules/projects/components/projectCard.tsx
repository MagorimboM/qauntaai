/**
 * projectCard.tsx
 *
 * ProjectCard: one project as a list row, with its name, client (or type),
 * status chip and updated or completed date. Used on the dashboard and on the
 * projects list. Also holds the helpers the project screens share: humanise,
 * isCompleted, formatShortDate, formatLongDateTime, statusBadgeClass,
 * StatusChip and useOpenProjectTakeoff.
 */

import { useNavigate } from "react-router";
import { setActiveProject } from "@/common/storage/activeScope";
import { timeAgo } from "@/common/utils/timeAgo";
import type { ProjectCardProject } from "@/modules/projects/contracts/projects.response.contracts";

// Stored values look like "in_progress" or "single_storey"; shown with spaces,
// and the `capitalize` class gives them a capital letter.
export function humanise(value: string): string {
  return value.replace(/_/g, " ");
}

// TODO :: confirm the stored value for a finished project (assumed
// "completed"); every other status is treated as still being worked on.
export function isCompleted(status: string): boolean {
  return status === "completed" || status === "complete";
}

// "28 Nov" (empty if the date can't be read)
export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-AU", { day: "numeric", month: "short" });
}

// "6 Dec 2026, 10:12 am" (empty if the date can't be read)
export function formatLongDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Still being worked on: outlined in gold. Completed: a quiet grey.
export function statusBadgeClass(status: string): string {
  return isCompleted(status)
    ? "border-[#3a3a3a] text-[#a8a496]"
    : "border-[#f4e0ad] text-[#f4e0ad]";
}

export function StatusChip({ status }: { status: string }) {
  return (
    <span className={`inline-flex h-6 items-center whitespace-nowrap rounded-[2px] border bg-transparent px-2.5 text-xs font-medium capitalize ${statusBadgeClass(status)}`}>
      {isCompleted(status) ? "✓ " : ""}
      {humanise(status)}
    </span>
  );
}

// Records the project as the active one and opens its takeoff. The company is
// already the active one (both lists are scoped to it).
export function useOpenProjectTakeoff() {
  const navigate = useNavigate();

  return function openProjectTakeoff(projectId: string) {
    setActiveProject(projectId);
    navigate("/projects/bill-of-quants");
  };
}

// One project, as a list row, shown on the dashboard and on the projects list.
//
// On the dashboard (no `onSelect`) clicking the row opens the takeoff. On the
// projects list `onSelect` is given: clicking the row only SELECTS it (the
// details panel shows it) and the panel's "Open bill of quantities" button
// opens it.
//
// The second line is the client's name; until the backend sends it, it is the
// project type.
//
// NOTE :: the dashboard has its own copy of this card (dashboardDark/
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

  const completedOn =
    isCompleted(project.status) && project.completedAt
      ? formatShortDate(project.completedAt)
      : "";
  const when = completedOn
    ? `Completed ${completedOn}`
    : `Updated ${timeAgo(project.updatedAt)}`;

  return (
    <article
      role="button"
      tabIndex={0}
      aria-current={selected ? "true" : undefined}
      onClick={activate}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      }}
      className={`flex w-full cursor-pointer items-center gap-3.5 border-b border-l-2 border-b-[#2a2a2a] px-5 py-3 text-left outline-none transition-colors focus-visible:bg-[#242424] ${
        selected
          ? "border-l-[#f4e0ad] bg-[#242424]"
          : "border-l-transparent hover:bg-[#242424]"
      }`}
    >
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-sm font-medium text-[#f2efe6]">
          {project.name}
        </h2>
        <p
          className={`truncate text-[13px] text-[#a8a496] ${
            project.clientName ? "" : "capitalize"
          }`}
        >
          {project.clientName || humanise(project.type)}
        </p>
      </div>

      <StatusChip status={project.status} />

      <span className="min-w-[116px] whitespace-nowrap text-right text-[13px] tabular-nums text-[#a8a496]">
        {when}
      </span>

      <span aria-hidden="true" className="text-base text-[#f4e0ad]">
        &rsaquo;
      </span>
    </article>
  );
}