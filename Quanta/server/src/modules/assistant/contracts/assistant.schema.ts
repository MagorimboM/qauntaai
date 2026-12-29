/**
 * assistant.schema.ts
 *
 * The rules and the types for the assistant module, in one place. The Zod
 * schemas are checked by ZodValidationPipe before a route runs (a bad body or
 * query gets a 400 and never reaches the service), and every type the
 * controller, service and repository use is read from those schemas, so the
 * rules and the types can't drift apart.
 */

import { z } from 'zod';
import { optionalQueryText } from '@/common/validations/global.input.fields';

// The rules for the assistant's routes, checked by ZodValidationPipe before each
// route runs. A bad body or query gets a 400 and never reaches the service.

// The longest question one message may hold. Capped because every question is
// sent to a paid model.
export const MAX_MESSAGE_LENGTH = 4000;

// POST /:companyId/assistant/chat   { userMessage, projectId? }
//
// Deliberately NOT accepted from the client (Zod drops any other field):
//  - userId: taken from the verified Clerk token, so nobody can chat as someone else
//  - companyId: taken from the URL, so there is one source of truth
//  - role: a question is always saved as "user"; the client can't write
//    "assistant" messages into the history the model later reads
export const sendMessageSchema = z.object({
  // Trimmed at the ends only: its line breaks and spacing are kept, because a
  // question can be a pasted list or several paragraphs
  userMessage: z
    .string({ error: 'Type a question for the assistant.' })
    .trim()
    .min(1, 'Type a question for the assistant.')
    .max(
      MAX_MESSAGE_LENGTH,
      `Keep the question to ${MAX_MESSAGE_LENGTH} characters or fewer.`,
    ),

  // Set when the user is inside a project: the assistant then also reads that
  // project's documents and keeps a separate conversation for it. Undefined
  // when missing or blank.
  projectId: z
    .string({ error: 'Need a project Id, create project first' })
    .trim(),
});

// GET /:companyId/assistant/chatHistory?projectId=...
// Without a project, the company-level conversation.
export const chatHistoryQuerySchema = z.object({
  projectId: z
    .string({ error: 'Need a project Id, create project first' })
    .trim(),
});

// What the controller hands the service: the validated request plus the two
// values that come from the token (clerkId) and the URL (companyId).
export const chatWithAssistantInputSchema = sendMessageSchema.extend({
  clerkId: z.string(),
  companyId: z.string(),
});

export const getChatHistoryInputSchema = chatHistoryQuerySchema.extend({
  clerkId: z.string(),
  companyId: z.string(),
});

// One message of a conversation, as it is kept in the chat history
export const chatHistoryItemSchema = z.object({
  id: z.string(),
  role: z.enum(['user', 'assistant']),
  content: z.string(),
  createdAt: z.date(),
});

// ---- Types (read from the schemas above) ----

// Body of POST /:companyId/assistant/chat: the question (trimmed, at most 4000
// characters) and, inside a project, the project's id.
export type SendMessageRequest = z.output<typeof sendMessageSchema>;

// Query of GET /:companyId/assistant/chatHistory
export type ChatHistoryQuery = z.output<typeof chatHistoryQuerySchema>;

export type ChatWithAssistantInput = z.output<
  typeof chatWithAssistantInputSchema
>;

export type GetChatHistoryInput = z.output<typeof getChatHistoryInputSchema>;

// A single message entry in a conversation history.
export type ChatHistoryItem = z.output<typeof chatHistoryItemSchema>;