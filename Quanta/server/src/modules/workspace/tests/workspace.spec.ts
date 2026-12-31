import { describe, it, expect } from 'bun:test';

process.env.OPEN_AI_KEY ??= 'test-key';
const { WorkspaceService } = await import('@/modules/workspace/workspace.service');

describe('creating a company', () => {
  it('works without a policy PDF', async () => {
    let record: any;
    const repository = {
      companyNameTaken: async () => false,
      createCompanyWorkspace: async (value: any) => {
        record = value;
        return { id: 'w1' };
      },
    };
    const service = new WorkspaceService(repository as any, { getUserId: async () => 'u1' } as any);

    await service.createNewWorkspace('clerk', { name: 'Acme' } as any, undefined);

    expect(record.chunkedCompanyPolicy).toEqual([]);
    expect(record.companyPolicy).toBeUndefined();
  });
});
