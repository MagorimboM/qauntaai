import {
  Injectable,
  NotAcceptableException,
  NotFoundException,
} from '@nestjs/common';
import { prisma } from '@/core/database/postgres';
import { PDFParse } from 'pdf-parse';
import { S3StorageService } from '@/modules/documents/storage/s3/s3Storage.service';
import type {
  DeleteFilesRequest,
  GetFilesRequest,
  GetFileRequest,
  SaveNewFileRequest,
  DocumentPage,
} from '@/modules/documents/contracts/documents.request.contracts';
import { documentKey } from '@/modules/documents/storage/s3/documentKey';
import type {
  GetFilesResponse,
  DeleteFileResponse,
} from '@/modules/documents/contracts/documents.response.contracts';
import { encode } from 'gpt-tokenizer';

@Injectable()
export class FilesRepository {
  constructor(private readonly s3StorageService: S3StorageService) {}

  // The text of each page. Refuses a file too long for the assistant to read.
  async readPages(
    fileName: string,
    fileBuffer: Buffer,
  ): Promise<DocumentPage[]> {
    const parser = new PDFParse(new Uint8Array(fileBuffer));
    // one entry per page : { num: pageNumber, text: pageText }
    const { pages } = await parser.getText();

    const pdfText = pages.map((eachPage) => eachPage.text).join('\n');
    if (encode(pdfText).length > 28000) {
      throw new NotAcceptableException(
        `"${fileName}" has too much text. Split it into smaller files.`,
      );
    }

    return pages;
  }

  // Records every file of one upload, or none of them
  async saveNewFiles(requests: SaveNewFileRequest[]): Promise<void> {
    await prisma.$transaction(
      async (tx) => {
        for (const request of requests) {
          const newDocument = await tx.documents.create({
            data: {
              fileType: request.fileType,
              fileUrl: request.s3Url,
              name: request.fileName,
              companyId: request.companyId,
              projectId: request.projectId,
              userId: request.userId,
            },
          });

          await tx.documentEmbeddings.createMany({
            data: request.pages.map((eachPage, index) => ({
              userId: request.userId,
              documentId: newDocument.id,
              chunkText: eachPage.text,
              chunkIndex: index,
              pageNumber: eachPage.num,
            })),
          });
        }
      },
      // Up to 20 files: the default 5 seconds is too short
      { timeout: 60_000, maxWait: 10_000 },
    );
  }


  // The project's documents, without their contents
  async getFiles(request: GetFilesRequest): Promise<GetFilesResponse[]> {
    const files = await prisma.documents.findMany({
      where: {
        projectId: request.projectId,
        companyId: request.companyId,
        isArchived: false,
      },
    });

    return files.map((file) => ({
      file: { ...file, status: 'active', uploadedAt: file.createdAt },
    }));
  }

  // The contents of one document of a project
  async getFileContent(request: GetFileRequest): Promise<Uint8Array> {
    const document = await prisma.documents.findFirst({
      where: {
        id: request.documentId,
        companyId: request.companyId,
        projectId: request.projectId,
        isArchived: false,
      },
    });
    const response =
      document &&
      (await this.s3StorageService.retrieveFileFromS3Bucket({
        key: documentKey(document),
      }));
    const bytes = await response?.Body?.transformToByteArray();
    if (!bytes) {
      throw new NotFoundException('document does not exists');
    }

    return bytes;
  }

  async deleteFiles(request: DeleteFilesRequest): Promise<DeleteFileResponse> {
    const document = await prisma.documents.findUnique({
      where: {
        id: request.documentId,
        companyId: request.companyId,
        projectId: request.projectId,
      },
    });

    if (!document) {
      throw new NotFoundException('document does not exists');
    }

    await prisma.$transaction(async (tx) => {
      await tx.documentEmbeddings.deleteMany({
        where: {
          documentId: document.id,
        },
      });

      const deletedDocuments = await tx.documents.deleteMany({
        where: {
          id: request.documentId,
          projectId: request.projectId,
          companyId: request.companyId,
        },
      });

      if (deletedDocuments.count === 0) {
        throw new Error('nothing was deleted');
      }
    });

    // Older documents with the same file name share one stored file, so it is
    // only removed once no other row points at it
    const stillUsed = await prisma.documents.count({
      where: { fileUrl: document.fileUrl },
    });
    if (stillUsed === 0) {
      await this.s3StorageService.deleteFileFromS3Bucket({
        key: documentKey(document),
      });
    }

    return { success: true, message: 'documents successfully deleted' };
  }
}
