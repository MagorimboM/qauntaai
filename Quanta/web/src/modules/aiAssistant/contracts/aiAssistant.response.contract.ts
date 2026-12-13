/**
 * aiAssistant.response.contract.ts
 *
 * The shape of what the AI assistant routes send back: one chat message, either
 * the user's question or the assistant's reply.
 */

// One chat bubble. `id` is missing on a question the user has just typed,
// until the backend has saved it.
export type Message = {
  id?: string;
  role: "user" | "assistant";
  content: string;
};