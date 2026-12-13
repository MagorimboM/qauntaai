/**
 * deadLines.ts
 *
 * Due-date helpers for the dashboard's Overdue and Upcoming deadlines panels:
 * how many days remain until a due date, how a date is written ("4 Dec"), the
 * label and urgency of a due date, and the split of a list of projects into
 * overdue and upcoming.
 */

// Due-date helpers for the dashboard's Overdue and Upcoming deadlines panels.
// Put this at @/common/utils/deadlines
// (workspaceSwitcher.utils.ts has the same maths for its own project type; this
// one works on anything that has an optional `dueDate`.)

export type DueUrgency = "overdue" | "soon" | "normal";

// Whole days from today to the due date (negative once it has passed)
export function daysUntilDue(iso: string): number {
  const due = new Date(iso);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((due.getTime() - today.getTime()) / 86_400_000);
}

// "4 Dec"
export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
  });
}

export function formatDueDate(iso: string): {
  label: string;
  urgency: DueUrgency;
} {
  const diffDays = daysUntilDue(iso);

  if (diffDays < 0)
    return { label: `${Math.abs(diffDays)}d overdue`, urgency: "overdue" };
  if (diffDays === 0) return { label: "Due today", urgency: "overdue" };
  if (diffDays <= 7) return { label: `Due in ${diffDays}d`, urgency: "soon" };
  return { label: formatShortDate(iso), urgency: "normal" };
}

// Splits the items that have a due date into the two panels:
//   overdue   -- the due date has passed, most overdue first
//   upcoming  -- due today or later, soonest first
// dueThisWeek counts the upcoming ones due within 7 days (today included).
// Items with no due date are in neither list.
export function splitDeadlines<T extends { dueDate?: string | null }>(
  items: T[],
): { overdue: T[]; upcoming: T[]; dueThisWeek: number } {
  const dated = items
    .filter((item) => Boolean(item.dueDate))
    .map((item) => ({ item, days: daysUntilDue(item.dueDate as string) }))
    .filter((entry) => !Number.isNaN(entry.days));

  const overdue = dated
    .filter((entry) => entry.days < 0)
    .sort((a, b) => a.days - b.days)
    .map((entry) => entry.item);

  const upcomingDated = dated
    .filter((entry) => entry.days >= 0)
    .sort((a, b) => a.days - b.days);

  return {
    overdue,
    upcoming: upcomingDated.map((entry) => entry.item),
    dueThisWeek: upcomingDated.filter((entry) => entry.days <= 7).length,
  };
}