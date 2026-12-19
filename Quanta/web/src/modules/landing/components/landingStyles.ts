/*
 * landingStyles.ts
 * What it does: the shared class strings for the landing and legal pages: page width, section band, mono label and buttons.
 * What it's for: keeps every section on the same grid and every button the same size, so the layout stays consistent.
 */

// Page width and side padding used by every section
export const wrap = "mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12";

// A full-height section band: content centred vertically, background layers sit behind with -z-*
export const band = "relative isolate flex items-center py-16 md:min-h-[min(800px,88svh)] md:py-20";

// Keeps anchored sections clear of the sticky 72px header
export const anchor = "scroll-mt-[72px]";

// Small uppercase mono label
export const mono = "font-mono text-xs font-medium tracking-[0.12em]";

const buttonBase = `${mono} inline-flex items-center justify-center gap-3 rounded-[2px] text-center transition-colors`;
const gold = "bg-[#f4e0ad] text-[#151515] hover:bg-[#fff0c9]";

export const goldButton = `${buttonBase} min-h-12 px-5 ${gold}`;
export const goldButtonSmall = `${buttonBase} min-h-11 px-4 ${gold}`;
export const outlineButton = `${buttonBase} min-h-12 px-5 border border-[#746c58] text-[#f2efe6] hover:border-[#f4e0ad] hover:text-[#f4e0ad]`;
export const darkButton = `${buttonBase} min-h-12 px-5 bg-[#151515] text-[#f4e0ad] hover:bg-[#35312a]`;

// Section links shared by the header and footer
export const sectionLinks = [
  ["How it works", "#process"],
  ["Trades", "#trades"],
  ["Our story", "#story"],
] as const;
