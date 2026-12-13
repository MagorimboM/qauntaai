/**
 * projectUploadFiles.ts
 *
 * projectUploadFiles: builds the multipart form data for uploading files to a
 * project, adding the user, company and project ids only when they are given.
 */

import type { ProjectUploadFilesInput } from "@/modules/projects/contracts/projects.request.contracts";

export function projectUploadFiles(input: ProjectUploadFilesInput): FormData {
  const formData = new FormData();

  if (input.userId) formData.append("userId", input.userId);
  if (input.companyId) formData.append("companyId", input.companyId);
  if (input.projectId) formData.append("projectId", input.projectId);
  formData.append("documentType", input.documentType);

  for (const file of input.files) {
    formData.append("files", file);
  }

  return formData;
}