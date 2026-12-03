import { useState, useRef, useEffect } from "react";
import { Sparkles, X, Send } from "lucide-react";
import {
  getChatHistory,
  sendUserMessage,
} from "@/modules/aiAssistant/api/ai.assistant.api";
import type { Message } from "@/modules/aiAssistant/contracts/aiAssistant.response.contract";
import { getActiveScope } from "@/common/storage/activeScope";

const fontClass =
  "font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em]";

/**
 * Floating chat assistant.
 *
 * WHAT IT KNOWS: the documents the user has uploaded (project specs and
 * drawings, company policies, personal references) plus the conversation so
 * far. It does not see quantities or recipes, so it answers questions like
 * "what concrete strength does the spec call for?", not "how many bricks do I need?".
 *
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
    // FIXED :: these used to `throw new Error("no projectId")` inside async
    // code. That is an unhandled promise rejection here, and in submitMessage
    // it left the typing indicator on forever. Outside a project there is
    // simply no conversation to load or send to.
    if (!companyId || projectId == null) return;
    const activeCompanyId = companyId;
    const activeProjectId = projectId;

    async function fetchChatHistory() {
      try {
        const chatHistory = await getChatHistory({
          companyId: activeCompanyId,
          projectId: activeProjectId,
        });
        setChatMessages(chatHistory);
      } catch {
        // apiClient already reports the failure through the global error state
      }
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
          className={`${fontClass} absolute bottom-5 right-5 z-30 flex h-[540px] w-[380px] flex-col overflow-hidden rounded-xl border border-[#d4d4d8] bg-white text-[#27272a] shadow-[0_24px_60px_rgba(24,24,27,0.18)]`}
        >
          {/* Header */}
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#e4e4e7] px-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#18181b] text-white">
                <Sparkles className="size-3.5" />
              </span>
              <div className="leading-tight">
                <div className="text-xs font-semibold text-[#18181b]">
                  AI assistant
                </div>
                <div className="text-[11px] text-[#71717a]">
                  Reads your uploaded documents
                </div>
              </div>
            </div>
            <button
              onClick={() => setChatOpen(false)}
              aria-label="Close assistant"
              className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-[#71717a] transition-colors hover:bg-[#f4f4f5] hover:text-[#18181b]"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-2.5 overflow-auto bg-[#f5f5f6] p-3.5">
            {chatMessages.length === 0 && !typeIndicator ? (
              <p className="px-6 py-10 text-center text-[11px] leading-relaxed text-[#71717a]">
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
                  <span className="mr-2 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border border-[#e4e4e7] bg-white text-[#52525b]">
                    <Sparkles className="size-3" />
                  </span>
                )}
                <div
                  className={`max-w-[80%] whitespace-pre-wrap rounded-xl px-3 py-2 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "rounded-br-sm border border-[#fed7aa] bg-[#fff7ed] text-[#27272a]"
                      : "rounded-bl-sm border border-[#e4e4e7] bg-white text-[#27272a]"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {typeIndicator && (
              <div className="flex justify-start">
                <span className="mr-2 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border border-[#e4e4e7] bg-white text-[#52525b]">
                  <Sparkles className="size-3" />
                </span>
                <div
                  className="flex items-center gap-1 rounded-xl rounded-bl-sm border border-[#e4e4e7] bg-white px-3 py-2.5"
                  aria-label="Assistant is typing"
                >
                  <span className="size-1 animate-pulse rounded-full bg-[#a1a1aa]" />
                  <span className="size-1 animate-pulse rounded-full bg-[#a1a1aa] [animation-delay:150ms]" />
                  <span className="size-1 animate-pulse rounded-full bg-[#a1a1aa] [animation-delay:300ms]" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="shrink-0 border-t border-[#e4e4e7] bg-white p-2.5">
            <div className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submitMessage();
                }}
                placeholder="Ask about your documents…"
                className="h-8 flex-1 rounded-lg border border-[#d4d4d8] bg-white px-2.5 text-xs text-[#27272a] outline-none transition-colors placeholder:text-[#a1a1aa] focus:border-[#c2410c] focus:ring-2 focus:ring-[#c2410c]/10"
              />
              <button
                onClick={() => submitMessage()}
                disabled={!canSend}
                aria-label="Send message"
                className="flex size-8 cursor-pointer items-center justify-center rounded-lg bg-[#c2410c] text-white transition-colors hover:bg-[#9a3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]/30 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating open button */}
      {!chatOpen && (
        <button
          onClick={() => setChatOpen(true)}
          aria-label="Open assistant"
          className="absolute bottom-5 right-5 z-20 flex size-10 cursor-pointer items-center justify-center rounded-full bg-[#18181b] text-white shadow-[0_12px_30px_rgba(24,24,27,0.25)] transition-colors hover:bg-[#27272a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]/40"
        >
          <Sparkles className="size-4" />
        </button>
      )}
    </>
  );
}
