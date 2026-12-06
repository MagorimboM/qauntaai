import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { useUser } from "@clerk/react";
import { PersonalWorkSpaceCard } from "@/modules/workspaceSwitcher/components/personalCard";
import { CompanyWorkSpaceCard } from "@/modules/workspaceSwitcher/components/companyWorkspacesCard";
import { CreateCompanyWorkspaceForm } from "@/modules/workspaceSwitcher/components/createCompanyWorkspace.form";
import { WorkspaceSwitcherSidebar } from "@/modules/workspaceSwitcher/components/workspaceSwitcherSidebar";
import { ProjectRow } from "@/modules/workspaceSwitcher/components/projectRow";
import { ToggleSwitch } from "@/modules/workspaceSwitcher/components/toggleSwitch";
import { Pagination } from "@/modules/workspaceSwitcher/components/pagination";
import { WorkspaceEmptyState } from "@/modules/workspaceSwitcher/components/workspaceEmptyState";
import {
  SkeletonCompanyCard,
  SkeletonProjectRow,
} from "@/modules/workspaceSwitcher/components/workspaceSwitcherSkeleton";
import {
  SearchIcon,
  PlusIcon,
} from "@/modules/workspaceSwitcher/components/workspaceSwitcherIcons";
import { splitDeadlines } from "@/modules/workspaceSwitcher/components/workspaceSwitcher.utils";
import {
  fontClass,
  panelClass,
  panelHeaderClass,
  panelTitleClass,
  primaryButton,
  emptyMessage,
  chipRed,
  chipGold,
} from "@/modules/workspaceSwitcher/components/workspaceSwitcher.styles";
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

// How many company workspaces show on one page of the list. The list fills the
// screen and scrolls inside its panel, so this can be generous.
const PAGE_SIZE = 10;

// TODO :: [backend] a "Continue where you left off" card (the last project the
// person opened, with its company and time) needs a `lastOpenedProject` per
// user from the API. Nothing records that today, so the card is left out.

// A panel: a dark card with a title bar. The title bar can carry a count chip
// or a button on its right.
function Panel({
  title,
  meta,
  children,
  label,
  className = "",
}: {
  title: ReactNode;
  meta?: ReactNode;
  children: ReactNode;
  label?: string;
  className?: string;
}) {
  return (
    <section
      aria-label={label}
      className={`${panelClass} flex flex-col ${className}`}
    >
      <div className={`${panelHeaderClass} shrink-0`}>
        <h2 className={panelTitleClass}>{title}</h2>
        {meta ? <div className="shrink-0">{meta}</div> : null}
      </div>
      {children}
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
  const [page, setPage] = useState<number>(1);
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

  // The companies that match the search. Archived ones are kept out of the main
  // list and shown under the toggle instead (before, they appeared in both).
  const activeCompanies = useMemo(
    () =>
      workspaces.filter(
        (w) =>
          !w.isArchived && w.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [workspaces, search],
  );
  const archivedCompanies = useMemo(
    () => workspaces.filter((w) => w.isArchived),
    [workspaces],
  );

  // One page of the list. The page is held inside the real range, so removing
  // companies or searching can never leave the list on an empty page.
  const totalPages = Math.max(1, Math.ceil(activeCompanies.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleCompanies = activeCompanies.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  // The personal workspace is the first row of the list, hidden only when a
  // search doesn't match its name
  const showPersonalRow =
    Boolean(personalWorkspace && personalWorkspace.id) &&
    "my workspace".includes(search.trim().toLowerCase());

  // The two deadline panels
  const { overdue, upcoming, dueThisWeek } = useMemo(
    () => splitDeadlines(allProjects),
    [allProjects],
  );

  const hasNoWorkspaces =
    !isLoading &&
    workspaces.length === 0 &&
    (!personalWorkspace || personalWorkspace.id === "");
  function addNewWorkspace(company: any) {
    setWorkspaces((prev) => [...prev, company]);
  }

  const listIsEmpty = visibleCompanies.length === 0 && !showPersonalRow;

  return (
    <div
      className={`flex min-h-screen flex-col bg-[#151515] text-sm text-[#f2efe6] antialiased lg:h-screen lg:overflow-hidden ${fontClass}`}
    >
      <WorkspaceSwitcherSidebar />

      {hasNoWorkspaces ? (
        <WorkspaceEmptyState
          userName={userName}
          onCreateWorkspace={() => setViewCreateCompanyWorkspace(true)}
        />
      ) : (
        <main className="flex w-full flex-1 flex-col px-7 pt-8 pb-7 lg:min-h-0">
          <header className="shrink-0">
            <h1 className="text-[26px] leading-8 font-semibold tracking-[-0.02em] text-[#f2efe6]">
              Welcome back, {userName}.
            </h1>
            <p className="mt-0.5 text-sm text-[#a8a496]">
              Choose a workspace, or see what is due.
            </p>
          </header>

          <div className="mt-6 flex flex-col gap-4 lg:min-h-0 lg:flex-1 lg:flex-row">
            {/* Left: the workspaces to choose from */}
            <div className="flex min-w-0 flex-col lg:min-h-0 lg:flex-[3_1_0]">
              <Panel
                className="lg:min-h-0 lg:flex-1"
                title={
                  <>
                    Workspaces{" "}
                    <span className="font-normal tabular-nums text-[#a8a496]">
                      {isLoading ? "" : activeCompanies.length}
                    </span>
                  </>
                }
                meta={
                  <button
                    onClick={() => setViewCreateCompanyWorkspace(true)}
                    className={primaryButton}
                  >
                    <PlusIcon />
                    New workspace
                  </button>
                }
              >
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#2a2a2a] px-5 py-3">
                  <label className="flex h-9 min-w-[240px] max-w-[360px] flex-1 items-center gap-2 rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-[#8a8678] transition focus-within:border-[#f4e0ad] focus-within:ring-2 focus-within:ring-[#f4e0ad]/15">
                    <SearchIcon />
                    <input
                      type="text"
                      placeholder="Search workspaces"
                      aria-label="Search workspaces"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                      }}
                      className="min-w-0 flex-1 bg-transparent text-sm text-[#f2efe6] outline-0 placeholder:text-[#8a8678]"
                    />
                  </label>

                  {archivedCompanies.length > 0 && !isLoading ? (
                    <ToggleSwitch
                      checked={showArchived}
                      onChange={() => setShowArchived((prev) => !prev)}
                      label={`Show archived (${archivedCompanies.length})`}
                    />
                  ) : null}
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:#3a3a3a_transparent] [scrollbar-width:thin]">
                <div className="divide-y divide-[#2a2a2a]">
                  {isLoading ? (
                    <>
                      <SkeletonCompanyCard />
                      <SkeletonCompanyCard />
                      <SkeletonCompanyCard />
                    </>
                  ) : (
                    <>
                      {showPersonalRow && personalWorkspace ? (
                        <PersonalWorkSpaceCard
                          id={personalWorkspace.id}
                          numberOfProjects={personalWorkspace.numberOfProjects}
                          numberOfRecipes={personalWorkspace.numberOfRecipes}
                          lastActivity={personalWorkspace.lastActivity}
                        />
                      ) : null}

                      {visibleCompanies.map((w) => (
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

                      {listIsEmpty ? (
                        <p className={emptyMessage}>
                          {search
                            ? `No workspaces match "${search}"`
                            : "No company workspaces yet"}
                        </p>
                      ) : null}
                    </>
                  )}
                </div>

                {showArchived && archivedCompanies.length > 0 && !isLoading ? (
                  <div className="border-t border-[#2a2a2a]">
                    <p className="px-5 pt-3 pb-1 text-xs text-[#a8a496]">
                      Archived
                    </p>
                    <div className="divide-y divide-[#2a2a2a]">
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
                  </div>
                ) : null}
                </div>

                {!isLoading && activeCompanies.length > 0 ? (
                  <Pagination
                    page={currentPage}
                    pageSize={PAGE_SIZE}
                    total={activeCompanies.length}
                    onChange={setPage}
                  />
                ) : null}
              </Panel>
            </div>

            {/* Right: what is late, then what is coming up */}
            <div className="flex min-w-0 flex-col gap-4 lg:min-h-0 lg:flex-[2_1_0]">
              <Panel
                title="Overdue"
                label="Overdue projects"
                className="lg:max-h-[45%] lg:shrink-0"
                meta={
                  !isLoading && overdue.length > 0 ? (
                    <span className={chipRed}>{overdue.length} overdue</span>
                  ) : null
                }
              >
                <div className="min-h-0 flex-1 divide-y divide-[#2a2a2a] overflow-y-auto [scrollbar-color:#3a3a3a_transparent] [scrollbar-width:thin]">
                  {isLoading ? (
                    <>
                      <SkeletonProjectRow />
                      <SkeletonProjectRow />
                    </>
                  ) : overdue.length > 0 ? (
                    overdue.map((p) => (
                      <ProjectRow key={p.id} project={p} overdue />
                    ))
                  ) : (
                    <p className={emptyMessage}>Nothing is overdue.</p>
                  )}
                </div>
              </Panel>

              <Panel
                title="Upcoming deadlines"
                label="Upcoming deadlines"
                className="lg:min-h-0 lg:flex-1"
                meta={
                  !isLoading && dueThisWeek > 0 ? (
                    <span className={chipGold}>{dueThisWeek} due this week</span>
                  ) : null
                }
              >
                <div className="min-h-0 flex-1 divide-y divide-[#2a2a2a] overflow-y-auto [scrollbar-color:#3a3a3a_transparent] [scrollbar-width:thin]">
                  {isLoading ? (
                    <>
                      <SkeletonProjectRow />
                      <SkeletonProjectRow />
                      <SkeletonProjectRow />
                      <SkeletonProjectRow />
                    </>
                  ) : upcoming.length > 0 ? (
                    upcoming.map((p) => <ProjectRow key={p.id} project={p} />)
                  ) : (
                    <p className={emptyMessage}>No upcoming deadlines.</p>
                  )}
                </div>
              </Panel>
            </div>
          </div>
        </main>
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