import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { globalErrorState } from "@/common/storage/globalState";

// Wraps the signed-in app and shows a blocking message when a request to the
// backend fails. The failure is recorded in global state by the API client
// (apiClient); this component only displays it and lets the person dismiss it.
// It adds no element of its own around the page, so the page keeps its own
// layout and its own <main>.
//
// Errors thrown while a page RENDERS are not recorded here: those are caught
// by ErrorBoundary.
export function GlobalErrorComp({ children }: { children: ReactNode }) {
  const clearGlobalError = globalErrorState((state) => state.clearGlobalError);
  const globalErrorMessage = globalErrorState(
    (state) => state.globalErrorMessage,
  );
  const okButtonRef = useRef<HTMLButtonElement>(null);
  const isOpen = globalErrorMessage != null;

  // Move focus to OK when the message appears, and let Escape dismiss it
  useEffect(() => {
    if (!isOpen) return;
    okButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") clearGlobalError();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, clearGlobalError]);

  return (
    <>
      {children}

      {globalErrorMessage != null ? (
        // z-60: above every other modal (the shadcn dialogs sit at z-50)
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-[#18181b]/30 p-4 font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em] backdrop-blur-sm">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="global-error-title"
            aria-describedby="global-error-message"
            className="flex w-full max-w-md items-start gap-3 rounded-xl border border-[#d4d4d8] bg-white p-4 text-[#27272a] shadow-[0_24px_60px_rgba(24,24,27,0.18)]"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#fef2f2] text-[#b91c1c]">
              <AlertCircle className="size-4" />
            </span>

            <div className="min-w-0 flex-1">
              <h2
                id="global-error-title"
                className="text-xs font-semibold text-[#18181b]"
              >
                {globalErrorMessage.type}
                <span className="font-normal text-[#71717a]">
                  {" "}
                  — {globalErrorMessage.code}
                </span>
              </h2>
              <p
                id="global-error-message"
                className="mt-1 text-xs leading-relaxed text-[#52525b]"
              >
                {globalErrorMessage.message}
              </p>
            </div>

            <button
              ref={okButtonRef}
              type="button"
              onClick={() => clearGlobalError()}
              className="inline-flex h-8 shrink-0 cursor-pointer items-center rounded-lg border border-[#d4d4d8] bg-white px-3 text-xs font-medium text-[#27272a] transition-colors hover:bg-[#f4f4f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]/30"
            >
              OK
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}