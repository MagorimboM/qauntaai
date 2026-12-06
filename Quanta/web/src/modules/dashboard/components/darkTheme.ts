// Shared dark look: black page, #1f1f1f panels, hairline borders, soft white
// text, and gold only where the eye should land.
// Put this at @/common/styles/darkTheme
// (the workspace switcher's workspaceSwitcher.styles.ts has the same tokens;
// once the app is on this look, point it at this file and delete the copy.)

export const fontClass =
  "font-['Inter',ui-sans-serif,system-ui,sans-serif] tracking-[-0.01em]";

export const panelClass =
  "overflow-hidden rounded-none border border-[#2a2a2a] bg-[#1f1f1f]";
export const panelHeaderClass =
  "flex items-center justify-between gap-3 border-b border-[#2a2a2a] px-5 py-4";
export const panelTitleClass = "text-[15px] font-semibold text-[#f2efe6]";

export const scrollClass =
  "[scrollbar-color:#3a3a3a_transparent] [scrollbar-width:thin]";

export const primaryButton =
  "inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] bg-[#f4e0ad] px-4 text-sm font-semibold text-[#1f1f1f] transition-colors hover:bg-[#fff1cc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40 disabled:cursor-not-allowed disabled:opacity-50";
export const secondaryButton =
  "inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] border border-[#3a3a3a] bg-transparent px-3.5 text-sm font-medium text-[#f2efe6] transition-colors hover:bg-[#262626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40 disabled:cursor-not-allowed disabled:opacity-50";

// A row in a list
export const rowClass =
  "group flex w-full cursor-pointer items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-[#242424] focus-visible:bg-[#242424] focus-visible:outline-none";
export const rowChevron =
  "shrink-0 -translate-x-1 text-[#f4e0ad] opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100";

export const emptyMessage = "px-5 py-10 text-center text-[13px] text-[#a8a496]";

// Small count pills in panel headers
export const chipRed =
  "rounded-[2px] border border-[#ff8a7a] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#ff8a7a]";
export const chipGold =
  "rounded-[2px] border border-[#f4e0ad] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#f4e0ad]";