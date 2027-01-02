/**
 * assistant.service.ts
 *
 * AssistantService: the service layer of the assistant. It passes chat and
 * chat-history requests on to AssistantRepository, which does the work.
 */

// TODO :: Model is taking time to respond, will have to increase timeout and let the user know.


import {
  Injectable,
  PayloadTooLargeException,
} from '@nestjs/common';
import { encode } from 'gpt-tokenizer';
import { AccessService } from '@/auth/services/access.service';
import { AssistantRepository } from '@/modules/assistant/assistant.repository';
import type {
  ChatWithAssistantInput,
  GetChatHistoryInput,
} from '@/modules/assistant/contracts/assistant.schema';
import { ai } from '@/core/Ai/gemini.ai';
import fs from 'fs';
import path from 'path';
import { prisma } from '@/core/database/postgres';

// The most document text, in tokens, that one question may send to the model:
// a little over three documents of the largest size an upload accepts
const MAX_PROMPT_DOCUMENT_TOKENS = 100_000;

// Which Gemini model answers. Set GEMINI_MODEL to switch without a code change.
const GEMINI_MODEL = process.env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite';

// Service layer delegating assistant chat and history operations to AssistantRepository.
@Injectable()
export class AssistantService {
  // Inject AssistantRepository for database and retrieval-augmented generation queries.
  constructor(
    private readonly assistantRepository: AssistantRepository,
    private readonly accessService: AccessService,
  ) {}

  // Send a user message to the assistant and return the persisted reply.
  async RAGSystem({
    clerkId,
    companyId,
    projectId,
    userMessage,
  }: ChatWithAssistantInput) {
    const userId = await this.accessService.requireProjectAccess(
      clerkId,
      companyId,
      projectId,
    );

    // get every live document of the project, oldest first
    const projectDocuments = await prisma.documents.findMany({
      where: { userId, projectId, isArchived: false },
      orderBy: { createdAt: 'asc' },
    });

    // get the pages of those documents from the embeddings table, in page order
    const projectChunks = await prisma.documentEmbeddings.findMany({
      where: {
        documentId: { in: projectDocuments.map((document) => document.id) },
        userId,
        isArchived: false,
      },
      orderBy: [{ pageNumber: 'asc' }, { chunkIndex: 'asc' }],
    });

    // one text for the prompt : each page starts with its document name and page number
    const projectContents = projectDocuments
      .map((document) =>
        projectChunks
          .filter((projectChunk) => projectChunk.documentId === document.id)
          .map(
            (projectChunk) =>
              `Document: ${document.name}, Page ${projectChunk.pageNumber}\n${projectChunk.chunkText}`,
          )
          .join('\n\n'),
      )
      .filter((documentText) => documentText !== '')
      .join('\n\n');

    // Checked before the question is saved, so a refusal leaves no orphan message
    if (encode(projectContents).length > MAX_PROMPT_DOCUMENT_TOKENS) {
      throw new PayloadTooLargeException(
        'This project has too much document text for the assistant. Remove some documents and ask again.',
      );
    }

    // Also before saving: if the search fails, nothing is left unanswered
    const policyPassages =
      await this.assistantRepository.getCompanyPolicyPassages({
        userId,
        companyId,
        question: userMessage,
      });

    // save user message:
    await prisma.conversations.create({
      data: {
        projectId,
        userId,
        companyId,
        content: userMessage,
        role: 'user',
      },
    });

    // get chat history
    const conversations = await prisma.conversations.findMany({
      where: { projectId, userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    // the query returns the newest message first, so turn it around to read
    // oldest to newest (the last item must be the latest message)
    const chatHistory = conversations.reverse().map((conversation) => ({
      role: conversation.role as 'user' | 'assistant',
      content: conversation.content,
    }));

    // Gemini's format: the assistant is called 'model', and the text goes inside parts.
    // The conversation must start with a user turn, so skip any assistant replies at
    // the front (cutting history to 20 messages can leave one there).
    const firstUserTurn = chatHistory.findIndex((turn) => turn.role === 'user');
    const contents = chatHistory.slice(Math.max(firstUserTurn, 0)).map((turn) => ({
      role: turn.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: turn.content }],
    }));

    const prompt: Record<string, string> = {
      document: projectContents || 'NO DOCUMENT UPLOADED',
      companyPolicy:
        policyPassages
          .map(
            (passage) =>
              `Document: ${passage.name}, Page ${passage.pageNumber}\n${passage.chunkText}`,
          )
          .join('\n\n') || 'NO COMPANY POLICY UPLOADED',
      userMessage: userMessage.trim(),
    };
    // One pass, so placeholder-like text inside a document is left as it is
    const systemPrompt = fs
      .readFileSync(
        path.join(__dirname, './ai/systemPrompts/quantitySurveyorAssistant.md'),
        'utf-8',
      )
      .replace(
        /\{(document|companyPolicy|userMessage)\}/g,
        (_, key: string) => prompt[key],
      );

    // The system prompt (instructions + documents + policy) goes in systemInstruction,
    // the conversation (ending with the new question) goes in contents
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: { systemInstruction: systemPrompt },
    });

    // save the response to database and return the response to user
    return await prisma.conversations.create({
      data: {
        projectId,
        companyId,
        userId,
        role: 'assistant',
        content: (response.text ?? '').trim(),
      },
    });
  }

  // Fetch recent chat history for the given user, company, and project.
  async getChatHistory({ projectId, companyId, clerkId }: GetChatHistoryInput) {
    await this.accessService.requireProjectAccess(
      clerkId,
      companyId,
      projectId,
    );
    // Delegate history lookup to the repository.
    return await this.assistantRepository.getChatHistory({
      projectId,
      companyId,
      clerkId,
    });
  }
}