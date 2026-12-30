import { describe, it, expect } from 'bun:test';
import { s3Client } from '@/core/storage/s3.bucket';
import { S3StorageService } from '@/modules/documents/storage/s3/s3Storage.service';
import { FilesService } from '@/modules/documents/documents.service';
import {
  documentKey,
  newDocumentKey,
} from '@/modules/documents/storage/s3/documentKey';

const file = (originalName: string) => ({
  originalName,
  buffer: Buffer.from(originalName),
  mimeType: 'application/pdf',
  size: 1,
  encoding: '7bit',
});
const request = {
  userId: 'u1',
  companyId: 'c1',
  projectId: 'p1',
  documentType: 'projectDocument' as const,
};

function setup({ rejects = '', saveFails = false } = {}) {
  const stored: string[] = [];
  const removed: string[] = [];
  const saved: any[] = [];
  const repository = {
    readPages: async (buffer: Buffer) => {
      if (buffer.toString() === rejects) throw new Error('too big');
      return [{ num: 1, text: 'x' }];
    },
    saveNewFiles: async (rows: any[]) => {
      if (saveFails) throw new Error('db down');
      saved.push(...rows);
    },
  };
  const s3 = {
    insertFileToS3Bucket: async ({ key }: { key: string }) => {
      stored.push(key);
      return `https://bucket.example/${key}`;
    },
    deleteFileFromS3Bucket: async ({ key }: { key: string }) => {
      removed.push(key);
    },
  };
  const service = new FilesService(repository as any, s3 as any);
  return { service, stored, removed, saved };
}

describe('document keys', () => {
  it('differ for every upload and never carry the file name', () => {
    expect(newDocumentKey('u1')).not.toBe(newDocumentKey('u1'));
    expect(newDocumentKey('u1')).toMatch(/^project-documents\/u1\/[0-9a-f-]+\.pdf$/);
  });

  it('are read back from a new row, and from an older row by its name', () => {
    const key = newDocumentKey('u1');
    expect(documentKey({ fileUrl: `https://b.example/${key}`, name: 'a.pdf' })).toBe(key);
    expect(documentKey({ fileUrl: 'https://b.example/my plan #2.pdf', name: 'my plan #2.pdf' })).toBe('my plan #2.pdf');
  });
});

describe('uploading several files', () => {
  it('saves every file under its own key, even with the same name', async () => {
    const { service, stored, saved } = setup();
    await service.filesUpload(request, [file('a.pdf'), file('a.pdf')]);
    expect(saved.map((row) => row.fileName)).toEqual(['a.pdf', 'a.pdf']);
    expect(new Set(stored).size).toBe(2);
  });

  it('stores nothing when any file is refused', async () => {
    const { service, stored, saved } = setup({ rejects: 'b.pdf' });
    await expect(service.filesUpload(request, [file('a.pdf'), file('b.pdf')])).rejects.toThrow('too big');
    expect(stored).toEqual([]);
    expect(saved).toEqual([]);
  });

  it('removes what it stored when the database save fails', async () => {
    const { service, stored, removed } = setup({ saveFails: true });
    await expect(service.filesUpload(request, [file('a.pdf'), file('b.pdf')])).rejects.toThrow('db down');
    expect(removed).toEqual(stored);
  });
});

describe('deleting a stored file', () => {
  it('accepts the 204 S3 answers with', async () => {
    const send = s3Client.send;
    s3Client.send = (async () => ({ $metadata: { httpStatusCode: 204 } })) as any;
    try {
      await expect(new S3StorageService().deleteFileFromS3Bucket({ key: 'k' })).resolves.toBeDefined();
    } finally {
      s3Client.send = send;
    }
  });
});
