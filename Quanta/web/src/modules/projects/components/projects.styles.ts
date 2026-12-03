// Shared classes for the projects module (zinc look, orange accent).
// These match recipeLibrary.styles.ts; once all modules are restyled, move
// both into one shared file (e.g. common/styles/ui.ts).

export const fontClass =
  "font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em]";

export const labelClass = "mb-1 block text-[11px] font-medium text-[#52525b]";

export const secondaryButton =
  "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#d4d4d8] bg-white px-3 text-xs font-medium text-[#27272a] transition-colors hover:bg-[#f4f4f5] disabled:cursor-not-allowed disabled:opacity-40";

// TODO :: swap for the exact primaryButton from takeoff.grid.styles.ts
export const primaryButton =
  "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#c2410c] px-3 text-xs font-medium text-white transition-colors hover:bg-[#9a3412] focus-visible:ring-2 focus-visible:ring-[#c2410c]/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40";

export const iconButton =
  "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#71717a] transition-colors hover:bg-[#f4f4f5] hover:text-[#18181b]";

export const panelClass =
  "flex min-h-0 min-w-0 flex-col rounded-xl border border-[#d4d4d8] bg-white";

export const panelTitleClass =
  "flex h-8 shrink-0 items-center justify-between gap-2 rounded-t-xl border-b border-[#d4d4d8] bg-[#f5f5f6] px-3 text-[11px] font-medium text-[#52525b]";