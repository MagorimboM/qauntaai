/**
 * dashboardPanel.tsx
 *
 * DashboardPanel: the dark card used by every panel of the dashboard. It has a
 * title bar (with an optional piece on the right) and a body that holds the
 * panel's content.
 */

import type { ReactNode } from "react";

// DashboardPanel: a dark card with a title bar. The body scrolls by default;
// pass scroll={false} when the panel has fixed parts (a search box, paging)
// and scrolls only its list itself.
export function DashboardPanel({
  title,
  meta,
  children,
  className = "",
  scroll = true,
  label,
}: {
  title: ReactNode;
  meta?: ReactNode;
  children: ReactNode;
  className?: string;
  scroll?: boolean;
  label?: string;
}) {
  return (
    <section
      aria-label={label}
      className={`overflow-hidden rounded-none border border-[#2a2a2a] bg-[#1f1f1f] flex min-h-0 flex-col ${className}`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-[#2a2a2a] px-5 py-4 shrink-0">
        <h2 className="text-[15px] font-semibold text-[#f2efe6]">{title}</h2>
        {meta ? <div className="shrink-0">{meta}</div> : null}
      </div>
      <div
        className={`flex min-h-0 flex-1 flex-col ${
          scroll
            ? "overflow-y-auto [scrollbar-color:#3a3a3a_transparent] [scrollbar-width:thin]"
            : ""
        }`}
      >
        {children}
      </div>
    </section>
  );
}