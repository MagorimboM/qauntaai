// Shared look for the recipe builder: compact grey-bordered fields with the
// accent ring on focus, chips, and the two button styles.

export const inputClass =
  "h-8 w-full rounded-lg border border-[#d4d4d8] bg-white px-2.5 text-xs text-[#18181b] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#a1a1aa] hover:border-[#a1a1aa] focus:border-[#c2410c] focus:ring-2 focus:ring-[#c2410c]/10";

export const labelClass = "mb-1 block text-[11px] font-medium text-[#52525b]";

// A choice chip: the chosen one takes the orange tint, the rest are plain
export function chipClass(active: boolean) {
  return active
    ? "h-7 cursor-pointer rounded-lg border border-[#c2410c] bg-[#fff7ed] px-2.5 text-xs font-medium text-[#c2410c] transition-colors"
    : "h-7 cursor-pointer rounded-lg border border-[#d4d4d8] bg-white px-2.5 text-xs text-[#27272a] transition-colors hover:bg-[#f4f4f5]";
}

// The tray a group of chips sits in
export const chipTrayClass =
  "flex flex-wrap gap-1.5 rounded-lg border border-dashed border-[#d4d4d8] bg-[#fafafa] p-2.5";

export const secondaryButton =
  "inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#d4d4d8] bg-white px-3 text-xs font-medium text-[#27272a] transition-colors hover:bg-[#f4f4f5] disabled:cursor-not-allowed disabled:opacity-50";

export const primaryButton =
  "inline-flex h-8 cursor-pointer items-center rounded-lg bg-[#c2410c] px-3 text-xs font-medium text-white transition-colors hover:bg-[#9a3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]/30 disabled:cursor-not-allowed disabled:opacity-50";