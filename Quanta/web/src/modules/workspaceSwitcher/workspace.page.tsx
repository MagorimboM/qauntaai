import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { useUser } from "@clerk/react";
import { PersonalWorkSpaceCard } from "@/modules/workspaceSwitcher/components/personalCard";
import { CompanyWorkSpaceCard } from "@/modules/workspaceSwitcher/components/companyWorkspacesCard";
import { CreateCompanyWorkspaceForm } from "@/modules/workspaceSwitcher/components/createCompanyWorkspace.form";
import { WorkspaceSwitcherSidebar } from "@/modules/workspaceSwitcher/components/workspaceSwitcherSidebar";
import { ProjectRow } from "@/modules/workspaceSwitcher/components/projectRow";
import { ToggleSwitch } from "@/modules/workspaceSwitcher/components/toggleSwitch";
import { WorkspaceEmptyState } from "@/modules/workspaceSwitcher/components/workspaceEmptyState";
import {
  SkeletonCompanyCard,
  SkeletonPersonalCard,
  SkeletonProjectRow,
} from "@/modules/workspaceSwitcher/components/workspaceSwitcherSkeleton";
import {
  SearchIcon,
  PlusIcon,
} from "@/modules/workspaceSwitcher/components/workspaceSwitcherIcons";
import type {
  CompanyWorkspace,
  PersonalWorkspace,
  ProjectSummary,
} from "@/modules/workspaceSwitcher/contracts/workspaceSwitcher.types";
import {
  getWorkspaces,
  getUserWorkspace,
  getAllProjects,
} from "@/modules/workspaceSwitcher/api/api";

// One of the three columns: a grey title strip over a white, scrolling body
function Panel({
  title,
  meta,
  children,
  footer,
}: {
  title: string;
  meta?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className="flex h-full min-h-0 flex-col rounded-xl border border-[#d4d4d8] bg-white">
      <div className="flex h-8 shrink-0 items-center justify-between rounded-t-xl border-b border-[#d4d4d8] bg-[#f5f5f6] px-3 text-[11px] font-medium text-[#52525b]">
        <h2>{title}</h2>
        {meta ? <span className="font-normal text-[#71717a]">{meta}</span> : null}
      </div>
      {children}
      {footer ? (
        <div className="shrink-0 rounded-b-xl border-t border-[#e4e4e7] p-2.5">
          {footer}
        </div>
      ) : null}
    </section>
  );
}

export function WorkspaceSwitcherPage() {
  const { user } = useUser();
  const userName = user?.firstName ?? "there";
  const navigate = useNavigate();
  const workspaceId = localStorage.getItem("workspaceId");

  useEffect(() => {
    if (workspaceId) {
      navigate("/dashboard");
    }
  }, []);

  const [workspaces, setWorkspaces] = useState<CompanyWorkspace[]>([]);
  const [personalWorkspace, setPersonalWorkspace] =
    useState<PersonalWorkspace | null>(null);
  const [allProjects, setAllProjects] = useState<ProjectSummary[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [search, setSearch] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [viewCreateCompanyWorkspaceForm, setViewCreateCompanyWorkspace] =
    useState(false);

  useEffect(() => {
    async function fetchAll() {
      setIsLoading(true);
      try {
        const [companyWorkspaces, userWorkspace, projects] = await Promise.all([
          getWorkspaces(),
          getUserWorkspace(),
          getAllProjects(),
        ]);

        // The lists must be real arrays. Anything else means the server answered
        // with something unexpected, so show an empty list instead of crashing.
        if (!Array.isArray(companyWorkspaces)) {
          console.error(
            "Expected a list of workspaces, got:",
            companyWorkspaces,
          );
        }
        setWorkspaces(
          Array.isArray(companyWorkspaces) ? companyWorkspaces : [],
        );
        setPersonalWorkspace(userWorkspace);
        setAllProjects(Array.isArray(projects) ? projects : []);
      } catch {
        // apiClient already reports the failure
      } finally {
        setIsLoading(false);
      }
    }

    fetchAll();
  }, []);

  const activeCompanies = useMemo(
    () =>
      workspaces.filter((w) =>
        w.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [workspaces, search],
  );
  const archivedCompanies = useMemo(
    () => workspaces.filter((w) => w.isArchived),
    [workspaces],
  );

  const hasNoWorkspaces =
    !isLoading &&
    workspaces.length === 0 &&
    (!personalWorkspace || personalWorkspace.id === "");
  function addNewWorkspace(company: any) {
    setWorkspaces((prev) => [...prev, company]);
  }

  const emptyMessage = "px-3 py-10 text-center text-[11px] text-[#71717a]";

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#f5f5f6] font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em] text-[#18181b] antialiased">
      <WorkspaceSwitcherSidebar />

      <header className="shrink-0 px-[18px] pt-5 pb-1">
        <h1 className="text-lg font-semibold tracking-[-0.02em] text-[#18181b]">
          Welcome back, {userName}.
        </h1>
        <p className="mt-1 text-xs text-[#71717a]">
          Select a workspace to continue.
        </p>
      </header>

      {hasNoWorkspaces ? (
        <WorkspaceEmptyState
          userName={userName}
          onCreateWorkspace={() => setViewCreateCompanyWorkspace(true)}
        />
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3.5 px-[18px] pt-3.5 pb-[18px] lg:grid-cols-[5fr_4fr_4fr]">
          {/* Panel 1: Companies */}
          <Panel
            title="Companies"
            meta={
              <span className="tabular-nums">
                {isLoading ? "" : activeCompanies.length}
              </span>
            }
            footer={
              <button
                onClick={() => setViewCreateCompanyWorkspace(true)}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#c2410c] px-3 text-xs font-medium text-white transition-colors hover:bg-[#9a3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]/30"
              >
                <PlusIcon />
                Create New Workspace
              </button>
            }
          >
            <div className="shrink-0 border-b border-[#f0f0f1] p-2.5">
              <label className="flex h-7 items-center gap-[7px] rounded-lg border border-[#d4d4d8] bg-white px-[7px] text-[#a1a1aa] transition focus-within:border-[#c2410c] focus-within:ring-2 focus-within:ring-[#c2410c]/10">
                <SearchIcon />
                <input
                  type="text"
                  placeholder="Filter companies…"
                  aria-label="Filter companies"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-[#18181b] outline-0 placeholder:text-[#a1a1aa]"
                />
              </label>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:#d4d4d8_transparent] [scrollbar-width:thin]">
              {isLoading ? (
                <div>
                  <SkeletonCompanyCard />
                  <SkeletonCompanyCard />
                  <SkeletonCompanyCard />
                </div>
              ) : activeCompanies.length > 0 ? (
                <div>
                  {activeCompanies.map((w) => (
                    <CompanyWorkSpaceCard
                      key={w.id}
                      id={w.id}
                      companyId={w.companyId}
                      companyName={w.name}
                      numberOfProjects={w.numberOfProjects}
                      numberOfRecipes={w.numberOfRecipes}
                      lastActivity={w.lastActivity}
                    />
                  ))}
                </div>
              ) : (
                <p className={emptyMessage}>
                  {search
                    ? `No companies match "${search}"`
                    : "No company workspaces yet"}
                </p>
              )}

              {archivedCompanies.length > 0 && !isLoading ? (
                <div className="border-t border-[#f0f0f1] px-3 py-2.5">
                  <ToggleSwitch
                    checked={showArchived}
                    onChange={() => setShowArchived((prev) => !prev)}
                    label={`Show archived (${archivedCompanies.length})`}
                  />
                  {showArchived ? (
                    <div className="-mx-3 mt-2.5">
                      {archivedCompanies.map((w) => (
                        <div key={w.id} className="opacity-60">
                          <CompanyWorkSpaceCard
                            id={w.id}
                            companyId={w.companyId}
                            companyName={w.name}
                            numberOfProjects={w.numberOfProjects}
                            numberOfRecipes={w.numberOfRecipes}
                            lastActivity={w.lastActivity}
                          />
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </Panel>

          {/* Panel 2: Personal */}
          <Panel title="Personal">
            <div className="min-h-0 flex-1 overflow-y-auto">
              {isLoading ? (
                <SkeletonPersonalCard />
              ) : personalWorkspace && personalWorkspace.id ? (
                <PersonalWorkSpaceCard
                  id={personalWorkspace.id}
                  numberOfProjects={personalWorkspace.numberOfProjects}
                  numberOfRecipes={personalWorkspace.numberOfRecipes}
                  lastActivity={personalWorkspace.lastActivity}
                />
              ) : (
                <p className={emptyMessage}>No personal workspace yet.</p>
              )}
            </div>
          </Panel>

          {/* Panel 3: All projects */}
          <Panel title="All projects" meta="by due date">
            <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:#d4d4d8_transparent] [scrollbar-width:thin]">
              {isLoading ? (
                <>
                  <SkeletonProjectRow />
                  <SkeletonProjectRow />
                  <SkeletonProjectRow />
                  <SkeletonProjectRow />
                </>
              ) : allProjects.length > 0 ? (
                allProjects.map((p) => <ProjectRow key={p.id} project={p} />)
              ) : (
                <p className={emptyMessage}>No active projects.</p>
              )}
            </div>
          </Panel>
        </div>
      )}

      {viewCreateCompanyWorkspaceForm ? (
        <CreateCompanyWorkspaceForm
          onClose={() => setViewCreateCompanyWorkspace(false)}
          addToList={addNewWorkspace}
        />
      ) : null}
    </div>
  );
}