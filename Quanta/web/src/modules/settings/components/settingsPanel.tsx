import type { ReactNode } from "react";

// Inter at the same size as the page text on Projects and Recipes
export const settingsFont =
  "font-['Inter',ui-sans-serif,system-ui,sans-serif] tracking-[-0.01em]";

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

// Shared look for the settings inputs: dark, square, gold edge on focus
export const settingsLabel = "mb-1.5 block text-xs font-medium text-[#a8a496]";
export const settingsInput =
  "h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none [color-scheme:dark] transition-colors placeholder:text-[#8a8678] hover:border-[#3a3a3a] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20";

// Shared buttons for the panel footers: gold fill is the one main action
export const settingsSecondaryButton =
  "inline-flex h-9 cursor-pointer items-center rounded-[2px] border border-[#3a3a3a] bg-transparent px-4 text-sm font-medium text-[#f2efe6] transition-colors hover:bg-[#262626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";
export const settingsPrimaryButton =
  "inline-flex h-9 cursor-pointer items-center rounded-[2px] bg-[#f4e0ad] px-4 text-sm font-semibold text-[#1f1f1f] transition-colors hover:bg-[#fff1cc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[#f4e0ad]";