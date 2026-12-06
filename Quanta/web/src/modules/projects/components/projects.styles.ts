// Shared classes for the projects module (dark look: black and gold, square).
// Panels are fully square; buttons, inputs and chips have a 2px radius.
// Gold is for the one primary action, the selected row and key states.
// Once all modules are restyled, move this into one shared file
// (e.g. common/styles/ui.ts).

export const fontClass =
  "font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em]";

// The projects page itself is set a size up (14px), as in the design
export const pageFontClass =
  "font-['Inter',ui-sans-serif,system-ui,sans-serif] text-sm tracking-[-0.01em]";

export const labelClass = "mb-1 block text-[11px] font-medium text-[#a8a496]";

export const secondaryButton =
  "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] border border-[#2e2e2e] bg-transparent px-3 text-xs font-medium text-[#f2efe6] transition-colors hover:bg-[#262626] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40";

// TODO :: swap for the exact primaryButton from takeoff.grid.styles.ts
export const primaryButton =
  "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] bg-[#f4e0ad] px-3 text-xs font-semibold text-[#1f1f1f] transition-colors hover:bg-[#fff1cc] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40";

// The page-header button ("+ New project"): 36px tall
export const primaryButtonLarge =
  "inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] bg-[#f4e0ad] px-4 text-sm font-semibold text-[#1f1f1f] transition-colors hover:bg-[#fff1cc] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40";

// The full-width button at the top of the details panel: 40px tall
export const primaryButtonBlock =
  "inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[2px] bg-[#f4e0ad] px-4 text-sm font-semibold text-[#1f1f1f] transition-colors hover:bg-[#fff1cc] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40";

export const iconButton =
  "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[2px] text-[#a8a496] transition-colors hover:bg-[#262626] hover:text-[#f2efe6] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 focus-visible:outline-none";

export const panelClass =
  "flex min-h-0 min-w-0 flex-col border border-[#2a2a2a] bg-[#1f1f1f]";

export const panelTitleClass =
  "flex h-10 shrink-0 items-center justify-between gap-2 border-b border-[#2a2a2a] px-3 text-xs font-semibold text-[#f2efe6]";

// The dimmed backdrop behind every modal in the module
export const modalOverlayClass =
  "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm";

// The modal box itself; add a max-width where it is used
export const modalPanelClass =
  "w-full overflow-hidden border border-[#2a2a2a] bg-[#1f1f1f] text-[#f2efe6]";