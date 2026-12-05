import { useEffect, useRef, useState } from "react";
import { MdAdd } from "react-icons/md";
import { SearchBarComp } from "@/modules/projects/components/searchBarComp";
import { ListOfProjects } from "@/modules/projects/components/listOfProjects";
import { ProjectDetailCard } from "@/modules/projects/components/projectDetailCard";
import { NewProjectForm } from "@/modules/projects/components/newProject.form";
import {
  fontClass,
  panelClass,
  panelTitleClass,
  primaryButton,
  secondaryButton,
} from "@/modules/projects/components/projects.styles";
import { getListOfProjects } from "@/modules/projects/api/api";
import type { ProjectSummary } from "@/modules/projects/contracts/projects.response.contracts";
import { getActiveScope } from "@/common/storage/activeScope";

const PAGE_SIZE = 10;

/**
 * The list of the company's projects, each one a quantity takeoff. The user
 * can search them, page through them, select one to see its details, and open
 * its takeoff.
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

  // Until one is clicked (or if the selected one is no longer on this page),
  // the first project on the page is the selected one
  const selectedProject =
    projects.find((project) => project.id === selectedId) ??
    projects[0] ??
    null;

  async function loadProjects(term: string, page: number) {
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
  // company's list, selection, search or page is kept
  useEffect(() => {
    setProjects([]);
    setSelectedId(null);
    setSearchTerm("");
    setCurrentPage(1);
    setTotalCount(0);
    setSearchKey((key) => key + 1);
    loadProjects("", 1);
    // Runs only when the company changes; loadProjects is a fresh closure on
    // that render, so it already sees the new companyId.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId]);

  // A new search always starts from the first page
  function handleSearch(term: string) {
    setSearchTerm(term);
    setCurrentPage(1);
    loadProjects(term, 1);
  }

  function goToPage(page: number) {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    loadProjects(searchTerm, page);
  }

  // A project was just created. It may belong on any page (or not match the
  // current search), so go back to the first page of the full list, reload it,
  // and select the new project.
  function handleProjectCreated(project: ProjectSummary) {
    setSearchTerm("");
    setSearchKey((key) => key + 1);
    setCurrentPage(1);
    setSelectedId(project.id);
    loadProjects("", 1);
  }

  if (!companyId) {
    return (
      <div
        className={`${fontClass} flex flex-1 items-center justify-center bg-[#f5f5f6] p-4`}
      >
        <p className="text-xs text-[#71717a]">
          Select a company workspace to see its projects.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`${fontClass} flex h-full w-full flex-col bg-[#f5f5f6] text-[#27272a]`}
    >
      {/* 48px top bar: title, search, new project */}
      <header className="flex h-12 shrink-0 items-center gap-3 border-b border-[#e4e4e7] bg-white/80 px-[18px] backdrop-blur-md">
        <h1 className="w-40 shrink-0 text-sm font-semibold text-[#18181b]">
          Projects
        </h1>

        <div className="mx-auto w-full max-w-md">
          <SearchBarComp key={searchKey} onSearch={handleSearch} />
        </div>

        <button
          type="button"
          onClick={() => setShowNewProjectForm(true)}
          className={`${primaryButton} shrink-0`}
        >
          <MdAdd size={14} />
          New project
        </button>
      </header>

      <main className="grid min-h-0 w-full flex-1 grid-cols-[minmax(0,1.86fr)_minmax(320px,1fr)] gap-3.5 px-[18px] py-3.5">
        <section className={`${panelClass} overflow-hidden`}>
          <div className={panelTitleClass}>
            <span>Active projects</span>
            <span className="font-normal tabular-nums text-[#71717a]">
              {totalCount} project{totalCount === 1 ? "" : "s"}
            </span>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            <ListOfProjects
              projects={projects}
              isLoading={isLoading}
              hasError={loadError}
              onRetry={() => loadProjects(searchTerm, currentPage)}
              searchTerm={searchTerm}
              selectedId={selectedProject?.id ?? null}
              onSelect={setSelectedId}
              onCreate={() => setShowNewProjectForm(true)}
            />
          </div>

          {totalCount > 0 ? (
            <div className="flex h-10 shrink-0 items-center justify-between border-t border-[#e4e4e7] bg-[#fafafa] px-3">
              <p className="text-[11px] tabular-nums text-[#71717a]">
                Page {currentPage} of {totalPages} — {totalCount} project
                {totalCount === 1 ? "" : "s"}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage <= 1}
                  className={`${secondaryButton} h-7`}
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  className={`${secondaryButton} h-7`}
                >
                  Next
                </button>
              </div>
            </div>
          ) : null}
        </section>

        <ProjectDetailCard project={selectedProject} />
      </main>

      {showNewProjectForm ? (
        <NewProjectForm
          addToProjectList={handleProjectCreated}
          onClose={() => setShowNewProjectForm(false)}
        />
      ) : null}
    </div>
  );
}