import { useNavigate } from "react-router";
import { MdOutlineArrowRightAlt } from "react-icons/md";
import { useRecentProjects } from "@/modules/dashboard/components/useRecentProjects";
import { ProjectsList } from "@/modules/dashboard/components/projectList";
import { DeadlinePanels } from "@/modules/dashboard/components/deadlinePanel";
import { getActiveScope } from "@/common/storage/activeScope";
import { fontClass } from "@/modules/dashboard/components/darkTheme";

// Same size and look as the primary button in the header of Projects and Recipes
const primaryButtonLarge =
  "inline-flex h-10 cursor-pointer items-center gap-2 rounded-[2px] bg-[#f4e0ad] px-4 text-sm font-semibold text-[#1f1f1f] transition-colors hover:bg-[#fff1cc] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 focus-visible:outline-none";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/**
 * Landing screen of a company workspace, for someone doing takeoffs: on the
 * left the company's projects (search, paging) and on the right what is overdue
 * and what is due soon. Every project row opens that project's bill of
 * quantities.
 *
 * Everything on it is about one company, so a personal workspace (no company)
 * shows a message instead. The page fills whatever space the shell gives it.
 * TODO :: [backend] a personal dashboard, then drop the message.
 * TODO :: [feature] greet the user by first name (the design says "Alex").
 * TODO :: [backend] the old headline numbers (active projects, recipes,
 * completion rate, documents) and the recent activity feed are no longer on
 * this page. metrics.tsx, recentActivity.tsx and resumeBanner.tsx are unused;
 * keep them for a reports page, or delete them.
 */
export function DashBoardPage() {
  const { companyId } = getActiveScope();

  if (!companyId) {
    return (
      <div
        className={`flex flex-1 items-center justify-center bg-[#151515] p-4 ${fontClass}`}
      >
        <p className="text-sm text-[#a8a496]">
          Select a company workspace to see its dashboard.
        </p>
      </div>
    );
  }

  return <CompanyDashboard companyId={companyId} />;
}

// Split out so the projects hook only runs when there is a company
function CompanyDashboard({ companyId }: { companyId: string }) {
  const navigate = useNavigate();
  const { projects, isLoading, hasError, retry } = useRecentProjects(companyId);

  return (
    <div
      className={`flex h-full min-h-0 w-full flex-1 flex-col overflow-y-auto bg-[#151515] text-sm text-[#f2efe6] ${fontClass}`}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-6 px-7 pb-7 pt-8">
        {/* title and the one primary action, laid out like Projects and Recipes */}
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[26px] font-semibold leading-8 tracking-[-0.02em]">
              Dashboard
            </h1>
            <p className="mt-0.5 text-[#a8a496]">
              {greeting()}. Let&apos;s build on your progress.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              navigate("/projects");
            }}
            className={primaryButtonLarge}
          >
            Open Projects
            <MdOutlineArrowRightAlt size={18} />
          </button>
        </header>

        {/* Small screens stack; from lg up the two columns sit side by side and
            each list scrolls inside its own panel */}
        <div className="flex min-h-[560px] flex-1 flex-col gap-4 lg:flex-row">
          <div className="flex min-w-0 flex-col lg:min-h-0 lg:flex-[3_1_0]">
            <ProjectsList
              projects={projects}
              isLoading={isLoading}
              hasError={hasError}
              onRetry={retry}
            />
          </div>

          <DeadlinePanels
            projects={projects}
            isLoading={isLoading}
            hasError={hasError}
            onRetry={retry}
          />
        </div>
      </div>
    </div>
  );
}