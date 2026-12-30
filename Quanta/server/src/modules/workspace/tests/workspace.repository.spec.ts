import { describe, it, expect, mock } from 'bun:test';

// Records which tables a company creation writes to
let written: string[] = [];
const tx = new Proxy(
  {},
  {
    get: (_target, table: string) =>
      table === '$executeRaw'
        ? async () => written.push('embedding')
        : {
            create: async () => (written.push(table), { id: `${table}-1`, name: 'Acme', isArchived: false }),
          },
  },
);
mock.module('@/core/database/postgres', () => ({
  prisma: { $transaction: async (run: any) => run(tx) },
}));
mock.module('@/core/Ai/openAi', () => ({
  openAi: { embeddings: { create: async () => ({ data: [{ embedding: [1] }] }) } },
}));
mock.module('@/core/storage/s3.bucket', () => ({
  s3Client: { send: async () => ({ $metadata: { httpStatusCode: 200 } }) },
}));

const { WorkspaceRepository } = await import('@/modules/workspace/workspace.repository');

const defaults = ['companies', 'siteClasses', 'windClasses', 'buildingClasses', 'workspaces'];
const record = { userId: 'u1', name: 'Acme' } as any;

describe('what a new company starts with', () => {
  it('includes the classes a project needs, without a policy', async () => {
    written = [];
    const workspace = await new WorkspaceRepository().createCompanyWorkspace({
      ...record,
      chunkedCompanyPolicy: [],
    });
    expect(written).toEqual(defaults);
    expect(workspace.companyId).toBe('companies-1');
  });

  it('is the same with a policy, plus the policy itself', async () => {
    written = [];
    process.env.AWS_S3_BUCKET_URL = 'https://bucket.example';
    await new WorkspaceRepository().createCompanyWorkspace({
      ...record,
      companyPolicy: { buffer: Buffer.from('%PDF'), mimetype: 'application/pdf' },
      chunkedCompanyPolicy: [{ documentTitle: 'p.pdf', documentPageNumber: 1, chunkedContent: ['text'] }],
    });
    expect(written).toEqual([...defaults, 'documents', 'embedding']);
  });
});
