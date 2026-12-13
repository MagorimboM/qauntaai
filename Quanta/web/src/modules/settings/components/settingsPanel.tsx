/**
 * settingsPanel.tsx
 *
 * SettingsPanel: the dark square panel every settings section sits in, with a
 * title strip and an optional footer. PanelCenter: a message in the middle of a
 * panel's body.
 */

import type { ReactNode } from "react";

// The shell every settings section sits in: a dark square panel with a title
// strip (icon, title, optional count) and an optional footer bar for actions.
// It stretches to the height it is given, and its body fills what is left, so
// empty states can sit in the middle of the panel.
export function SettingsPanel({
  icon,
  title,
  meta,
  children,
  footer,
  className = "",
}: {
  icon: ReactNode;
  title: string;
  meta?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`flex w-full flex-col border border-[#2a2a2a] bg-[#1f1f1f] ${className}`}
    >
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#2a2a2a] px-5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#a8a496]">
        <h2 className="flex items-center gap-2">
          <span className="text-[#f4e0ad]">{icon}</span>
          {title}
        </h2>
        {meta ? (
          <span className="font-normal tabular-nums text-[#a8a496]">{meta}</span>
        ) : null}
      </div>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      {footer ? (
        <div className="shrink-0 border-t border-[#2a2a2a] bg-[#151515] px-5 py-3">
          {footer}
        </div>
      ) : null}
    </section>
  );
}

// A message sitting in the middle of a panel's body (loading, empty)
export function PanelCenter({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 px-5 py-10 text-center text-sm text-[#a8a496]">
      {children}
    </div>
  );
}