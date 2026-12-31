import { describe, it, expect, spyOn } from 'bun:test';
import { NotFoundException } from '@nestjs/common';
import { PDFParse } from 'pdf-parse';
import { FilesController } from '@/modules/documents/documents.controller';
import { FilesRepository } from '@/modules/documents/storage/postgres/repositories/documents.postgres';

const access = {
  requireProjectAccess: async () => {
    throw new NotFoundException('Project not found');
  },
};
const params = { companyId: 'c1', projectId: 'other', documentId: 'd1' };

describe("files of someone else's project", () => {
  let reached = false;
  const touch = async () => (reached = true);
  const controller = new FilesController(
    { filesUpload: touch, getFiles: touch, getFileContent: touch, deleteFiles: touch } as any,
    access as any,
  );

  const routes: [string, () => Promise<unknown>][] = [
    ['upload', () => controller.filesUpload('clerk', 'c1', [], { projectId: 'other' } as any)],
    ['list', () => controller.getFiles('clerk', params)],
    ['open', () => controller.getFileContent('clerk', params)],
    ['delete', () => controller.deleteFiles('clerk', params)],
  ];

  it.each(routes)('cannot be reached: %s', async (_name, call) => {
    await expect(call()).rejects.toThrow('Project not found');
    expect(reached).toBe(false);
  });
});

describe('a file with too much text', () => {
  it('is named in the refusal', async () => {
    const getText = spyOn(PDFParse.prototype, 'getText').mockResolvedValue({
      pages: [{ num: 1, text: 'word '.repeat(30_000) }],
    } as any);
    await expect(
      new FilesRepository({} as any).readPages('huge.pdf', Buffer.from('%PDF')),
    ).rejects.toThrow('huge.pdf');
    getText.mockRestore();
  });
});
