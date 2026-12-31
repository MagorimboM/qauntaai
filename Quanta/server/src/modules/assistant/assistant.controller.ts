/**
 * assistant.controller.ts
 *
 * The HTTP routes of the assistant, under /:companyId/assistant: POST chat
 * (send a question about a project) and GET chatHistory (the recent messages of
 * that project's conversation). It only checks the request and hands it on to
 * AssistantService.
 */

import { Controller, Post, Body, Get, Param, Query } from '@nestjs/common';
import { AssistantService } from '@/modules/assistant/assistant.service';
import { ClerkUserId } from '@/auth/services/currentUser.guard';
import { ZodValidationPipe } from '@/common/validations/global.input.validator';
import { Throttle } from '@nestjs/throttler';
import {
  chatHistoryQuerySchema,
  sendMessageSchema,
} from '@/modules/assistant/contracts/assistant.schema';
import type {
  ChatHistoryQuery,
  SendMessageRequest,
} from '@/modules/assistant/contracts/assistant.schema';

// Exposes endpoints for sending assistant chat messages and retrieving chat history under a company scope.
@Controller(':companyId/assistant')
export class AssistantController {
  // Injects the assistant service handling chat and history operations.
  constructor(private readonly assistantService: AssistantService) {}

  // Validates a chat request payload and forwards the message to the assistant service.
  @Post('chat')
  @Throttle({ default: { ttl: 60_000, limit: 10 } })
  async chat(
    @ClerkUserId() clerkId: string,
    @Param('companyId') companyId: string,
    @Body(new ZodValidationPipe(sendMessageSchema)) request: SendMessageRequest,
  ) {
    return await this.assistantService.RAGSystem({
      clerkId,
      companyId,
      projectId: request.projectId,
      userMessage: request.userMessage,
    });
  }

  // Validates query parameters and returns the chat history for the specified project and company.
  @Get('chatHistory')
  async getChatHistory(
    @ClerkUserId() clerkId: string,
    @Param('companyId') companyId: string,
    @Query(new ZodValidationPipe(chatHistoryQuerySchema)) query: ChatHistoryQuery,
  ) {
    return await this.assistantService.getChatHistory({
      clerkId,
      companyId,
      projectId: query.projectId,
    });
  }
}