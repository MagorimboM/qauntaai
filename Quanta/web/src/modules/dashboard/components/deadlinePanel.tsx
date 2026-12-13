/**
 * deadlinePanel.tsx
 *
 * The right-hand column of the dashboard: two panels, "Overdue" (projects whose
 * due date has passed) and "Upcoming deadlines" (projects due today or later).
 * Each panel shows a loading skeleton, a load error with a retry, the list of
 * projects, or a message when the list is empty.
 */

import { useMemo } from "react";
import type { RecentProjectsResponse } from "@/modules/dashboard/contracts/dashboard.response.contract";
import { DashboardPanel } from "@/modules/dashboard/components/dashboardPanel";
import { DeadlineRow } from "@/modules/dashboard/components/deadlineRow";
import { PanelMessage } from "@/modules/dashboard/components/panelMessage";
import { splitDeadlines } from "@/modules/dashboard/components/deadLines";

function SkeletonRows({ count }: { count: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="flex min-h-14 items-center gap-3 px-5 py-3">
          <div className="flex-1 space-y-2">
            <div className="h-3 w-3/5 animate-pulse rounded-[2px] bg-[#2a2a2a]" />
            <div className="h-2.5 w-2/5 animate-pulse rounded-[2px] bg-[#2a2a2a]" />
          </div>
          <div className="h-2.5 w-12 shrink-0 animate-pulse rounded-[2px] bg-[#2a2a2a]" />
        </div>
      ))}
    </>
  );
}

// The right-hand column of the dashboard: what is late, then what is coming up.
// Both lists come from the project's `dueDate`; a project without one is in
// neither. Overdue shows how many are late and when each was due. Upcoming
// shows how many are due this week (today included), soonest first.
export function DeadlinePanels({
  projects,
  isLoading,
  hasError,
  onRetry,
}: {
  projects: RecentProjectsResponse;
  isLoading: boolean;
  hasError: boolean;
  onRetry?: () => void;
}) {
  const { overdue, upcoming, dueThisWeek } = useMemo(
    () => splitDeadlines(projects),
    [projects],
  );

  // No project has a due date at all (for example, the backend isn't sending
  // `dueDate` yet): say so, instead of "Nothing is overdue" which would be
  // untrue to claim
  const hasAnyDueDate = projects.some((project) => Boolean(project.dueDate));

  return (
    <div className="flex min-w-0 flex-col gap-4 lg:min-h-0 lg:flex-[2_1_0]">
      <DashboardPanel
        title="Overdue"
        label="Overdue projects"
        scroll={false}
        className="lg:max-h-[45%] lg:shrink-0"
        meta={
          !isLoading && overdue.length > 0 ? (
            <span className="rounded-[2px] border border-[#ff8a7a] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#ff8a7a]">{overdue.length} overdue</span>
          ) : null
        }
      >
        <div className="min-h-0 flex-1 divide-y divide-[#2a2a2a] overflow-y-auto [scrollbar-color:#3a3a3a_transparent] [scrollbar-width:thin]">
          {isLoading ? (
            <SkeletonRows count={2} />
          ) : hasError ? (
            <PanelMessage
              message="Couldn't load your projects."
              onRetry={onRetry}
            />
          ) : overdue.length > 0 ? (
            overdue.map((project) => (
              <DeadlineRow key={project.id} project={project} overdue />
            ))
          ) : (
            <PanelMessage
              message={
                hasAnyDueDate
                  ? "Nothing is overdue."
                  : "No projects have a due date yet."
              }
            />
          )}
        </div>
      </DashboardPanel>

      <DashboardPanel
        title="Upcoming deadlines"
        label="Upcoming deadlines"
        scroll={false}
        className="lg:flex-1"
        meta={
          !isLoading && dueThisWeek > 0 ? (
            <span className="rounded-[2px] border border-[#f4e0ad] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#f4e0ad]">{dueThisWeek} due this week</span>
          ) : null
        }
      >
        <div className="min-h-0 flex-1 divide-y divide-[#2a2a2a] overflow-y-auto [scrollbar-color:#3a3a3a_transparent] [scrollbar-width:thin]">
          {isLoading ? (
            <SkeletonRows count={4} />
          ) : hasError ? (
            <PanelMessage
              message="Couldn't load your projects."
              onRetry={onRetry}
            />
          ) : upcoming.length > 0 ? (
            upcoming.map((project) => (
              <DeadlineRow key={project.id} project={project} />
            ))
          ) : (
            <PanelMessage
              message={
                hasAnyDueDate
                  ? "No upcoming deadlines."
                  : "Set a due date on a project to see it here."
              }
            />
          )}
        </div>
      </DashboardPanel>
    </div>
  );
}