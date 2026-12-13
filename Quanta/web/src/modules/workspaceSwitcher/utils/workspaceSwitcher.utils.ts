/**
 * workspaceSwitcher.utils.ts
 *
 * Helpers for the workspace switcher: a company's initials and colour, due
 * date wording, and splitting the projects into overdue and upcoming.
 */

import type {
  DeadlineSplit,
  DueDateInfo,
  ProjectSummary,
} from "@/modules/workspaceSwitcher/contracts/workspaceSwitcher.response.contracts";

// Shared helpers for the workspace switcher -- company color/initials are
// generated client-side since the backend doesn't (and shouldn't need to)
// store presentation data like this.

// Small dots, so the colours are soft and few: the gold accent first, then
// neutrals and a few muted tones that read on a dark background.
const PALETTE = [
  '#f4e0ad', '#a8a496', '#5B8A72', '#8B9DB0', '#E0A458', '#c9c3ae',
];

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function getColorForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

// Whole days from today to the due date (negative once it has passed)
export function daysUntilDue(iso: string): number {
  const due = new Date(iso);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((due.getTime() - today.getTime()) / 86_400_000);
}

// "4 Dec"
export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatDueDate(iso: string): DueDateInfo {
  const diffDays = daysUntilDue(iso);

  if (diffDays < 0) return { label: `${Math.abs(diffDays)}d overdue`, urgency: 'overdue' };
  if (diffDays === 0) return { label: 'Due today', urgency: 'overdue' };
  if (diffDays <= 7) return { label: `Due in ${diffDays}d`, urgency: 'soon' };
  return { label: formatShortDate(iso), urgency: 'normal' };
}

// Splits the projects that have a due date into the two panels:
//   overdue   -- the due date has passed, most overdue first
//   upcoming  -- due today or later, soonest first
// dueThisWeek counts the upcoming ones due within 7 days (today included).
// Projects with no due date are in neither list.
export function splitDeadlines(projects: ProjectSummary[]): DeadlineSplit {
  const dated = projects
    .filter((p) => Boolean(p.dueDate))
    .map((project) => ({
      project,
      days: daysUntilDue(project.dueDate as string),
    }));

  const overdue = dated
    .filter((d) => d.days < 0)
    .sort((a, b) => a.days - b.days)
    .map((d) => d.project);

  const upcomingDated = dated
    .filter((d) => d.days >= 0)
    .sort((a, b) => a.days - b.days);

  return {
    overdue,
    upcoming: upcomingDated.map((d) => d.project),
    dueThisWeek: upcomingDated.filter((d) => d.days <= 7).length,
  };
}