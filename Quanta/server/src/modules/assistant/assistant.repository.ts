/**
 * assistant.repository.ts
 *
 * AssistantRepository: does the assistant's work. For a question it finds the
 * closest passages of the project's uploaded specification (embedding search,
 * then reranking), builds the system prompt from them, asks the AI model for a
 * reply and saves both messages. It also returns a project's recent chat
 * history.
 */

import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { prisma } from '@/core/database/postgres';
import { openAi } from '@/core/Ai/gemini.ai';
import { Reranker } from 'flashrank-js';
import fs from 'fs';
import path from 'path';
import type {
  ChatWithAssistantInput,
  GetChatHistoryInput,
} from '@/modules/assistant/contracts/assistant.schema';

// Handles retrieval-augmented assistant chat and chat history persistence.
@Injectable()
export class AssistantRepository {
  // Embeds the user query, retrieves and reranks project document chunks, generates an AI reply, and persists messages.
  async chatWithAssistant({
    projectId,
    companyId,
    clerkId,
    userMessage,
  }: ChatWithAssistantInput) {
    // Look up the user by Clerk ID and ensure they exist.
    const user = await prisma.users.findUnique({ where: { clerkId: clerkId } });
    if (user == undefined) {
      throw new NotFoundException(
        'User does not exist, login in again or signup',
      );
    }

    // Fetch a document belonging to the user and specified project.
    const document = await prisma.documents.findFirst({
      where: { projectId: projectId, userId: user.id },
    });
    if (document == undefined || document == null) {
      throw new NotFoundException(
        'No documents are uploaded, upload documents so Ai can help you',
      );
    }
    // Generate a vector embedding for the incoming user message.
    const embeddedResult = await openAi.embeddings.create({
      model: 'text-embedding-3-small',
      input: userMessage,
      encoding_format: 'float',
    });

    // Ensure the embedding API returned at least one vector entry.
    if (!embeddedResult.data || embeddedResult.data.length == 0) {
      throw new InternalServerErrorException('Failed to embed files');
    }
    // Extract the embedding float array and serialize it as a JSON string for pgvector.
    const embedding = embeddedResult.data[0]?.embedding;

    const embeddingString = JSON.stringify(embedding);

    // Query top 5 closest document chunks by cosine distance using pgvector.
    const relevantChunks = await prisma.$queryRaw<{ chunkText: string }[]>`
  SELECT de."chunkText"
  FROM document_embeddings de
  WHERE de."userId" = ${user.id}
    AND de."documentId" = ${document.id}
  ORDER BY de."embedding" <=> ${embeddingString}::vector ASC
  LIMIT 5
`;

    // Rerank candidate chunks against the user message.
    const reRanker = await Reranker.create();

    // Score and order candidate chunks by relevance to userMessage.
    const ranked = reRanker.rerank({
      query: userMessage,
      documents: relevantChunks.map((eachChunk) => eachChunk.chunkText),
      topN: 5,
    });

    // Filter reranked chunks to keep only those meeting the relevance threshold.
    const mostSimilar = (await ranked).filter((eachChunk) => {
      return eachChunk.score >= 0.5;
    });

    // Format filtered chunks into a combined text block.
    let chunkTexts = '';
    let indexNumber = 0;
    for (const eachChunk of mostSimilar) {
      chunkTexts += `chunkNumber:${indexNumber}\ncontent : ${eachChunk.document}\n\n`;
      indexNumber += 1;
    }
    // Persist the user's message in the chat history table.
    const chatMessage = await prisma.conversations.create({
      data: {
        userId: user.id,
        role: 'user',
        content: userMessage,
        companyId: companyId,
        projectId:projectId
      },
    });
    // Verify user message persistence succeeded before building the prompt.
    if (chatMessage == undefined) {
      throw new InternalServerErrorException('couldn`t save user message');
    }
    // Load the base system prompt template from disk and inject query and retrieved chunks.
    const file = fs.readFileSync(
      path.join(__dirname, '../assistant/ai/systemPrompts', 'quantaAi.md'),
      'utf-8',
    );
    // Substitute placeholders in the prompt template with the current query and formatted chunks.
    const systemPrompt = file
      .replace('{userMessage}', userMessage)
      .replace('{retrievedChunks}', chunkTexts.trim());

    // Log the assembled system prompt for debugging.
    console.log(systemPrompt);

    // Retrieve recent conversation messages and format them for the chat completion API.
    const chatHistory = await prisma.conversations.findMany({
      where: { projectId, companyId, userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
    // Reverse newest-first rows into chronological order and map to OpenAI message roles.
    const llmChatHistory = chatHistory.reverse().map((chat) => ({
      role: chat.role as 'user' | 'assistant',
      content: chat.content,
    }));

    // Request a chat completion using the system prompt, recent history, and current user message.
    const llmResponse = await openAi.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        ...llmChatHistory,
        {
          role: 'user',
          content: userMessage,
        },
      ],
    });

    // Persist and return the assistant's response message.
    const AiChatMessage = await prisma.conversations.create({
      data: {
        userId: user.id,
        content: llmResponse.choices[0].message.content ?? '',
        role: 'assistant',
        companyId: companyId,
        projectId:projectId
      },
    });

    // Return the saved assistant message payload to the caller.
    return {
      content: AiChatMessage.content,
      role: AiChatMessage.role,
      companyId: AiChatMessage.companyId,
      id: AiChatMessage.id,
    };
  }
  // The passages of the company's own policy closest to the question.
  async getCompanyPolicyPassages({
    userId,
    companyId,
    question,
  }: {
    userId: string;
    companyId: string;
    question: string;
  }): Promise<{ name: string; pageNumber: number; chunkText: string }[]> {
    // Company-level documents are the ones that belong to no project
    const policies = await prisma.documents.count({
      where: { userId, companyId, projectId: null, isArchived: false },
    });
    if (policies === 0) return [];

    const embedded = await openAi.embeddings.create(
      { model: 'text-embedding-3-small', input: question },
      { timeout: 10_000 },
    );
    const vector = JSON.stringify(embedded.data[0].embedding);

    // MATERIALIZED: filter to this company first, then rank. Ranking through
    // the shared vector index could return nothing for a small company.
    return await prisma.$queryRaw`
      WITH policy AS MATERIALIZED (
        SELECT d.name, de."pageNumber", de."chunkText", de.embedding
        FROM document_embeddings de
        JOIN documents d ON d.id = de."documentId"
        WHERE d."userId" = ${userId}
          AND d."companyId" = ${companyId}
          AND d."projectId" IS NULL
          AND d."isArchived" = false
          AND de."isArchived" = false
          AND de.embedding IS NOT NULL
      )
      SELECT name, "pageNumber", "chunkText"
      FROM policy
      ORDER BY embedding <=> ${vector}::vector
      LIMIT 8
    `;
  }

  // Retrieves up to 10 recent chat messages for a user within a project and company.
  async getChatHistory({
    projectId,
    companyId,
    clerkId,
  }: GetChatHistoryInput) {
    // Run user lookup and chat history query inside a transaction.
    const response = await prisma.$transaction(async (tx) => {
      // Look up the user by Clerk ID and throw if not found.
      const user = await tx.users.findFirst({ where: { clerkId: clerkId } });
      if (!user || user == null) {
        throw new NotFoundException('user does not exist');
      }

      // Query up to 10 chat messages matching user, company, and project.
      const chatHistory = await tx.conversations.findMany({
        where: { userId: user.id, companyId: companyId, projectId: projectId },
        take: 50,
         orderBy: { createdAt: 'desc' },
      });
      return chatHistory.reverse();
    });
    return response;
  }
}