import { describe, it, expect, mock, beforeEach } from 'bun:test';
import { NotFoundException, type INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';

let pageText = 'Slab is 100 mm.';
let saved: any[] = [];
let prompt = '';

mock.module('@/core/database/postgres', () => ({
  prisma: {
    documents: { findMany: async () => [{ id: 'd1', name: 'spec.pdf' }] },
    documentEmbeddings: {
      findMany: async () => [{ documentId: 'd1', pageNumber: 1, chunkText: pageText }],
    },
    conversations: {
      create: async ({ data }: any) => (saved.push(data), data),
      findMany: async () => [],
    },
  },
}));
mock.module('@/core/Ai/openAi', () => ({
  openAi: {
    responses: {
      create: async ({ input }: any) => ((prompt = input[0].content), { output_text: 'ok' }),
    },
  },
}));

const { AssistantService } = await import('@/modules/assistant/assistant.service');
const { AssistantController } = await import('@/modules/assistant/assistant.controller');

const ask = { clerkId: 'clerk', companyId: 'c1', projectId: 'p1', userMessage: 'how thick?' };
const passages = [{ name: 'policy.pdf', pageNumber: 2, chunkText: 'Allow 5% waste.' }];
const build = (access: any = { requireProjectAccess: async () => 'u1' }) =>
  new AssistantService({ getCompanyPolicyPassages: async () => passages } as any, access);

beforeEach(() => {
  pageText = 'Slab is 100 mm.';
  saved = [];
  prompt = '';
});

describe('assistant chat', () => {
  it('gives the model both the specification and the company policy', async () => {
    await build().RAGSystem(ask);
    expect(prompt).toContain('Slab is 100 mm.');
    expect(prompt).toContain('Document: policy.pdf, Page 2\nAllow 5% waste.');
    expect(prompt).not.toMatch(/\{(document|companyPolicy|userMessage)\}/);
  });

  it('leaves placeholder-like text inside a document alone', async () => {
    pageText = 'literal {companyPolicy}';
    await build().RAGSystem(ask);
    expect(prompt).toContain('literal {companyPolicy}');
  });

  it("refuses someone else's project and saves nothing", async () => {
    const access = {
      requireProjectAccess: async () => {
        throw new NotFoundException('Project not found');
      },
    };
    await expect(build(access).RAGSystem(ask)).rejects.toThrow('Project not found');
    expect(saved).toEqual([]);
  });

  it('refuses too much document text before saving the question', async () => {
    pageText = 'word '.repeat(110_000);
    await expect(build().RAGSystem(ask)).rejects.toThrow('too much document text');
    expect(saved).toEqual([]);
  });
});

describe('assistant failures', () => {
  it('saves no question when the policy search fails', async () => {
    const service = new AssistantService(
      {
        getCompanyPolicyPassages: async () => {
          throw new Error('search down');
        },
      } as any,
      { requireProjectAccess: async () => 'u1' } as any,
    );
    await expect(service.RAGSystem(ask)).rejects.toThrow('search down');
    expect(saved).toEqual([]);
  });

  it("does not show the history of someone else's project", async () => {
    let read = false;
    const service = new AssistantService(
      { getChatHistory: async () => (read = true) } as any,
      {
        requireProjectAccess: async () => {
          throw new NotFoundException('Project not found');
        },
      } as any,
    );
    await expect(service.getChatHistory(ask)).rejects.toThrow('Project not found');
    expect(read).toBe(false);
  });
});

describe('assistant rate limit', () => {
  it('answers ten questions a minute and refuses the eleventh', async () => {
    const module = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }])],
      controllers: [AssistantController],
      providers: [
        { provide: AssistantService, useValue: { RAGSystem: async () => ({}) } },
        { provide: APP_GUARD, useClass: ThrottlerGuard },
      ],
    }).compile();
    const app: INestApplication = module.createNestApplication();
    await app.init();

    const statuses: number[] = [];
    for (let i = 0; i < 11; i++) {
      const response = await request(app.getHttpServer())
        .post('/c1/assistant/chat')
        .send({ userMessage: 'hi', projectId: 'p1' });
      statuses.push(response.status);
    }
    await app.close();

    expect(statuses.slice(0, 10)).toEqual(Array(10).fill(201));
    expect(statuses[10]).toBe(429);
  });
});
