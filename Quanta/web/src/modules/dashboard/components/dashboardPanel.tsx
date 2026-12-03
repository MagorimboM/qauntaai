import type { ReactNode } from "react";

// The shell for a dashboard section: a white panel with a grey title strip
// (title on the left, an optional count or note on the right)
export function DashboardPanel({
  title,
  meta,
  children,
}: {
  title: string;
  meta?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex h-full min-h-0 flex-col rounded-xl border border-[#d4d4d8] bg-white">
      <div className="flex h-8 shrink-0 items-center justify-between rounded-t-xl border-b border-[#d4d4d8] bg-[#f5f5f6] px-3 text-[11px] font-medium text-[#52525b]">
        <h2>{title}</h2>
        {meta ? (
          <span className="font-normal tabular-nums text-[#71717a]">{meta}</span>
        ) : null}
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto [scrollbar-color:#d4d4d8_transparent] [scrollbar-width:thin]">
        {children}
      </div>
    </section>
  );
}