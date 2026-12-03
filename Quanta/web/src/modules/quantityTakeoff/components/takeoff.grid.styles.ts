// Shared Tailwind classes for the takeoff grid (page, rows and add row), so the
// column layout lives in ONE place. Put it next to takeoff.styles.
// Class names are written out in full so Tailwind can see them.

// # | Recipe | Measurement | Unit | Location | Notes | actions
export const gridCols =
  "grid grid-cols-[42px_minmax(220px,1.6fr)_120px_74px_minmax(150px,1fr)_minmax(150px,1fr)_56px]";

export const floatingShadow =
  "shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.08)]";

// Header cell of the grid
export const headCell =
  "flex items-center border-r border-[#e4e4e7] px-2.5";

// Body cells of a line item row
export const dataCell =
  "flex min-w-0 items-center overflow-hidden whitespace-nowrap border-r border-[#f0f0f1] px-2.5";
export const editCell = "flex min-w-0 items-center border-r border-[#f0f0f1]";

// An input that looks like a spreadsheet cell: the focused one gets the outline
export const gridCellInput =
  "h-full w-full min-w-0 truncate bg-transparent px-2.5 tabular-nums outline-0 placeholder:text-[#c4c4c9] focus:rounded-sm focus:bg-white focus:outline-2 focus:-outline-offset-2 focus:outline-[#c2410c]";

// Hides the browser's number spinners
export const noSpinner =
  "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

export const iconButton =
  "grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg text-[#71717a] transition-colors hover:bg-[#f4f4f5] hover:text-[#27272a] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#71717a]";

export const dangerIconButton =
  "grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg text-[#71717a] transition-colors hover:bg-[#fef2f2] hover:text-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#71717a]";

export const primaryButton =
  "h-[30px] cursor-pointer rounded-lg border border-[#c2410c] bg-[#c2410c] px-3 text-xs font-semibold text-white transition-colors hover:border-[#9a3412] hover:bg-[#9a3412] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#c2410c] disabled:hover:bg-[#c2410c]";

// Rows of the expanded recipe breakdown
export const breakdownRow =
  "grid min-h-[23px] grid-cols-[1fr_90px_90px_50px] border-b border-[#f0f0f1] last:border-b-0 [&>span]:flex [&>span]:items-center [&>span]:px-2 [&>span:not(:first-child)]:justify-end";