// Shared Tailwind classes for the takeoff grid (page, rows and add row), so the
// column layout lives in ONE place. Put it next to takeoff.styles.
// Class names are written out in full so Tailwind can see them.
// Dark, square: black and gold, hairline borders, corners 0 (panels) or 2px.

export const fontClass =
  "font-['Inter',ui-sans-serif,system-ui,sans-serif] tracking-[-0.01em]";

// # | Recipe | Measurement | Unit | Location | Notes | actions
export const gridCols =
  "grid grid-cols-[42px_minmax(220px,1.6fr)_120px_74px_minmax(150px,1fr)_minmax(150px,1fr)_56px]";

// Only for layers that float over the grid (the recipe list, the toast)
export const floatingShadow = "shadow-[0_8px_24px_rgba(0,0,0,0.5)]";

// Header cell of the grid
export const headCell =
  "flex items-center border-r border-[#2a2a2a] px-2.5";

// Body cells of a line item row
export const dataCell =
  "flex min-w-0 items-center overflow-hidden whitespace-nowrap border-r border-[#2a2a2a] px-2.5";
export const editCell = "flex min-w-0 items-center border-r border-[#2a2a2a]";

// An input that looks like a spreadsheet cell: the focused one gets the gold outline
export const gridCellInput =
  "h-full w-full min-w-0 truncate bg-transparent px-2.5 tabular-nums text-[#f2efe6] outline-0 [color-scheme:dark] placeholder:text-[#6b685c] focus:bg-[#151515] focus:outline-2 focus:-outline-offset-2 focus:outline-[#f4e0ad]";

// Hides the browser's number spinners
export const noSpinner =
  "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

// ---- buttons ---------------------------------------------------------------

const buttonBase =
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[2px] text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 disabled:cursor-not-allowed disabled:opacity-50";

// Quiet outlined button of the top bar (icon and label)
export const toolbarButton = `${buttonBase} h-9 border border-[#2e2e2e] bg-transparent px-4 font-medium text-[#f2efe6] hover:bg-[#262626] disabled:hover:bg-transparent`;

// The one filled gold button: "Mark as completed"
export const primaryButtonLarge = `${buttonBase} h-9 border border-[#f4e0ad] bg-[#f4e0ad] px-4 font-semibold text-[#1f1f1f] hover:border-[#fff1cc] hover:bg-[#fff1cc] disabled:hover:border-[#f4e0ad] disabled:hover:bg-[#f4e0ad]`;

// Smaller buttons of the panel footer
export const secondaryButton = `${buttonBase} h-[34px] border border-[#3a3a3a] bg-transparent px-3.5 font-medium text-[#f2efe6] hover:bg-[#262626] disabled:hover:bg-transparent`;
export const dangerButton = `${buttonBase} h-[34px] border border-[#ff8a7a] bg-transparent px-3.5 font-medium text-[#ff8a7a] hover:bg-[#ff8a7a]/10 disabled:hover:bg-transparent`;

// Small toggles of the panel's toolbar (view switch, expand all)
export const pillButton = (active: boolean) =>
  `h-[30px] cursor-pointer rounded-[2px] border bg-transparent px-3 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 ${
    active
      ? "border-[#f4e0ad] font-semibold text-[#f4e0ad]"
      : "border-[#2e2e2e] font-medium text-[#a8a496] hover:bg-[#262626]"
  }`;