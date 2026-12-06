import type { ReactNode } from "react";
import {
  panelClass,
  panelHeaderClass,
  panelTitleClass,
  scrollClass,
} from "@/modules/dashboard/components/darkTheme";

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
      className={`${panelClass} flex min-h-0 flex-col ${className}`}
    >
      <div className={`${panelHeaderClass} shrink-0`}>
        <h2 className={panelTitleClass}>{title}</h2>
        {meta ? <div className="shrink-0">{meta}</div> : null}
      </div>
      <div
        className={`flex min-h-0 flex-1 flex-col ${
          scroll ? `overflow-y-auto ${scrollClass}` : ""
        }`}
      >
        {children}
      </div>
    </section>
  );
}