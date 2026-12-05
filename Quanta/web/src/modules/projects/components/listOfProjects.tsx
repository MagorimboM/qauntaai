import { ProjectCard } from "@/modules/projects/components/projectCard";
import { LoadError } from "@/common/components/loadError";
import { primaryButton } from "@/modules/projects/components/projects.styles";
import type { ProjectSummary } from "@/modules/projects/contracts/projects.response.contracts";

// The projects of the current page, or a message saying why there are none.
// `searchTerm` tells "you have no projects yet" apart from "nothing matches
// your search".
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
  selectedId: string | null;
  onSelect: (projectId: string) => void;
  onCreate: () => void;
}) {
  if (isLoading) {
    return (
      <div>
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse border-b border-[#f0f0f1] px-3 py-3"
          >
            <div className="h-3.5 w-1/3 rounded bg-[#f5f5f6]" />
            <div className="mt-2 h-3 w-1/5 rounded bg-[#f5f5f6]" />
            <div className="mt-2.5 h-3 w-1/4 rounded bg-[#f5f5f6]" />
          </div>
        ))}
      </div>
    );
  }

  if (hasError) {
    return <LoadError message="Couldn't load your projects." onRetry={onRetry} />;
  }

  if (projects.length === 0) {
    return (
      <div className="flex min-h-64 w-full flex-col items-center justify-center gap-3 p-10 text-center">
        <p className="text-xs text-[#71717a]">
          {searchTerm
            ? `No projects match "${searchTerm}".`
            : "No projects yet."}
        </p>
        <button type="button" onClick={onCreate} className={primaryButton}>
          Create new project
        </button>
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