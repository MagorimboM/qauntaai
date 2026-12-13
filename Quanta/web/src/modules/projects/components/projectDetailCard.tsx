/**
 * projectDetailCard.tsx
 *
 * ProjectDetailCard: the right-hand panel of the projects page. It shows the
 * selected project's name, client, status, dates, client details and its site,
 * wind and building classes, with the button into its bill of quantities.
 */

import type { ReactNode } from "react";
import { MdOutlineArrowRightAlt, MdOutlineFolderOpen } from "react-icons/md";
import {
  formatLongDateTime,
  formatShortDate,
  humanise,
  isCompleted,
  StatusChip,
  useOpenProjectTakeoff,
} from "@/modules/projects/components/projectCard";
import type { DetailProject } from "@/modules/projects/contracts/projects.response.contracts";

// A value that isn't known yet
function Missing() {
  return <span className="font-normal text-[#8a8678]">&mdash;</span>;
}

function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="mb-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#a8a496]">
      {children}
    </h3>
  );
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-[9px]">
      <dt className="text-[#a8a496]">{label}</dt>
      <dd className="m-0 text-right font-medium text-[#f2efe6]">{children}</dd>
    </div>
  );
}

function ClassTile({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="min-w-0 flex-1 border border-[#2a2a2a] bg-[#151515] px-3 py-2.5">
      <div className="text-xs text-[#a8a496]">{label}</div>
      <div className="mt-0.5 truncate text-xl font-semibold leading-[26px] tracking-[-0.01em] text-[#f2efe6]">
        {value || <Missing />}
      </div>
    </div>
  );
}

// The right-hand panel of the projects page: the project selected in the list,
// with the way into its bill of quantities at the top.
export function ProjectDetailCard({ project }: { project: DetailProject | null }) {
  const openProjectTakeoff = useOpenProjectTakeoff();

  if (!project) {
    return (
      <aside
        className="flex min-h-0 min-w-0 flex-col border border-[#2a2a2a] bg-[#1f1f1f] items-center justify-center gap-1.5 p-8 text-center"
      >
        <span className="flex size-9 items-center justify-center rounded-[2px] border border-[#2e2e2e] bg-[#151515] text-[#8a8678]">
          <MdOutlineFolderOpen size={18} />
        </span>
        <p className="mt-1 text-sm font-medium text-[#f2efe6]">
          No project selected
        </p>
        <p className="text-xs text-[#a8a496]">
          Select a project to see its details here.
        </p>
      </aside>
    );
  }

  const completed = isCompleted(project.status);

  return (
    <aside
      aria-label="Project details"
      className="flex min-h-0 min-w-0 flex-col border border-[#2a2a2a] bg-[#1f1f1f] overflow-y-auto"
    >
      {/* name, client, status, and the way into the BOQ */}
      <div className="flex flex-col gap-3.5 border-b border-[#2a2a2a] p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold leading-6 tracking-[-0.01em] text-[#f2efe6]">
              {project.name}
            </h2>
            <p
              className={`mt-0.5 text-[#a8a496] ${
                project.clientName ? "" : "capitalize"
              }`}
            >
              {project.clientName || humanise(project.type)}
            </p>
          </div>
          <StatusChip status={project.status} />
        </div>

        <button
          type="button"
          onClick={() => openProjectTakeoff(project.id)}
          className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[2px] bg-[#f4e0ad] px-4 text-sm font-semibold text-[#1f1f1f] transition-colors hover:bg-[#fff1cc] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
        >
          Open bill of quantities
          <MdOutlineArrowRightAlt size={18} />
        </button>
      </div>

      <div className="border-b border-[#2a2a2a] px-5 py-4">
        <SectionHeading>Status</SectionHeading>
        <dl className="m-0">
          <DetailRow label="Status">
            <span className="capitalize">{humanise(project.status)}</span>
          </DetailRow>
          <DetailRow label="Last updated">
            {formatLongDateTime(project.updatedAt) || <Missing />}
          </DetailRow>
          <DetailRow label="Completed">
            {completed ? (
              project.completedAt ? (
                formatShortDate(project.completedAt)
              ) : (
                <Missing />
              )
            ) : (
              <span className="font-normal text-[#a8a496]">
                Not completed yet
              </span>
            )}
          </DetailRow>
          {project.numberOfLineItems !== undefined ? (
            <DetailRow label="Line items">
              <span className="tabular-nums">{project.numberOfLineItems}</span>
            </DetailRow>
          ) : null}
        </dl>
      </div>

      <div className="border-b border-[#2a2a2a] px-5 py-4">
        <SectionHeading>Client</SectionHeading>
        <dl className="m-0">
          <DetailRow label="Name">{project.clientName || <Missing />}</DetailRow>
          <DetailRow label="Address">
            {project.clientAddress || <Missing />}
          </DetailRow>
        </dl>
      </div>

      <div className="px-5 pb-5 pt-4">
        <SectionHeading>Site and building</SectionHeading>
        <div className="mt-2.5 flex gap-2.5">
          <ClassTile label="Site class" value={project.siteClass} />
          <ClassTile label="Wind class" value={project.windClass} />
          <ClassTile label="Building class" value={project.buildingClass} />
        </div>
      </div>
    </aside>
  );
}