import { useNavigate } from "react-router";
import { MdOutlineArrowRightAlt } from "react-icons/md";
import { Metrics } from "@/modules/dashboard/components/metrics";
import { ResumeBanner } from "@/modules/dashboard/components/resumeBanner";
import {
  RecentProjects,
  useRecentProjects,
} from "@/modules/dashboard/components/recentProjects";
import { RecentActivity } from "@/modules/dashboard/components/recentActivity";
import { getActiveScope } from "@/common/storage/activeScope";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/**
 * Landing screen of a company workspace: the headline numbers, the project to
 * continue, what changed recently, and the projects the user touched last.
 *
 * Everything on it is about one company, so a personal workspace (no company)
 * shows a message instead. The page fills whatever space the shell gives it.
 * TODO :: [backend] a personal dashboard, then drop the message.
 * TODO :: [feature] greet the user by first name (the design says "Alex").
 */



export function DashBoardPage() {
  const { companyId } = getActiveScope();

  if (!companyId) {
    return (
      <div className="flex flex-1 items-center justify-center bg-[#f5f5f6] p-4">
        <p className="text-xs text-[#71717a]">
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
    <div className="flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden bg-[#f5f5f6] font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em] text-[#18181b]">
      <header className="relative z-20 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[#e4e4e7] bg-white/80 px-[18px] backdrop-blur-md">
        <div className="flex items-center gap-3">
          <h1 className="text-sm font-semibold tracking-[-0.01em]">
            Dashboard
          </h1>
          <span className="h-3 w-px bg-[#e4e4e7]" />
          <p className="text-[#71717a]">
            {greeting()}. Let&apos;s build on your progress.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            navigate("/projects");
           
          }}
          className="flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#c2410c] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#9a3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]/30"
        >
          Open Projects
          <MdOutlineArrowRightAlt size={18} />
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-[18px] py-3.5 [scrollbar-color:#d4d4d8_transparent] [scrollbar-width:thin]">
        <Metrics companyId={companyId} />

        {projects.length > 0 ? <ResumeBanner project={projects[0]} /> : null}

        <div className="grid min-h-[320px] flex-1 grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)]">
          <RecentActivity companyId={companyId} />
          <RecentProjects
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
