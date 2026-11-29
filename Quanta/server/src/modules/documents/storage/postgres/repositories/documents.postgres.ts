import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@/core/database/postgres';
import { PDFParse } from 'pdf-parse';
import { S3StorageService } from '@/modules/documents/storage/s3/s3Storage.service';
import type {
  DeleteFilesRequest,
  GetFilesRequest,
  SaveNewFileRequest,
} from '@/modules/documents/contracts/documents.request.contracts';
import type {
  GetFilesResponse,
  DeleteFileResponse,
} from '@/modules/documents/contracts/documents.response.contracts';
import { openAi } from '@/core/Ai/openAi';

@Injectable()
export class FilesRepository {
  constructor(private readonly s3StorageService: S3StorageService) {}

  async SaveNewFileToDatabase(request: SaveNewFileRequest) {
    const parser = new PDFParse(new Uint8Array(request.fileBuffer));
    const result = await parser.getText();

    const pdfText = result.text ?? '';
    const words = pdfText.trim().split(/\s+/).filter(Boolean);

    const chunkLimit = 700;
    const chunkedTexts: string[] = [];

    for (let i = 0; i < words.length; i += chunkLimit) {
      chunkedTexts.push(words.slice(i, i + chunkLimit).join(' '));
    }

    const documentEmbedding =
      chunkedTexts.length > 0
        ? await openAi.embeddings.create({
            model: 'text-embedding-3-small',
            input: chunkedTexts,
            encoding_format: 'float',
          })
        : null;

    const response = await prisma.$transaction(async (tx) => {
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

      if (documentEmbedding) {
        await Promise.all(
          documentEmbedding.data.map(async (eachEmbedding, index) => {
            const chunk = chunkedTexts[index];
            if (!chunk) {
              throw new Error(`Missing chunk text at index ${index}`);
            }

            return tx.$queryRaw`
              INSERT INTO document_embeddings (
                "id",
                "userId",
                "documentId",
                "chunkText",
                "chunkIndex",
                "embedding",
                "createdAt",
                "updatedAt"
              )
              VALUES (
                gen_random_uuid(),
                ${request.userId},
                ${newDocument.id},
                ${chunk},
                ${index},
                ${JSON.stringify(eachEmbedding.embedding)}::vector,
                NOW(),
                NOW()
              )
              RETURNING id
            `;
          }),
        );
      }

      return newDocument;
    });

    return response;
  }

  async getFiles(request: GetFilesRequest): Promise<GetFilesResponse[]> {
    const projectFiles: GetFilesResponse[] = [];

    const files = await prisma.documents.findMany({
      where: {
        projectId: request.projectId,
        companyId: request.companyId,
        isArchived: false,
      },
    });

    for (const file of files) {
      const response = await this.s3StorageService.retrieveFileFromS3Bucket({
        fileName: file.name,
      });

      const rawBytes = await response.Body?.transformToByteArray();
      const bytes = rawBytes ? new Uint8Array(rawBytes) : undefined;

      projectFiles.push({
        file: {
          ...file,
          status: file.isArchived ? 'archived' : 'active',
          uploadedAt: file.createdAt,
        },
        bytes,
      });
    }

    return projectFiles;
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

    await this.s3StorageService.deleteFileFromS3Bucket({
      fileName: document.name,
    });

    return { success: true, message: 'documents successfully deleted' };
  }
}
