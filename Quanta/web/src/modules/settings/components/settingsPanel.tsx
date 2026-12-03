import type { ReactNode } from "react";

// The shell every settings section sits in: a white panel with a grey title
// strip (icon, title, optional count) and an optional footer bar for actions.
export function SettingsPanel({
  icon,
  title,
  meta,
  children,
  footer,
}: {
  icon: ReactNode;
  title: string;
  meta?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className="flex w-full flex-col rounded-xl border border-[#d4d4d8] bg-white">
      <div className="flex h-8 shrink-0 items-center justify-between rounded-t-xl border-b border-[#d4d4d8] bg-[#f5f5f6] px-3 text-[11px] font-medium text-[#52525b]">
        <h2 className="flex items-center gap-1.5">
          <span className="text-[#71717a]">{icon}</span>
          {title}
        </h2>
        {meta ? (
          <span className="font-normal tabular-nums text-[#71717a]">{meta}</span>
        ) : null}
      </div>
      {children}
      {footer ? (
        <div className="rounded-b-xl border-t border-[#e4e4e7] bg-[#fafafa] px-3 py-2.5">
          {footer}
        </div>
      ) : null}
    </section>
  );
}

// Shared look for the settings inputs: compact, grey border, accent ring on focus
export const settingsLabel = "mb-1 block text-[11px] font-medium text-[#52525b]";
export const settingsInput =
  "h-8 w-full rounded-lg border border-[#d4d4d8] bg-white px-2.5 text-xs text-[#18181b] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#a1a1aa] hover:border-[#a1a1aa] focus:border-[#c2410c] focus:ring-2 focus:ring-[#c2410c]/10";

// Shared buttons for the panel footers
export const settingsSecondaryButton =
  "inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#d4d4d8] bg-white px-3 text-xs font-medium text-[#27272a] transition-colors hover:bg-[#f4f4f5] disabled:cursor-not-allowed disabled:opacity-50";
export const settingsPrimaryButton =
  "inline-flex h-8 cursor-pointer items-center rounded-lg bg-[#c2410c] px-3 text-xs font-medium text-white transition-colors hover:bg-[#9a3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]/30 disabled:cursor-not-allowed disabled:opacity-40";