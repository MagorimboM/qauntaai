/**
 * listOfProjects.tsx
 *
 * ListOfProjects: the rows of the projects page's list. It shows a loading
 * skeleton, a load error with a retry, a message when there are no projects
 * (or none match the search or filter), or the project cards.
 */

import { ProjectCard } from "@/modules/projects/components/projectCard";
import { LoadError } from "@/common/components/loadError";
import type { ProjectSummary } from "@/modules/projects/contracts/projects.response.contracts";

// The projects of the current page, or a message saying why there are none.
// `searchTerm` and `isFiltered` tell "you have no projects yet" apart from
// "nothing matches your search or filter".
//
// The page owns the selected project and the "new project" form, so this is
// only the list: `onSelect` says which card was clicked, `onCreate` is the
// empty-state button.
export function ListOfProjects({
  projects,
  isLoading,
  hasError = false,
  onRetry,
  searchTerm,
  isFiltered = false,
  selectedId,
  onSelect,
  onCreate,
}: {
  projects: ProjectSummary[];
  isLoading: boolean;
  // the request FAILED: say so (with a retry) instead of "No projects yet"
  hasError?: boolean;
  onRetry?: () => void;
  searchTerm: string;
  // a status filter other than "All" is on
  isFiltered?: boolean;
  selectedId: string | null;
  onSelect: (projectId: string) => void;
  onCreate: () => void;
}) {
  if (isLoading) {
    return (
      <div>
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex animate-pulse items-center gap-3.5 border-b border-[#2a2a2a] px-5 py-3"
          >
            <div className="flex-1">
              <div className="h-3.5 w-1/3 bg-[#262626]" />
              <div className="mt-2 h-3 w-1/5 bg-[#262626]" />
            </div>
            <div className="h-6 w-20 bg-[#262626]" />
            <div className="h-3 w-24 bg-[#262626]" />
          </div>
        ))}
      </div>
    );
  }

  if (hasError) {
    return <LoadError message="Couldn't load your projects." onRetry={onRetry} />;
  }

  if (projects.length === 0) {
    const narrowed = Boolean(searchTerm) || isFiltered;
    return (
      <div className="flex min-h-64 w-full flex-col items-center justify-center gap-3 p-10 text-center">
        <p className="text-sm text-[#a8a496]">
          {searchTerm
            ? `No projects match "${searchTerm}".`
            : isFiltered
              ? "No projects with this status."
              : "No projects yet."}
        </p>
        {!narrowed ? (
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] bg-[#f4e0ad] px-3 text-xs font-semibold text-[#1f1f1f] transition-colors hover:bg-[#fff1cc] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
          >
            Create new project
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div>
      {projects.map((project) => (
        <ProjectCard
          key={project.id}
          project={project}
          selected={project.id === selectedId}
          onSelect={() => onSelect(project.id)}
        />
      ))}
    </div>
  );
}