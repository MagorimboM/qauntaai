/**
 * recentProjects.tsx
 *
 * The "Recently touched" dashboard panel, and the useRecentProjects hook that
 * loads the company's ten most recently updated projects that are not yet
 * complete. The hook reports loading, error and retry, so the panel never says
 * "No projects yet" when the request actually failed.
 */

import { useEffect, useState } from "react";
import { HiOutlineDocumentText } from "react-icons/hi";
import { ProjectCard } from "@/modules/dashboard/components/projectCard";
import { DashboardPanel } from "@/modules/dashboard/components/dashboardPanel";
import { LoadError } from "@/common/components/loadError";
import { getRecentProjects } from "@/modules/dashboard/api/api";
import type { RecentProjectsResponse } from "@/modules/dashboard/contracts/dashboard.response.contract";

// TODO :: [feature] "+ New Project" button. There is no create-project flow on
// the dashboard yet, so the button isn't shown.

// Loads the company's ten most recently updated projects that are not yet
// complete. The dashboard page calls this once and shares the result with the
// "continue taking off" banner and the list, so the projects load only once.
export function useRecentProjects(companyId: string) {
  const [projects, setProjects] = useState<RecentProjectsResponse>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  // true when the request FAILED, so the panel doesn't claim "No projects yet"
  const [hasError, setHasError] = useState<boolean>(false);
  // bumped by `retry` to run the effect again
  const [attempt, setAttempt] = useState<number>(0);

  useEffect(() => {
    // `cancelled` stops a slow answer for the previous company (or a previous
    // attempt) from landing after the user has moved on
    let cancelled = false;

    // A different company starts from a clean slate
    setProjects([]);
    setIsLoading(true);
    setHasError(false);

    async function loadRecentProjects() {
      try {
        const response = await getRecentProjects({ companyId });
        if (!cancelled) setProjects(response);
      } catch {
        // apiClient also reports the failure globally
        if (!cancelled) setHasError(true);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadRecentProjects();
    return () => {
      cancelled = true;
    };
  }, [companyId, attempt]);

  return {
    projects,
    isLoading,
    hasError,
    retry: () => setAttempt((count) => count + 1),
  };
}

// "Recently touched": the projects to jump straight back into
export function RecentProjects({
  projects,
  isLoading,
  hasError = false,
  onRetry,
}: {
  projects: RecentProjectsResponse;
  isLoading: boolean;
  hasError?: boolean;
  onRetry?: () => void;
}) {
  return (
    <DashboardPanel
      title="Recently touched"
      meta={isLoading ? "" : projects.length}
    >
      {projects.length > 0 ? (
        projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))
      ) : isLoading ? (
        Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="flex min-h-12 items-center gap-3 border-b border-[#f0f0f1] px-3 py-2"
          >
            <div className="flex-1 space-y-2">
              <div className="h-2.5 w-3/5 animate-pulse rounded bg-[#f0f0f1]" />
              <div className="h-2 w-2/5 animate-pulse rounded bg-[#f0f0f1]" />
            </div>
          </div>
        ))
      ) : hasError ? (
        <LoadError message="Couldn't load your projects." onRetry={onRetry} />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-1.5 px-3 py-10 text-center">
          <span className="grid size-8 place-items-center rounded-lg border border-[#e4e4e7] bg-[#f5f5f6] text-[#a1a1aa]">
            <HiOutlineDocumentText size={16} />
          </span>
          <p className="text-[11px] text-[#71717a]">No projects yet</p>
        </div>
      )}
    </DashboardPanel>
  );
}