import { Injectable } from '@nestjs/common';
import { FilesRepository } from '@/modules/documents/storage/postgres/repositories/documents.postgres';
import { S3StorageService } from '@/modules/documents/storage/s3/s3Storage.service';
import type {
  GetFilesRequest,
  GetFileRequest,
  DeleteFilesRequest,
  UploadFilesRequest,
  File,
  DocumentPage,
  SaveNewFileRequest,
} from '@/modules/documents/contracts/documents.request.contracts';
import {
  documentKey,
  newDocumentKey,
} from '@/modules/documents/storage/s3/documentKey';

import type {
  GetFilesResponse,
  DeleteFileResponse,
} from '@/modules/documents/contracts/documents.response.contracts';

@Injectable()
export class FilesService {
  constructor(
    private readonly filesRepository: FilesRepository,
    private readonly documentsS3Bucket: S3StorageService,
  ) {}

  // Saves every file of one upload, or none of them.
  async filesUpload(request: UploadFilesRequest, files: File[]) {
    // Every file is read and size-checked before anything is stored
    const checked: { file: File; pages: DocumentPage[] }[] = [];
    for (const file of files) {
      checked.push({
        file,
        pages: await this.filesRepository.readPages(
          file.originalName,
          file.buffer,
        ),
      });
    }

    const stored: SaveNewFileRequest[] = [];
    try {
      for (const { file, pages } of checked) {
        const url = await this.documentsS3Bucket.insertFileToS3Bucket({
          key: newDocumentKey(request.userId),
          body: file.buffer,
        });
        stored.push({
          fileName: file.originalName,
          fileType: file.mimeType,
          s3Url: url,
          pages,
          companyId: request.companyId,
          projectId: request.projectId,
          userId: request.userId,
        });
      }
      await this.filesRepository.saveNewFiles(stored);
    } catch (error) {
      await this.removeStoredFiles(stored);
      throw error;
    }

    return {
      success: true,
      message: 'well played we saved it',
    };
  }

  // Best effort: a failed clean-up must not hide the original error
  private async removeStoredFiles(stored: SaveNewFileRequest[]) {
    for (const { s3Url, fileName } of stored) {
      const key = documentKey({ fileUrl: s3Url, name: fileName });
      try {
        await this.documentsS3Bucket.deleteFileFromS3Bucket({ key });
      } catch (error) {
        console.error('Could not remove uploaded file:', key, error);
      }
    }
  }

  async getFiles(request: GetFilesRequest): Promise<GetFilesResponse[]> {
    const response = await this.filesRepository.getFiles(request);
    return response;
  }

  async getFileContent(request: GetFileRequest): Promise<Uint8Array> {
    return await this.filesRepository.getFileContent(request);
  }

  async deleteFiles(request: DeleteFilesRequest): Promise<DeleteFileResponse> {
    return await this.filesRepository.deleteFiles(request);
  }
}
