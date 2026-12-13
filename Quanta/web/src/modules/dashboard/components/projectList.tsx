/**
 * projectList.tsx
 *
 * The dashboard's Projects panel: the company's projects with a search box and
 * paging. Search and paging run on the list that is already loaded. Clicking a
 * project row opens that project's bill of quantities.
 */

import { useMemo, useState } from "react";
import { MdSearch } from "react-icons/md";
import type { RecentProjectsResponse } from "@/modules/dashboard/contracts/dashboard.response.contract";
import { DashboardPanel } from "@/modules/dashboard/components/dashboardPanel";
import {
  ProjectCard,
  humanise,
} from "@/modules/dashboard/components/projectCard";
import { PanelMessage } from "@/modules/dashboard/components/panelMessage";
import { Pagination } from "@/modules/dashboard/components/pagination";

// How many projects show on one page of the list
const PAGE_SIZE = 10;

// The company's projects, with a search box and paging. Clicking a row opens
// that project's bill of quantities. Search and paging happen here on the
// loaded list; see the TODO in useRecentProjects.ts about loading every project.
export function ProjectsList({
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
  const [search, setSearch] = useState("");
  const [page, setPage] = useState<number>(1);

  // Matches the project's name or its type ("single storey")
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return projects;
    return projects.filter(
      (project) =>
        project.name.toLowerCase().includes(query) ||
        humanise(project.type).toLowerCase().includes(query),
    );
  }, [projects, search]);

  // One page of the list, held inside the real range so searching can never
  // leave the list on an empty page
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <DashboardPanel
      title={
        <>
          Projects{" "}
          <span className="font-normal tabular-nums text-[#a8a496]">
            {isLoading ? "" : filtered.length}
          </span>
        </>
      }
      scroll={false}
      className="lg:flex-1"
    >
      <div className="shrink-0 border-b border-[#2a2a2a] px-5 py-3">
        <label className="flex h-9 max-w-[360px] items-center gap-2 rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-[#8a8678] transition focus-within:border-[#f4e0ad] focus-within:ring-2 focus-within:ring-[#f4e0ad]/15">
          <MdSearch size={16} />
          <input
            type="text"
            placeholder="Search projects"
            aria-label="Search projects"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="min-w-0 flex-1 bg-transparent text-sm text-[#f2efe6] outline-0 placeholder:text-[#8a8678]"
          />
        </label>
      </div>

      <div className="min-h-0 flex-1 divide-y divide-[#2a2a2a] overflow-y-auto [scrollbar-color:#3a3a3a_transparent] [scrollbar-width:thin]">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex min-h-14 items-center gap-3 px-5 py-3">
              <div className="flex-1 space-y-2">
                <div className="h-3 w-3/5 animate-pulse rounded-[2px] bg-[#2a2a2a]" />
                <div className="h-2.5 w-2/5 animate-pulse rounded-[2px] bg-[#2a2a2a]" />
              </div>
            </div>
          ))
        ) : hasError ? (
          <PanelMessage message="Couldn't load your projects." onRetry={onRetry} />
        ) : visible.length > 0 ? (
          visible.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))
        ) : (
          <PanelMessage
            message={
              search ? `No projects match "${search}"` : "No projects yet"
            }
          />
        )}
      </div>

      {!isLoading && !hasError && filtered.length > 0 ? (
        <Pagination
          page={currentPage}
          pageSize={PAGE_SIZE}
          total={filtered.length}
          onChange={setPage}
        />
      ) : null}
    </DashboardPanel>
  );
}