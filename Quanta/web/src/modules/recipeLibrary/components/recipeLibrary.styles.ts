// Shared classes for the recipe library module (zinc look, orange accent).
// Change a look here and every screen in the module follows.

export const fontClass =
  "font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em]";

export const inputClass =
  "h-8 w-full rounded-lg border border-[#d4d4d8] bg-white px-2.5 text-xs text-[#27272a] outline-none placeholder:text-[#a1a1aa] focus:border-[#c2410c] focus:ring-2 focus:ring-[#c2410c]/10";

export const textareaClass =
  "w-full resize-none rounded-lg border border-[#d4d4d8] bg-white px-2.5 py-2 text-xs leading-relaxed text-[#27272a] outline-none placeholder:text-[#a1a1aa] focus:border-[#c2410c] focus:ring-2 focus:ring-[#c2410c]/10";

export const labelClass = "text-[11px] font-medium text-[#52525b]";

export const helpText = "text-[11px] leading-relaxed text-[#71717a]";

export const secondaryButton =
  "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#d4d4d8] bg-white px-3 text-xs font-medium text-[#27272a] transition-colors hover:bg-[#f4f4f5] disabled:cursor-not-allowed disabled:opacity-40";

// TODO :: swap for the exact primaryButton from takeoff.grid.styles.ts
export const primaryButton =
  "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#c2410c] px-3 text-xs font-medium text-white transition-colors hover:bg-[#9a3412] focus-visible:ring-2 focus-visible:ring-[#c2410c]/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40";

export const iconButton =
  "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#71717a] transition-colors hover:bg-[#f4f4f5] hover:text-[#18181b]";

export const menuClass =
  "absolute right-0 top-full z-10 mt-1 w-40 rounded-lg border border-[#d4d4d8] bg-white p-1 shadow-[0_12px_30px_rgba(24,24,27,0.12)]";

export const menuItemClass =
  "flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-xs text-[#27272a] transition-colors hover:bg-[#f4f4f5]";

// A white panel with an optional grey title strip (see panelTitleClass)
export const panelClass =
  "flex min-h-0 min-w-0 flex-col rounded-xl border border-[#d4d4d8] bg-white";

export const panelTitleClass =
  "flex h-8 shrink-0 items-center justify-between gap-2 rounded-t-xl border-b border-[#d4d4d8] bg-[#f5f5f6] px-3 text-[11px] font-medium text-[#52525b]";

export function chipClass(active: boolean) {
  return `inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
    active
      ? "border-[#c2410c] bg-[#fff7ed] text-[#c2410c]"
      : "border-[#d4d4d8] bg-white text-[#52525b] hover:bg-[#f4f4f5]"
  }`;
}

export const addChipClass =
  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-dashed border-[#fed7aa] px-2.5 text-xs font-medium text-[#c2410c] transition-colors hover:bg-[#fff7ed]";

// A small neutral tag, used for unit / category / class badges
export const badgeClass =
  "inline-flex h-5 max-w-full items-center truncate rounded-md border border-[#e4e4e7] bg-[#fafafa] px-1.5 text-[11px] font-medium text-[#52525b]";