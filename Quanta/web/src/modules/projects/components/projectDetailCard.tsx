import type { ReactNode } from "react";
import { MdOutlineArrowRightAlt, MdOutlineFolderOpen } from "react-icons/md";
import {
  humanise,
  statusBadgeClass,
  statusChip,
  useOpenProjectTakeoff,
} from "@/modules/projects/components/projectCard";
import {
  panelClass,
  panelTitleClass,
  primaryButton,
} from "@/modules/projects/components/projects.styles";
import { timeAgo } from "@/common/utils/timeAgo";

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex h-9 items-center justify-between gap-3 border-b border-[#f0f0f1] px-3">
      <span className="text-[11px] text-[#71717a]">{label}</span>
      <span className="truncate text-xs capitalize tabular-nums text-[#18181b]">
        {children}
      </span>
    </div>
  );
}

// The right-hand panel of the projects page: the project selected in the list,
// and the way into its takeoff.
//
// TODO :: [backend] The design also shows site address, client, contact and
// email. The project list doesn't return those, so they aren't shown. Add them
// to ProjectSummary (or a get-one-project endpoint) and add a DetailRow each.
// (The old "Active" indicator is gone: it was hard-coded, not read from data.)
export function ProjectDetailCard({
  project,
}: {
  project: {
    id: string;
    name: string;
    type: string;
    status: string;
    updatedAt: string;
    numberOfLineItems?: number;
  } | null;
}) {
  const openProjectTakeoff = useOpenProjectTakeoff();

  if (!project) {
    return (
      <aside
        className={`${panelClass} items-center justify-center gap-1.5 p-8 text-center`}
      >
        <span className="flex size-9 items-center justify-center rounded-lg bg-[#f5f5f6] text-[#a1a1aa]">
          <MdOutlineFolderOpen size={18} />
        </span>
        <p className="mt-1 text-xs font-medium text-[#27272a]">
          No project selected
        </p>
        <p className="text-[11px] text-[#71717a]">
          Select a project to see its details here.
        </p>
      </aside>
    );
  }

  return (
    <aside className={`${panelClass} overflow-hidden`}>
      <div className={panelTitleClass}>
        <span>Selected project</span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="border-b border-[#f0f0f1] px-3 py-3">
          <h2 className="text-sm font-semibold leading-snug text-[#18181b]">
            {project.name}
          </h2>
          <p className="mt-1 text-[11px] text-[#71717a]">
            Project details and quantity takeoff workspace
          </p>
        </div>

        <DetailRow label="Project type">{humanise(project.type)}</DetailRow>
        <DetailRow label="Status">
          <span className={`${statusChip} ${statusBadgeClass(project.status)}`}>
            {humanise(project.status)}
          </span>
        </DetailRow>
        <DetailRow label="Last updated">
          <span className="normal-case">{timeAgo(project.updatedAt)}</span>
        </DetailRow>
        {project.numberOfLineItems !== undefined ? (
          <DetailRow label="Line items">{project.numberOfLineItems}</DetailRow>
        ) : null}

        <div className="m-3 rounded-lg border border-[#fed7aa] bg-[#fff7ed] p-3">
          <h3 className="text-xs font-medium text-[#18181b]">
            Bill of quantities (BOQ)
          </h3>
          <p className="mt-1 text-[11px] leading-relaxed text-[#52525b]">
            Launch the takeoff workspace to select recipes, punch in
            quantities, and manage line items.
          </p>
        </div>
      </div>

      <div className="shrink-0 border-t border-[#e4e4e7] bg-[#fafafa] p-3">
        <button
          type="button"
          onClick={() => openProjectTakeoff(project.id)}
          className={`${primaryButton} w-full`}
        >
          Open bill of quantities
          <MdOutlineArrowRightAlt size={16} />
        </button>
      </div>
    </aside>
  );
}