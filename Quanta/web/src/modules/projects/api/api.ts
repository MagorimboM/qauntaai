/**
 * api.ts
 *
 * The projects module's calls to the backend: the company's project list, a
 * project's documents (list, upload, delete), creating a new project, and the
 * site and wind classes a new project can use.
 */

import { apiClient } from "@/core/api/axios.api";
import type {
  GetFilesRequest,
  DeleteFileRequest,
  UploadFilesRequest,
  GetListOfProjectsRequest,
  CreateNewProjectRequest,
} from "@/modules/projects/contracts/projects.request.contracts";
import type {
  GetFilesResponse,
  DeleteFileResponse,
  UploadFilesResponse,
  GetListOfProjectsResponse,
  SiteAndWindClassesResponse,
} from "@/modules/projects/contracts/projects.response.contracts";

// The backend identifies the user from the Clerk token that apiClient attaches
// to every request, so no call here sends a userId.

// One page of the company's projects, most recently updated first
export async function getListOfProjects(
  request: GetListOfProjectsRequest,
): Promise<GetListOfProjectsResponse> {
  const response = await apiClient.get(`${request.companyId}/projects`, {
    params: {
      term: request.term || undefined,
      page: request.page,
      limit: request.limit,
    },
  });
  return response.data;
}

// The documents of a project, without the files themselves
export async function getFiles(
  request: GetFilesRequest,
): Promise<GetFilesResponse> {
  const response = await apiClient.get(
    `${request.companyId}/files/${request.projectId}`,
  );
  return response.data;
}

// One document's file, base64-encoded
export async function getFileContent(request: {
  companyId: string;
  projectId: string;
  documentId: string;
}): Promise<{ bytes: string }> {
  const response = await apiClient.get(
    `${request.companyId}/files/${request.projectId}/${request.documentId}`,
    // One file can be 25 MB
    { timeout: 120_000 },
  );
  return response.data;
}

// Uploads the picked files as one multipart request.
// TODO :: [backend] The upload route should take the company from the URL and the
// user from the token, and ignore these form fields. Then companyId and
// projectId can go from the form (the user is never sent from the browser).
export async function uploadFiles(
  request: UploadFilesRequest,
): Promise<UploadFilesResponse> {
  const formData = new FormData();
  formData.append("companyId", request.companyId);
  formData.append("projectId", request.projectId);
  formData.append("documentType", request.documentType);
  for (const file of request.files) {
    formData.append("files", file);
  }

  const response = await apiClient.post<UploadFilesResponse>(
    `${request.companyId}/files/upload`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
      // No browser time limit: giving up while the files are still being sent
      // or saved would invite a retry that stores them twice
      timeout: 0,
    },
  );
  return response.data;
}

export async function deleteFile(
  request: DeleteFileRequest,
): Promise<DeleteFileResponse> {
  const response = await apiClient.delete(
    `${request.companyId}/files/${request.projectId}/${request.documentId}`,
  );
  return response.data;
}

export async function createNewProject(
  companyId: string,
  request: CreateNewProjectRequest,
) {
  const response = await apiClient.post(
    `${companyId}/projects/new-project`,
    request,
  );

  return response.data;
}

export async function getSiteAndWindClasses(request: {
  companyId: string;
}): Promise<SiteAndWindClassesResponse> {
  const response = await apiClient.get(
    `${request.companyId}/projects/site_wind_classes`,
  );
  return response.data;
}