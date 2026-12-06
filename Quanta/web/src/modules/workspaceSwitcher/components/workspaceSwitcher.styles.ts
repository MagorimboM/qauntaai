// Shared look for the workspace switcher: black page, #1f1f1f panels, hairline
// borders, soft white text, and gold only where the eye should land.
// Put this at @/modules/workspaceSwitcher/components/workspaceSwitcher.styles

export const fontClass =
  "font-['Inter',ui-sans-serif,system-ui,sans-serif] tracking-[-0.01em]";

export const panelClass =
  "overflow-hidden rounded-none border border-[#2a2a2a] bg-[#1f1f1f]";
export const panelHeaderClass =
  "flex items-center justify-between gap-3 border-b border-[#2a2a2a] px-5 py-4";
export const panelTitleClass = "text-[15px] font-semibold text-[#f2efe6]";

export const primaryButton =
  "inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] bg-[#f4e0ad] px-4 text-sm font-semibold text-[#1f1f1f] transition-colors hover:bg-[#fff1cc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40 disabled:cursor-not-allowed disabled:opacity-50";
export const secondaryButton =
  "inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] border border-[#3a3a3a] bg-transparent px-3.5 text-sm font-medium text-[#f2efe6] transition-colors hover:bg-[#262626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40 disabled:cursor-not-allowed disabled:opacity-50";

// A row in a list: the workspace rows and the deadline rows share it
export const rowClass =
  "group flex w-full cursor-pointer items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-[#242424] focus-visible:bg-[#242424] focus-visible:outline-none";
export const rowAvatar =
  "grid size-8 shrink-0 select-none place-items-center rounded-[2px] border border-[#333333] bg-[#262626] text-[11px] font-semibold text-[#a8a496] transition-colors group-hover:border-[#f4e0ad]/50 group-hover:text-[#f4e0ad]";
export const rowChevron =
  "shrink-0 -translate-x-1 text-[#f4e0ad] opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100";

export const emptyMessage = "px-5 py-10 text-center text-[13px] text-[#a8a496]";

// Small count pills in the panel headers
export const chipRed =
  "rounded-[2px] border border-[#ff8a7a] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#ff8a7a]";
export const chipGold =
  "rounded-[2px] border border-[#f4e0ad] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#f4e0ad]";