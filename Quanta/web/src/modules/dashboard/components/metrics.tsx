/**
 * metrics.tsx
 *
 * The four headline number cards for a company: active projects, total recipes,
 * completion rate and uploaded documents. The numbers are loaded from the
 * dashboard's KPI route, and a dash shows until they arrive.
 */

import { useEffect, useState } from "react";
import { getKPIInformation } from "@/modules/dashboard/api/api";
import type { KPIInformationResponse } from "@/modules/dashboard/contracts/dashboard.response.contract";
import { GrProjects } from "react-icons/gr";
import { MdMenuBook, MdOutlineTrendingUp } from "react-icons/md";
import { HiOutlineDocumentText } from "react-icons/hi";

// Metrics Card: Show the metrics of any company (number of projects, completed projects, completion rate etc etc)
function MetricCard({
  icon,
  value,
  unit,
  label,
  note,
}: {
  icon: React.ReactNode;
  value: string | number;
  unit?: string;
  label: string;
  note?: string;
}) {
  return (
    <div className="flex min-w-0 flex-col justify-between gap-3 bg-white px-4 py-3.5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-medium text-[#52525b]">{label}</p>
        <span className="grid size-7 shrink-0 place-items-center rounded-lg border border-[#e4e4e7] bg-[#f5f5f6] text-[#71717a]">
          {icon}
        </span>
      </div>
      <p className="text-[28px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[#18181b]">
        {value}
        {unit ? (
          <span className="ml-1 text-[13px] font-medium tracking-normal text-[#a1a1aa]">
            {unit}
          </span>
        ) : null}
      </p>
      <p className="text-[11px] text-[#71717a]">{note}</p>
    </div>
  );
}

/**
 * The four headline numbers for the company. A "—" shows until they load.
 *
 *  - Active projects: projects not yet marked complete (drafts included).
 *    TODO :: [backend] add "+N this month" (the design has it) once the KPI
 *    endpoint returns it.
 *  - Total recipes: recipes in the library. Archived recipes are not counted.
 *  - Completion rate: completed projects per year, counted from the year of the
 *    company's first project. A company in its first year counts as one year.
 *  - Documents uploaded: the specs, drawings and policies uploaded for the
 *    company. These are what the AI assistant reads.
 *
 * TODO :: [backend] The design also has "Line items measured" and "Unstarted
 * BOQs". The KPI endpoint doesn't return either, so they aren't shown.
 */
export function Metrics({ companyId }: { companyId: string }) {
  const [dashboardMetrics, setDashboardMetrics] =
    useState<KPIInformationResponse>();

  useEffect(() => {
    // `cancelled` stops a slow answer for the previous company from landing late
    let cancelled = false;
    setDashboardMetrics(undefined);

    async function loadKPI() {
      try {
        const kpi = await getKPIInformation({ companyId });
        if (!cancelled) setDashboardMetrics(kpi);
      } catch {
        // apiClient already reports the failure; the cards keep showing "—"
        // (a dash is honest here: it never claims the number is zero)
      }
    }

    loadKPI();
    return () => {
      cancelled = true;
    };
  }, [companyId]);

  return (
    <div className="grid shrink-0 grid-cols-2 gap-px overflow-hidden rounded-xl border border-[#d4d4d8] bg-[#e4e4e7] lg:grid-cols-4">
      <MetricCard
        icon={<GrProjects size={14} />}
        value={dashboardMetrics?.activeProjects ?? "—"}
        label="Active projects"
        note="Not yet completed"
      />
      <MetricCard
        icon={<MdMenuBook size={16} />}
        value={dashboardMetrics?.totalRecipes ?? "—"}
        label="Total recipes"
        note="In your library"
      />
      <MetricCard
        icon={<MdOutlineTrendingUp size={16} />}
        value={
          dashboardMetrics ? dashboardMetrics.completionRate.toFixed(1) : "—"
        }
        unit={dashboardMetrics ? "/yr" : undefined}
        label="Completion rate"
        note="Projects completed per year"
      />
      <MetricCard
        icon={<HiOutlineDocumentText size={16} />}
        value={dashboardMetrics?.numberOfUploadedDocuments ?? "—"}
        label="Documents uploaded"
        note="Read by the AI assistant"
      />
    </div>
  );
}