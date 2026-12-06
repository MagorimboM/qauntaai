// Shared classes for the recipe library module (dark look: black and gold,
// square). Change a look here and every screen in the module follows.
// Panels are fully square; buttons, inputs and chips have a 2px radius.
// Gold is for the one primary action, the selected row and key states.

export const fontClass =
  "font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em]";

// The recipe library page itself is set a size up (14px), as in the design
export const pageFontClass =
  "font-['Inter',ui-sans-serif,system-ui,sans-serif] text-sm tracking-[-0.01em]";

export const inputClass =
  "h-8 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] outline-none [color-scheme:dark] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20";

// The taller input used by the search box and filter dropdowns on the page
export const inputClassLarge =
  "h-9 w-full rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-3 text-sm text-[#f2efe6] outline-none [color-scheme:dark] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20";

export const textareaClass =
  "w-full resize-none rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 py-2 text-xs leading-relaxed text-[#f2efe6] outline-none [color-scheme:dark] placeholder:text-[#8a8678] focus:border-[#f4e0ad] focus:ring-2 focus:ring-[#f4e0ad]/20";

export const labelClass = "text-[11px] font-medium text-[#a8a496]";

export const helpText = "text-[11px] leading-relaxed text-[#a8a496]";

const buttonBase =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40";

const secondaryLook =
  "border border-[#2e2e2e] bg-transparent text-[#f2efe6] hover:bg-[#262626] focus-visible:ring-[#f4e0ad]/30";
const primaryLook =
  "bg-[#f4e0ad] font-semibold text-[#1f1f1f] hover:bg-[#fff1cc] focus-visible:ring-[#f4e0ad]/40";
const dangerLook =
  "border border-[#ff8a7a] bg-transparent text-[#ff8a7a] hover:bg-[#ff8a7a]/10 focus-visible:ring-[#ff8a7a]/30";

export const secondaryButton = `${buttonBase} ${secondaryLook} h-8 px-3 text-xs`;
export const primaryButton = `${buttonBase} ${primaryLook} h-8 px-3 text-xs`;
export const dangerButton = `${buttonBase} ${dangerLook} h-8 px-3 text-xs`;

// Page-header size: 36px tall
export const secondaryButtonLarge = `${buttonBase} ${secondaryLook} h-9 px-4 text-sm`;
export const primaryButtonLarge = `${buttonBase} ${primaryLook} h-9 px-4 text-sm`;

// The buttons in the details panel: 40px tall. The primary one takes the
// spare width.
export const primaryButtonFill = `${buttonBase} ${primaryLook} h-10 flex-1 px-4 text-sm`;
export const secondaryButtonPanel = `${buttonBase} ${secondaryLook} h-10 px-4 text-sm`;
export const dangerButtonPanel = `${buttonBase} ${dangerLook} h-10 px-4 text-sm`;

export const iconButton =
  "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[2px] text-[#a8a496] transition-colors hover:bg-[#262626] hover:text-[#f2efe6] focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 focus-visible:outline-none";

export const menuClass =
  "absolute right-0 top-full z-10 mt-1 w-40 rounded-[2px] border border-[#2a2a2a] bg-[#1f1f1f] p-1";

export const menuItemClass =
  "flex h-8 w-full cursor-pointer items-center gap-2 rounded-[2px] px-2 text-left text-xs text-[#f2efe6] transition-colors hover:bg-[#262626]";

// A dark panel with an optional title strip (see panelTitleClass)
export const panelClass =
  "flex min-h-0 min-w-0 flex-col border border-[#2a2a2a] bg-[#1f1f1f]";

export const panelTitleClass =
  "flex h-10 shrink-0 items-center justify-between gap-2 border-b border-[#2a2a2a] px-3 text-xs font-semibold text-[#f2efe6]";

// The small uppercase strip used inside forms and lists
export const stripClass =
  "flex h-8 shrink-0 items-center justify-between gap-2 border-b border-[#2a2a2a] px-3 text-[11px] font-medium uppercase tracking-[0.08em] text-[#a8a496]";

export function chipClass(active: boolean) {
  return `inline-flex h-7 cursor-pointer items-center gap-1 rounded-[2px] border bg-transparent px-2.5 text-xs transition-colors ${
    active
      ? "border-[#f4e0ad] font-semibold text-[#f4e0ad]"
      : "border-[#2e2e2e] font-medium text-[#a8a496] hover:bg-[#262626]"
  }`;
}

export const addChipClass =
  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-[2px] border border-dashed border-[#3a3a3a] px-2.5 text-xs font-medium text-[#f4e0ad] transition-colors hover:bg-[#262626]";

// A small neutral tag, used for unit / category / class badges
export const badgeClass =
  "inline-flex h-5 max-w-full items-center truncate rounded-[2px] border border-[#2e2e2e] bg-transparent px-1.5 text-[11px] font-medium text-[#a8a496]";

// The dimmed backdrop behind a modal
export const modalOverlayClass =
  "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm";

// The modal box itself; add a size where it is used
export const modalPanelClass =
  "overflow-hidden border border-[#2a2a2a] bg-[#1f1f1f] text-[#f2efe6]";