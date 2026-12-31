import { describe, it, expect } from 'bun:test';
import { NotFoundException } from '@nestjs/common';
import { ProjectsService } from '@/modules/projects/projects.service';

describe('creating a project', () => {
  it("is refused in someone else's company before anything is written", async () => {
    let written = false;
    const repository = { createNewProject: async () => (written = true) };
    const access = {
      requireCompanyAccess: async () => {
        throw new NotFoundException('Company not found');
      },
    };
    const service = new ProjectsService(repository as any, access as any);

    await expect(service.createNewProject('clerk', 'other', {} as any)).rejects.toThrow('Company not found');
    expect(written).toBe(false);
  });
});
