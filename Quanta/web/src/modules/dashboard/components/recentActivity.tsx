import { useEffect, useState } from "react";
import { HiOutlineClock } from "react-icons/hi2";
import { getRecentActivity } from "@/modules/dashboard/api/api";
import type { RecentActivityResponse } from "@/modules/dashboard/contracts/dashboard.response.contract";
import { DashboardPanel } from "@/modules/dashboard/components/dashboardPanel";
import { timeAgo } from "@/common/utils/timeAgo";

// TODO :: [backend] Nothing writes to the audit_logs table yet, so this panel
// is always empty. Each change to a takeoff, recipe or document needs to add a
// row. Settle on how `action` and `entityType` are worded when that is built,
// because they are shown here as written.
//
// TODO :: [backend] The design has a "Line items punched in (last 14 days)"
// chart and a "Most used recipes" list in this area. Neither has an endpoint
// yet, so this panel (the real audit trail) takes their place.

// The latest recorded changes for the company, newest first: who did what to
// which kind of record, and how long ago. This is the company's audit trail.
export function RecentActivity({ companyId }: { companyId: string }) {
  const [activity, setActivity] = useState<RecentActivityResponse>([]);

  useEffect(() => {
    async function loadActivity() {
      try {
        const response = await getRecentActivity({ companyId });
        setActivity(response);
      } catch {
        // apiClient already reports the failure; the list stays empty
      }
    }

    loadActivity();
  }, [companyId]);

  return (
    <DashboardPanel title="Recent activity">
      {activity.length > 0 ? (
        activity.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3 border-b border-[#f0f0f1] px-3 py-2.5 transition-colors hover:bg-[#fafafa]"
          >
            <p className="min-w-0 truncate text-xs text-[#18181b]">
              <span className="font-medium">{item.userName}</span>{" "}
              <span className="text-[#71717a]">{item.action}</span>{" "}
              <span className="rounded-md bg-[#f4f4f5] px-1.5 py-0.5 text-[10px] font-medium text-[#52525b]">
                {item.entityType}
              </span>
            </p>
            <span className="shrink-0 whitespace-nowrap text-[11px] tabular-nums text-[#71717a]">
              {timeAgo(item.changedAt)}
            </span>
          </div>
        ))
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-1.5 px-3 py-10 text-center">
          <span className="grid size-8 place-items-center rounded-lg border border-[#e4e4e7] bg-[#f5f5f6] text-[#a1a1aa]">
            <HiOutlineClock size={16} />
          </span>
          <p className="text-[11px] text-[#71717a]">No recent activity</p>
        </div>
      )}
    </DashboardPanel>
  );
}