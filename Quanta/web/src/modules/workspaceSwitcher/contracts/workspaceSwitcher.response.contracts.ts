/**
 * workspaceSwitcher.response.contracts.ts
 *
 * The shapes of what the backend sends back to the workspace switcher
 * (workspaces and projects), plus the types its due-date helpers return.
 */

export type CompanyWorkspace = {
  id: string;
  companyId: string;
  name: string;
  numberOfProjects: number;
  numberOfRecipes: number;
  lastActivity: string;
  isArchived: boolean;
};

export type PersonalWorkspace = {
  id: string;
  name: string;
  numberOfProjects: number;
  numberOfRecipes: number;
  lastActivity: string;
};

// TODO :: [backend] this shape assumes the new cross-company endpoint
// (GET /projects/all) returns these fields per project, including which
// company it belongs to -- see api.ts's getAllProjects for the endpoint
// this calls, which does not exist on the backend yet.
export type ProjectSummary = {
  id: string;
  companyId: string;
  name: string;
  companyName: string;
  dueDate?: string;
  updatedAt?: string;
};

export type DueUrgency = 'overdue' | 'soon' | 'normal';

// A due date as the deadline rows show it: the words and how urgent it is
export type DueDateInfo = { label: string; urgency: DueUrgency };

// The projects split into the Overdue and Upcoming deadlines panels
export type DeadlineSplit = {
  overdue: ProjectSummary[];
  upcoming: ProjectSummary[];
  dueThisWeek: number;
};