/**
 * AiAssistant.tsx
 *
 * The floating chat assistant shown in the workspace. It opens as a chat panel
 * where the user asks questions about their uploaded documents, loads the saved
 * conversation for the active company (and project, when inside one), sends each
 * question to the backend and shows the assistant's reply. Hidden in a personal
 * workspace, because it needs a company.
 */

import { useState, useRef, useEffect } from "react";
import { Sparkles, X, Send } from "lucide-react";
import {
  getChatHistory,
  sendUserMessage,
} from "@/modules/aiAssistant/api/ai.assistant.api";
import type { Message } from "@/modules/aiAssistant/contracts/aiAssistant.response.contract";
import { getActiveScope } from "@/common/storage/activeScope";

/**
 * Floating chat assistant.
 *
 * WHAT IT KNOWS: the documents the user has uploaded (project specs ONLY) plus the conversation so far. 
 * It does not see quantities or recipes, so it answers questions like
 * "what concrete strength does the spec call for?", not "how many bricks do I need?".
 * SCOPE: one conversation per company, and one per project when the user is
 * inside a project. Inside a project it also reads that project's documents.
 *
 * It needs a company, so it stays hidden in a personal workspace.
 * TODO :: [backend] support a personal (no company) conversation, then drop the hidden state.
 */
export function AiAssistant() {
  const { companyId, projectId } = getActiveScope();

  const [chatOpen, setChatOpen] = useState<boolean>(false);
  const [chatInput, setChatInput] = useState<string>("");
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [typeIndicator, setTypeIndicator] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load the saved conversation for the company/project the user is in
  useEffect(() => {
    if (!companyId || projectId == null) return;
    const activeCompanyId = companyId;
    const activeProjectId = projectId;

    async function fetchChatHistory() {
      const chatHistory = await getChatHistory({
        companyId: activeCompanyId,
        projectId: activeProjectId,
      });
      setChatMessages(chatHistory);
    }

    fetchChatHistory();
  }, [companyId, projectId]);

  // Keep the newest message in view
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  async function submitMessage() {
    const message = chatInput.trim();
    // Ignore empty input, and a second question while one is still being answered
    if (!message || typeIndicator || !companyId || projectId == null) return;

    setChatInput("");
    setTypeIndicator(true);
    // Show the question straight away; the backend saves it as part of answering
    setChatMessages((prev) => [...prev, { role: "user", content: message }]);
    try {
      const reply = await sendUserMessage({
        companyId,
        projectId,
        userMessage: message,
      });
      setChatMessages((prev) => [...prev, reply]);
    } catch {
      // apiClient already reports the failure through the global error state
    } finally {
      setTypeIndicator(false);
    }
  }

  if (!companyId) return null;

  const canSend = chatInput.trim() !== "" && !typeIndicator;

  return (
    <>
      {chatOpen && (
        <div
          className="font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em] absolute bottom-5 right-5 z-30 flex h-[540px] w-[380px] flex-col overflow-hidden border border-[#2a2a2a] bg-[#1f1f1f] text-[#f2efe6] shadow-[0_24px_60px_rgba(0,0,0,0.6)]"
        >
          {/* Header */}
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#2a2a2a] px-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-[2px] border border-[#2e2e2e] bg-[#151515] text-[#f4e0ad]">
                <Sparkles className="size-3.5" />
              </span>
              <div className="leading-tight">
                <div className="text-xs font-semibold text-[#f2efe6]">
                  AI assistant
                </div>
                <div className="text-[11px] text-[#a8a496]">
                  Reads your uploaded documents
                </div>
              </div>
            </div>
            <button
              onClick={() => setChatOpen(false)}
              aria-label="Close assistant"
              className="flex size-7 cursor-pointer items-center justify-center rounded-[2px] text-[#a8a496] transition-colors hover:bg-[#262626] hover:text-[#f2efe6]"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-2.5 overflow-auto bg-[#151515] p-3.5">
            {chatMessages.length === 0 && !typeIndicator ? (
              <p className="px-6 py-10 text-center text-[11px] leading-relaxed text-[#8a8678]">
                Ask about your specs, drawings and company policies, for example
                "what concrete strength does the spec call for?"
              </p>
            ) : null}

            {chatMessages.map((msg, index) => (
              <div
                key={msg.id ?? index}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "assistant" && (
                  <span className="mr-2 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[2px] border border-[#2e2e2e] bg-[#1f1f1f] text-[#f4e0ad]">
                    <Sparkles className="size-3" />
                  </span>
                )}
                <div
                  className={`max-w-[80%] whitespace-pre-wrap rounded-[2px] px-3 py-2 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "border border-[#2e2e2e] bg-[#242424] text-[#f2efe6]"
                      : "border border-[#2a2a2a] bg-[#1f1f1f] text-[#f2efe6]"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {typeIndicator && (
              <div className="flex justify-start">
                <span className="mr-2 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[2px] border border-[#2e2e2e] bg-[#1f1f1f] text-[#f4e0ad]">
                  <Sparkles className="size-3" />
                </span>
                <div
                  className="flex items-center gap-1 rounded-[2px] border border-[#2a2a2a] bg-[#1f1f1f] px-3 py-2.5"
                  aria-label="Assistant is typing"
                >
                  <span className="size-1 animate-pulse rounded-full bg-[#8a8678]" />
                  <span className="size-1 animate-pulse rounded-full bg-[#8a8678] [animation-delay:150ms]" />
                  <span className="size-1 animate-pulse rounded-full bg-[#8a8678] [animation-delay:300ms]" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="shrink-0 border-t border-[#2a2a2a] bg-[#1f1f1f] p-2.5">
            <div className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submitMessage();
                }}
                placeholder="Ask about your documents…"
                className="h-8 flex-1 rounded-[2px] border border-[#2e2e2e] bg-[#151515] px-2.5 text-xs text-[#f2efe6] outline-none transition-colors placeholder:text-[#8a8678] focus:border-[#f4e0ad]"
              />
              <button
                onClick={() => submitMessage()}
                disabled={!canSend}
                aria-label="Send message"
                className="flex size-8 cursor-pointer items-center justify-center rounded-[2px] bg-[#f4e0ad] text-[#1f1f1f] transition-colors hover:bg-[#fff1cc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating open button, with a label that says what it is for */}
      {!chatOpen && (
        <button
          onClick={() => setChatOpen(true)}
          aria-label="Ask your assistant about your uploaded building spec"
          className="font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em] group absolute bottom-24 right-14 z-20 flex cursor-pointer items-center gap-2.5 focus-visible:outline-none"
        >
          <span className="rounded-[2px] border border-[#2e2e2e] bg-[#1f1f1f] px-3 py-2 text-xs font-medium text-[#f2efe6] shadow-[0_12px_30px_rgba(0,0,0,0.5)] transition-colors group-hover:border-[#f4e0ad]">
            Ask your assistant about your uploaded building spec
          </span>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#f4e0ad] text-[#1f1f1f] shadow-[0_12px_30px_rgba(0,0,0,0.5)] transition-colors group-hover:bg-[#fff1cc] group-focus-visible:ring-2 group-focus-visible:ring-[#f4e0ad]/40">
            <Sparkles className="size-4" />
          </span>
        </button>
      )}
    </>
  );
}