/**
 * assistant.service.ts
 *
 * AssistantService: the service layer of the assistant. It passes chat and
 * chat-history requests on to AssistantRepository, which does the work.
 */

// TODO :: Model is taking time to respond, will have to increase timeout and let the user know. 


import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { AssistantRepository } from '@/modules/assistant/assistant.repository';
import type {
  ChatWithAssistantInput,
  GetChatHistoryInput,
} from '@/modules/assistant/contracts/assistant.schema';
import { openAi } from '@/core/Ai/openAi';
import fs from 'fs';
import path from 'path';
import { prisma } from '@/core/database/postgres';

// Service layer delegating assistant chat and history operations to AssistantRepository.
@Injectable()
export class AssistantService {
  // Inject AssistantRepository for database and retrieval-augmented generation queries.
  constructor(private readonly assistantRepository: AssistantRepository) {}

  // Send a user message to the assistant and return the persisted reply.
  async RAGSystem({
    clerkId,
    companyId,
    projectId,
    userMessage,
  }: ChatWithAssistantInput) {
    const user = await prisma.users.findUnique({
      where: { clerkId: clerkId },
    });
    if (user == null || user == undefined) {
      throw new NotFoundException('User does not exist in the records');
    }

    // save user message:

    const userConversation = await prisma.conversations.create({
      data: {
        projectId: projectId,
        userId: user.id,
        companyId: companyId,
        content: userMessage,
        role: 'user',
      },
    });

    if (userConversation == null || userConversation == undefined) {
      throw new InternalServerErrorException('user message could not be saved');
    }

    // get chat history
    const conversations = await prisma.conversations.findMany({
      where: { projectId: projectId, userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    // the query returns the newest message first, so turn it around to read
    // oldest to newest (the last item must be the latest message)
    const chatHistory = conversations.reverse().map((conversation, key) => ({
      role: conversation.role as 'user' | 'assistant',
      content: conversation.content,
    }));

    // get every live document of the project, oldest first
    const projectDocuments = await prisma.documents.findMany({
      where: { userId: user.id, projectId: projectId, isArchived: false },
      orderBy: { createdAt: 'asc' },
    });

    // get the pages of those documents from the embeddings table, in page order
    const projectChunks = await prisma.documentEmbeddings.findMany({
      where: {
        documentId: { in: projectDocuments.map((document) => document.id) },
        userId: user.id,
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

    // no document, or documents with no pages saved, count as no document
    if (projectContents === '') {
      // plug it in showing no documents
      const response = await openAi.responses.create({
        model: 'gpt-5.6-sol',
        input: [
          {
            role: 'system',
            content: fs
              .readFileSync(
                path.join(__dirname, './ai/systemPrompts/quantitySurveyorAssistant.md'),
                'utf-8',
              )
              .replace('{document}', () => 'NO DOCUMENT UPLOADED')
              .replace('{userMessage}', () => userMessage.trim()),
          },
          ...chatHistory,
        ],
      });
      // save the response to database and return the respnse to user

      const assistantResponse = await prisma.conversations.create({
        data: {
          userId: user.id,
          role: 'assistant',
          projectId: projectId,
          companyId: companyId,
          content: response.output_text.trim(),
        },
      });
      if (assistantResponse == null || assistantResponse == undefined) {
        throw new InternalServerErrorException(
          'Error saving the Assistant response',
        );
      }
      return assistantResponse;
    } else {
      const userQuestionResponse = await openAi.responses.create({
        model: 'gpt-5.6-sol',
        input: [
          {
            role: 'system',
            content: fs
              .readFileSync(
                path.join(__dirname, './ai/systemPrompts/quantitySurveyorAssistant.md'),
                'utf-8',
              )
              .replace('{document}', () => projectContents)
              .replace('{userMessage}', () => userMessage),
          },
          ...chatHistory,
        ],
      });
      // save the response ot the database

      const assistantResponse = await prisma.conversations.create({
        data: {
          projectId: projectId,
          companyId: companyId,
          role: 'assistant',
          content: userQuestionResponse.output_text.trim(),
          userId: user.id,
        },
      });

      if (assistantResponse == null || assistantResponse == undefined) {
        throw new InternalServerErrorException(
          'Could not save assistant response',
        );
      }

      return assistantResponse;
    }
  }
  // Fetch recent chat history for the given user, company, and project.
  async getChatHistory({ projectId, companyId, clerkId }: GetChatHistoryInput) {
    // Delegate history lookup to the repository.
    return await this.assistantRepository.getChatHistory({
      projectId,
      companyId,
      clerkId,
    });
  }
}