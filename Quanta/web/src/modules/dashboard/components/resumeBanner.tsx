/**
 * resumeBanner.tsx
 *
 * ResumeBanner: the "Continue taking off" banner, showing the project worked on
 * most recently with one button straight into its bill of quantities.
 */

import { MdOutlineArrowRightAlt } from "react-icons/md";
import { timeAgo } from "@/common/utils/timeAgo";
import type { RecentProject } from "@/modules/dashboard/contracts/dashboard.response.contract";
import { useOpenProjectTakeoff } from "@/modules/dashboard/components/projectCard";

/**
 * "Continue taking off": the project worked on most recently, with one button
 * straight into its bill of quantities. Not shown until there is a project.
 * It uses the same orange tint and left edge as the takeoff grid's add row.
 *
 * TODO :: [backend] The design shows the project number and client name
 * beside the title, and adds "Last recipe added: …" to the line under
 * the name. Nothing records that yet, so only the last-edited time is shown.
 */
export function ResumeBanner({ project }: { project: RecentProject }) {
  const openProjectTakeoff = useOpenProjectTakeoff();

  return (
    <section className="flex shrink-0 items-center justify-between gap-6 rounded-xl border border-l-2 border-[#fed7aa] border-l-[#c2410c] bg-[#fff7ed] px-4 py-3.5">
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#c2410c]">
          Continue taking off
        </p>
        <div className="mt-1.5 flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h2 className="truncate text-sm font-semibold tracking-[-0.01em] text-[#18181b]">
            {project.name}
          </h2>
          <span className="text-[11px] capitalize text-[#71717a]">
            {project.type.replace(/_/g, " ")}
          </span>
        </div>
        <p className="mt-0.5 text-[11px] text-[#71717a]">
          Last edited {timeAgo(project.updatedAt)}
        </p>
      </div>

      <button
        type="button"
        onClick={() => openProjectTakeoff(project.id)}
        className="flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#c2410c] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#9a3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]/30"
      >
        Resume Bill of Quantities
        <MdOutlineArrowRightAlt size={18} />
      </button>
    </section>
  );
}