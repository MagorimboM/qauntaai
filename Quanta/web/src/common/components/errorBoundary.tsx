import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { captureError } from "@/common/monitoring/monitoring";

type Props = {
  children: ReactNode;
  // When this changes (for example the route's pathname) a shown error is
  // cleared, so moving to another page gives it a fresh try
  resetKey?: unknown;
};

type State = { error: Error | null };

/**
 * Catches an error thrown while rendering anything below it, so the user sees
 * a message and a way out instead of a blank white screen. It does NOT catch
 * errors in event handlers or in async code (try/catch is for those).
 *
 * Use it twice: once around the routed pages (with `resetKey`), once around
 * the whole app as a last resort. Put it at @/common/components/errorBoundary.tsx.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    captureError(error, { componentStack: info.componentStack });
  }

  componentDidUpdate(prev: Props) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div
        role="alert"
        className="flex h-full min-h-64 w-full flex-1 items-center justify-center bg-[#f5f5f6] p-6 font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em]"
      >
        <div className="w-full max-w-sm rounded-xl border border-[#d4d4d8] bg-white p-5 text-center">
          <h1 className="text-sm font-semibold text-[#18181b]">
            Something went wrong
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#52525b]">
            This page hit an unexpected error. Your data is safe. Try again, or
            reload the page.
          </p>
          {import.meta.env.DEV ? (
            <pre className="mt-3 max-h-32 overflow-auto rounded-lg bg-[#fef2f2] p-2 text-left text-[11px] text-[#b91c1c]">
              {error.message}
            </pre>
          ) : null}
          <div className="mt-4 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => this.setState({ error: null })}
              className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#d4d4d8] bg-white px-3 text-xs font-medium text-[#27272a] transition-colors hover:bg-[#f4f4f5]"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex h-8 cursor-pointer items-center rounded-lg bg-[#c2410c] px-3 text-xs font-medium text-white transition-colors hover:bg-[#9a3412]"
            >
              Reload page
            </button>
          </div>
        </div>
      </div>
    );
  }
}

// Shown in place of a list when its request FAILED, so a failure never looks
// like "you have nothing yet". Put it at @/common/components/loadError.tsx.
export function LoadError({
  message = "Couldn't load this.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex w-full flex-1 flex-col items-center justify-center gap-2.5 px-3 py-10 text-center"
    >
      <p className="text-xs text-[#b91c1c]">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-7 cursor-pointer items-center rounded-lg border border-[#d4d4d8] bg-white px-3 text-xs font-medium text-[#27272a] transition-colors hover:bg-[#f4f4f5]"
        >
          Try again
        </button>
      ) : null}
    </div>
  );
}