/**
 * assistant.service.ts
 *
 * AssistantService: the service layer of the assistant. It passes chat and
 * chat-history requests on to AssistantRepository, which does the work.
 */

// TODO :: Currently GPT 5.2 PRO is taking time to respond. latency... need to fix the timeout to longer timeout
// TODO  :: tell the user that the network is a bit slow its still working on it. 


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
      take: 10,
    });

    const chatHistory = conversations.map((conversation, key) => ({
      role: conversation.role as 'user' | 'assistant',
      content: conversation.content,
    }));

    // get the document chunks from the embeddings table

    const projectDocument = await prisma.documents.findFirst({
      where: { userId: user.id, projectId: projectId },
    });

    if (projectDocument == null || projectDocument == undefined) {
      // plug it in showing no documents
      const response = await openAi.responses.create({
        model: 'gpt-5.2-pro',
        input: [
          {
            role: 'system',
            content: fs
              .readFileSync(
                path.join(__dirname, './ai/systemPrompts/quantitySurveyorAssistant.md'),
                'utf-8',
              )
              .replace('{document}', 'NO DOCUMENT UPLOADED')
              .replace('{userMessage}', userMessage.trim()),
          },
          ...chatHistory,
        ],
      });

      console.log({ systemResponse: response.output_text });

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
      // get the chunks from the database
      const projectChunks = await prisma.documentEmbeddings.findMany({
        where: { documentId: projectDocument?.id, userId: user.id },
      });
      // sort out the page number.
      projectChunks.sort(
        (chunkA, chunkB) => chunkA.pageNumber - chunkB.pageNumber,
      );
      // sort out the index after.
      projectChunks.sort(
        (chunkA, chunkB) => chunkA.chunkIndex - chunkB.chunkIndex,
      );

      let projectDocumentContent = projectChunks.map(
        (projectChunk, key) => projectChunk.chunkText,
      );

      const projectContents = projectDocumentContent.toLocaleString();

      console.log({projectDocuments: projectContents})

      const userQuestionResponse = await openAi.responses.create({
        model: 'gpt-5.2-pro',
        input: [
          {
            role: 'system',
            content: fs
              .readFileSync(
                path.join(__dirname, './ai/systemPrompts/quantitySurveyorAssistant.md'),
                'utf-8',
              )
              .replace('{document}', projectContents)
              .replace('{userMessage}', userMessage),
          },
          ...chatHistory,
        ],
      });
      console.log({ systemResponse: userQuestionResponse.output_text });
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
