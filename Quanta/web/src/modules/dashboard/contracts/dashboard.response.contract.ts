/**
 * dashboard.response.contract.ts
 *
 * The shapes of what the dashboard routes send back: the headline numbers, the
 * project rows and the recent activity items.
 */

// Headline numbers for one company. See metrics.tsx for what each one means.
export type KPIInformationResponse = {
  activeProjects: number;
  totalRecipes: number;
  numberOfUploadedDocuments: number;
  completionRate: number;
};

// Only what a project row needs. Dates arrive as ISO strings over JSON,
// not Date objects.
//
// TODO :: [backend] `dueDate` is new and OPTIONAL. The Overdue and Upcoming
// deadlines panels read it. Until the recent-projects endpoint returns it (an
// ISO date string, or null when no due date is set), those panels show a
// "no due dates" message. Once it is returned for every project, make it
// `dueDate: string | null`.
export type RecentProject = {
  id: string;
  companyId: string | null;
  name: string;
  type: string;
  status: string;
  updatedAt: string;
  dueDate?: string | null;
};

export type RecentProjectsResponse = RecentProject[];

export type RecentActivityItem = {
  id: string;
  userName: string;
  entityType: string;
  action: string;
  reason: string | null;
  changedAt: string;
};

export type RecentActivityResponse = RecentActivityItem[];