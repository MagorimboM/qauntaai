/**
 * projects.page.tsx
 *
 * ProjectsPage: the projects page of a company workspace. A searchable,
 * status-filtered, paged list of the company's projects on the left, the
 * selected project's details on the right, and a "+ New project" button that
 * opens the new project form. In a personal workspace (no company) it shows a
 * message asking the user to select a company workspace.
 */

import { useEffect, useRef, useState } from "react";
import { SearchBarComp } from "@/modules/projects/components/searchBarComp";
import { ListOfProjects } from "@/modules/projects/components/listOfProjects";
import { ProjectDetailCard } from "@/modules/projects/components/projectDetailCard";
import { NewProjectForm } from "@/modules/projects/components/newProject.form";
import { getListOfProjects } from "@/modules/projects/api/api";
import type {
  ProjectSummary,
  StatusFilter,
} from "@/modules/projects/contracts/projects.response.contracts";
import { getActiveScope } from "@/common/storage/activeScope";

const PAGE_SIZE = 10;

// TODO :: [backend] The list endpoint must accept `status` ("in_progress" or
// "completed") and filter on it, and GetListOfProjectsRequest needs
// `status?: string` (and api.ts must pass it as a param). Confirm these values
// match what the database stores. Until then the pills have no effect.
const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
];

// Up to five page numbers around the current page: 1 2 3 4 5, or 4 5 6 7 8
function pageWindow(current: number, total: number): number[] {
  const size = 5;
  const end = Math.min(total, Math.max(1, current - 2) + size - 1);
  const start = Math.max(1, end - size + 1);
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

/**
 * The list of the company's projects, each one a quantity takeoff. The user
 * can search them, filter by status, page through them, select one to see its
 * details, and open its bill of quantities.
 *
 * The page is about one company, so a personal workspace (no company) shows a
 * message instead. TODO :: [backend] personal projects (no company), then drop it.
 *
 * Documents and the AI assistant are not here: they act on one project, and a
 * list has no single "current project". They live on the takeoff page, where
 * the project is unambiguous.
 */
export function ProjectsPage() {
  const { companyId } = getActiveScope();

  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showNewProjectForm, setShowNewProjectForm] = useState<boolean>(false);
  // true when the last request FAILED, so the list doesn't say "No projects yet"
  const [loadError, setLoadError] = useState<boolean>(false);
  // Changing this remounts the search box, which is how its text is cleared
  const [searchKey, setSearchKey] = useState<number>(0);

  // Numbers each request so a slow, older answer can't overwrite a newer one
  // (typing a search and paging in quick succession)
  const latestRequest = useRef<number>(0);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const firstShown = totalCount === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const lastShown = Math.min(currentPage * PAGE_SIZE, totalCount);

  // Until one is clicked (or if the selected one is no longer on this page),
  // the first project on the page is the selected one
  const selectedProject =
    projects.find((project) => project.id === selectedId) ??
    projects[0] ??
    null;

  async function loadProjects(
    term: string,
    page: number,
    status: StatusFilter,
  ) {
    if (!companyId) return;
    const requestId = ++latestRequest.current;
    setIsLoading(true);
    setLoadError(false);
    try {
      const response = await getListOfProjects({
        companyId,
        term,
        page,
        limit: PAGE_SIZE,
        status: status === "all" ? undefined : status,
      });
      if (requestId !== latestRequest.current) return;
      setProjects(response.projects);
      setTotalCount(response.totalCount);
    } catch {
      // apiClient also reports the failure globally
      if (requestId === latestRequest.current) setLoadError(true);
    } finally {
      if (requestId === latestRequest.current) setIsLoading(false);
    }
  }

  // A different company starts from a clean slate: nothing of the previous
  // company's list, selection, search, filter or page is kept
  useEffect(() => {
    setProjects([]);
    setSelectedId(null);
    setSearchTerm("");
    setStatusFilter("all");
    setCurrentPage(1);
    setTotalCount(0);
    setSearchKey((key) => key + 1);
    loadProjects("", 1, "all");
    // Runs only when the company changes; loadProjects is a fresh closure on
    // that render, so it already sees the new companyId.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId]);

  // A new search always starts from the first page
  function handleSearch(term: string) {
    setSearchTerm(term);
    setCurrentPage(1);
    loadProjects(term, 1, statusFilter);
  }

  // So does a new filter
  function handleStatusFilter(status: StatusFilter) {
    if (status === statusFilter) return;
    setStatusFilter(status);
    setCurrentPage(1);
    loadProjects(searchTerm, 1, status);
  }

  function goToPage(page: number) {
    if (page < 1 || page > totalPages || page === currentPage) return;
    setCurrentPage(page);
    loadProjects(searchTerm, page, statusFilter);
  }

  // A project was just created. It may belong on any page (or not match the
  // current search or filter), so go back to the first page of the full list,
  // reload it, and select the new project.
  function handleProjectCreated(project: ProjectSummary) {
    setSearchTerm("");
    setSearchKey((key) => key + 1);
    setStatusFilter("all");
    setCurrentPage(1);
    setSelectedId(project.id);
    loadProjects("", 1, "all");
  }

  if (!companyId) {
    return (
      <div
        className="font-['Inter',ui-sans-serif,system-ui,sans-serif] text-sm tracking-[-0.01em] flex flex-1 items-center justify-center bg-[#151515] p-4"
      >
        <p className="text-sm text-[#a8a496]">
          Select a company workspace to see its projects.
        </p>
      </div>
    );
  }

  return (
    <div
      className="font-['Inter',ui-sans-serif,system-ui,sans-serif] text-sm tracking-[-0.01em] flex h-full w-full flex-col overflow-y-auto bg-[#151515] text-[#f2efe6]"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-6 px-7 pb-7 pt-8">
        {/* title and the one primary action */}
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[26px] font-semibold leading-8 tracking-[-0.02em]">
              Projects
            </h1>
            <p className="mt-0.5 text-[#a8a496]">
              Find a project, check its details, then open its bill of
              quantities.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewProjectForm(true)}
            className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] bg-[#f4e0ad] px-4 text-sm font-semibold text-[#1f1f1f] transition-colors hover:bg-[#fff1cc] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
          >
            + New project
          </button>
        </header>

        <div className="grid min-h-[560px] flex-1 grid-cols-[minmax(0,3fr)_minmax(340px,2fr)] gap-4">
          {/* the list: search and filter on top, rows, then the pages */}
          <section
            aria-label="Projects"
            className="flex min-h-0 min-w-0 flex-col border border-[#2a2a2a] bg-[#1f1f1f] overflow-hidden"
          >
            <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-[#2a2a2a] px-5 py-3.5">
              <div className="min-w-[220px] max-w-[340px] flex-1">
                <SearchBarComp key={searchKey} onSearch={handleSearch} />
              </div>

              <div
                role="group"
                aria-label="Filter by status"
                className="ml-auto flex gap-1.5"
              >
                {STATUS_FILTERS.map((filter) => {
                  const on = filter.value === statusFilter;
                  return (
                    <button
                      key={filter.value}
                      type="button"
                      aria-pressed={on}
                      onClick={() => handleStatusFilter(filter.value)}
                      className={`h-[30px] cursor-pointer rounded-[2px] border bg-transparent px-3 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 focus-visible:outline-none ${
                        on
                          ? "border-[#f4e0ad] font-semibold text-[#f4e0ad]"
                          : "border-[#2e2e2e] font-medium text-[#a8a496] hover:bg-[#262626]"
                      }`}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              <ListOfProjects
                projects={projects}
                isLoading={isLoading}
                hasError={loadError}
                onRetry={() =>
                  loadProjects(searchTerm, currentPage, statusFilter)
                }
                searchTerm={searchTerm}
                isFiltered={statusFilter !== "all"}
                selectedId={selectedProject?.id ?? null}
                onSelect={setSelectedId}
                onCreate={() => setShowNewProjectForm(true)}
              />
            </div>

            {totalCount > 0 ? (
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-[#2a2a2a] px-5 py-2.5">
                <p className="text-[13px] tabular-nums text-[#a8a496]">
                  {firstShown} to {lastShown} of {totalCount}
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className="h-[30px] min-w-[30px] cursor-pointer rounded-[2px] border border-[#3a3a3a] bg-transparent px-2.5 text-[13px] text-[#f2efe6] transition-colors hover:bg-[#262626] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:border-[#2a2a2a] disabled:text-[#8a8678] disabled:hover:bg-transparent"
                  >
                    Previous
                  </button>
                  {pageWindow(currentPage, totalPages).map((page) =>
                    page === currentPage ? (
                      <button
                        key={page}
                        type="button"
                        aria-current="page"
                        className="h-[30px] min-w-[30px] rounded-[2px] bg-[#f4e0ad] px-2.5 text-[13px] font-semibold text-[#1f1f1f]"
                      >
                        {page}
                      </button>
                    ) : (
                      <button
                        key={page}
                        type="button"
                        onClick={() => goToPage(page)}
                        className="h-[30px] min-w-[30px] cursor-pointer rounded-[2px] border border-[#3a3a3a] bg-transparent px-2.5 text-[13px] text-[#f2efe6] transition-colors hover:bg-[#262626] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:border-[#2a2a2a] disabled:text-[#8a8678] disabled:hover:bg-transparent"
                      >
                        {page}
                      </button>
                    ),
                  )}
                  <button
                    type="button"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    className="h-[30px] min-w-[30px] cursor-pointer rounded-[2px] border border-[#3a3a3a] bg-transparent px-2.5 text-[13px] text-[#f2efe6] transition-colors hover:bg-[#262626] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:border-[#2a2a2a] disabled:text-[#8a8678] disabled:hover:bg-transparent"
                  >
                    Next
                  </button>
                </div>
              </div>
            ) : null}
          </section>

          <ProjectDetailCard project={selectedProject} />
        </div>
      </div>

      {showNewProjectForm ? (
        <NewProjectForm
          addToProjectList={handleProjectCreated}
          onClose={() => setShowNewProjectForm(false)}
        />
      ) : null}
    </div>
  );
}