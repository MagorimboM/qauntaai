/**
 * projects.response.contracts.ts
 *
 * The shapes of what the backend sends to the projects screens: documents and
 * their files, the project list, the site and wind classes, plus the other
 * types the projects components use (the project card and detail panel
 * projects, the status filter and the document modal props).
 */

// Which of the user's three document shelves a file sits on:
//  - projectDocument: uploaded against one project (that job's specs and drawings)
//  - companyDocument: uploaded against the company, used across its projects
//                     (policies, standards)
//  - userDocument:    personal, kept outside any company or project
// The AI assistant reads all three.
export type fileType =
  | "projectDocument"
  | "companyDocument"
  | "userDocument"
  | "application/pdf";

// The fields of a stored document that the screens use
export type StoredDocument = {
  id: string;
  name: string;
  documentType: fileType;
};

// A document together with its file. `bytes` is the file base64-encoded, or
// null when it couldn't be read.
export type StoredFile = {
  document: StoredDocument;
  bytes: string | null;
};

export type GetFilesResponse = StoredFile[];

export type UploadFilesResponse = {
  success: boolean;
  message: string;
};

export type DeleteFileResponse = {
  success: boolean;
  message: string;
};

// One project in the list. Dates arrive as ISO strings over JSON, not Date objects.
export type ProjectSummary = {
  id: string;
  companyId: string | null;
  name: string;
  type: string;
  status: string;
  updatedAt: string;
  numberOfLineItems: number;
};

export type GetListOfProjectsResponse = {
  totalCount: number;
  page: number;
  limit: number;
  projects: ProjectSummary[];
};

// One site class or wind class the user can pick (for example "N2")
export type ClassOption = {
  id: string;
  name: string;
  description: string | null;
};

// What getSiteAndWindClasses returns: the company's own two lists

export type windClass = {
  id: string;
  userId: string;
  companyId: string;
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
};

export type siteClass = {
  id: string;
  userId: string;
  companyId: string;
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
};

export type SiteAndWindClassesResponse = {
  siteClass: siteClass[];
  windClass: windClass[];
};

// The full document record, as stored
export type Document = {
  id?: string;
  userId?: string | null;
  companyId?: string | null;
  projectId?: string | null;
  name: string;
  fileUrl: string;
  fileType: string;
  documentType?: string | null;
  documentTitle?: string | null;
  documentDate?: Date | null;
  documentAuthor?: string | null;
  documentVersion?: string | null;
  issuedBy?: string | null;
  extractedText?: string | null;
  status: string;
  isArchived: boolean;
  archivedAt?: Date | null;
  archivedReason?: string | null;
  uploadedAt: Date;
};

export type Documents = {
  document: Document;
  bytes: string | null;
};

export type FileModalProps = {
  open: boolean;
  onClose: () => void;
};

export type UploadModalProps = {
  document?: Document;
  bytes?: string | null;
  closeModal: () => void;
};

export type ViewFileModalProps = {
  document: Document;
  bytes: string | null;
};

// The projects page's status pills. TODO :: [backend] The list endpoint must
// accept `status` ("in_progress" or "completed") and filter on it, and
// GetListOfProjectsRequest needs `status?: string` (and api.ts must pass it as
// a param). Confirm these values match what the database stores. Until then
// the pills have no effect.
export type StatusFilter = "all" | "in_progress" | "completed";

export type ProjectCardProject = {
  id: string;
  name: string;
  type: string;
  status: string;
  updatedAt: string;
  // TODO :: [backend] not returned yet; the row uses them once they are
  completedAt?: string | null;
  clientName?: string | null;
};

// What the panel can show. The optional fields are NOT returned by the project
// list yet (TODO :: [backend]: add them to ProjectSummary, or a get-one-project
// endpoint). Until then they show a dash, so the layout is already final.
export type DetailProject = {
  id: string;
  name: string;
  type: string;
  status: string;
  updatedAt: string;
  numberOfLineItems?: number;
  completedAt?: string | null;
  clientName?: string | null;
  clientAddress?: string | null;
  siteClass?: string | null;
  windClass?: string | null;
  buildingClass?: string | null;
};

export type DocumentType = {
  documentType: string;
};
