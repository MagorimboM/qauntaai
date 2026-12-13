/**
 * useRecentProjects.ts
 *
 * The useRecentProjects hook: loads the company's ten most recently updated
 * projects that are not yet complete, and reports whether it is loading,
 * whether the request failed, and a retry function.
 */

import { useEffect, useState } from "react";
import { getRecentProjects } from "@/modules/dashboard/api/api";
import type { RecentProjectsResponse } from "@/modules/dashboard/contracts/dashboard.response.contract";

// Put this at @/modules/dashboard/components/useRecentProjects
// It is the hook that was inside recentProjects.tsx, unchanged. The old
// RecentProjects panel is replaced by projectsList.tsx and deadlinePanels.tsx,
// so recentProjects.tsx can be deleted once nothing imports it.
//
// TODO :: [backend] This loads the company's ten most recently updated
// projects that are not yet complete, so the dashboard's project list and its
// deadline panels only see those ten. For the whole list, with search and
// paging, use the projects module's list endpoint. For deadlines that don't
// miss anything, a dedicated endpoint is better: every not-complete project
// that has a due date, with `dueDate` in each row.
// TODO :: [feature] "+ New Project" button. There is no create-project flow on
// the dashboard yet, so the button isn't shown.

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