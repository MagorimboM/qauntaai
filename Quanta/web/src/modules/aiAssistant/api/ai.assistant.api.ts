/**
 * ai.assistant.api.ts
 *
 * The front end's calls to the AI assistant routes of the backend: loading the
 * saved conversation and sending one question. The backend identifies the user
 * from the Clerk token that apiClient attaches, so no call here sends a userId.
 */

import { apiClient } from "@/core/api/axios.api";
import type {
  GetChatHistoryRequest,
  SendUserMessageRequest,
} from "@/modules/aiAssistant/contracts/aiAssistant.request.contract";
import type { Message } from "@/modules/aiAssistant/contracts/aiAssistant.response.contract";

// The latest messages of one conversation, oldest first.
async function getChatHistory(
  request: GetChatHistoryRequest,
): Promise<Message[]> {
  const response = await apiClient.get(
    `${request.companyId}/assistant/chatHistory`,
    { params: { projectId: request.projectId } },
  );
  return response.data;
}

// Sends one question and returns the assistant's reply.
async function sendUserMessage(
  request: SendUserMessageRequest,
): Promise<Message> {
  const response = await apiClient.post(`${request.companyId}/assistant/chat`, {
    userMessage: request.userMessage,
    projectId: request.projectId,
  });

  return response.data;
}

export { getChatHistory, sendUserMessage };