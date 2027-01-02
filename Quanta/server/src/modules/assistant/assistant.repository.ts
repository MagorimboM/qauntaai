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
import { ai, GEMINI_MODEL, embedQuery } from '@/core/Ai/gemini.ai';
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
    let embedding: number[];
    try {
      embedding = await embedQuery(userMessage);
    } catch (error) {
      throw new InternalServerErrorException('Failed to embed the question');
    }

    // Serialize the float array as a JSON string for pgvector.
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
        projectId: projectId,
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

    // Log the assembled system prompt for debugging (never in production: it contains document text).
    if (process.env.NODE_ENV !== 'production') {
      console.log(systemPrompt);
    }

    // Retrieve recent conversation messages. The user's new message was saved
    // above, so it is already the last item here and is not added again.
    const chatHistory = await prisma.conversations.findMany({
      where: { projectId, companyId, userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    // Reverse newest-first rows into chronological order and map to Gemini's format:
    // the assistant is called 'model', and the text goes inside parts.
    const turns = chatHistory.reverse().map((chat) => ({
      role: chat.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: chat.content }],
    }));

    // Gemini expects the conversation to start with a user turn.
    const firstUserTurn = turns.findIndex((turn) => turn.role === 'user');
    const contents = turns.slice(Math.max(firstUserTurn, 0));

    // Ask Gemini for a reply using the system prompt and the recent history.
    let replyText: string;
    try {
      const llmResponse = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents,
        config: { systemInstruction: systemPrompt },
      });
      replyText = llmResponse.text ?? '';
    } catch (error) {
      throw new InternalServerErrorException('Cannot talk to the assistant');
    }

    // Persist and return the assistant's response message.
    const AiChatMessage = await prisma.conversations.create({
      data: {
        userId: user.id,
        content: replyText,
        role: 'assistant',
        companyId: companyId,
        projectId: projectId,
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

    const vector = JSON.stringify(await embedQuery(question));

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

  // Retrieves up to 50 recent chat messages for a user within a project and company.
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

      // Query up to 50 chat messages matching user, company, and project.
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