import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { captureError } from "@/common/monitoring/monitoring";

// LoadError lives in its own file now. Re-exported so any existing import of
// it from this file keeps working.
export { LoadError } from "@/common/components/loadError";

type Props = {
  children: ReactNode;
  // When this changes (for example the route's pathname) a shown error is
  // cleared, so moving to another page gives it a fresh try
  resetKey?: unknown;
};

type State = { error: Error | null };

/**
 * Catches an error thrown while rendering anything below it, so the user sees
 * a message and a way out instead of a blank screen. It does NOT catch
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
        className="flex h-full min-h-64 w-full flex-1 items-center justify-center bg-[#151515] p-6 font-['Inter',ui-sans-serif,system-ui,sans-serif] text-xs tracking-[-0.01em]"
      >
        <div className="w-full max-w-sm rounded-[10px] border border-[#2a2a2a] bg-[#1f1f1f] p-5 text-center">
          <h1 className="text-sm font-semibold text-[#f2efe6]">
            Something went wrong
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#a8a496]">
            This page hit an unexpected error. Your data is safe. Try again, or
            reload the page.
          </p>
          {import.meta.env.DEV ? (
            <pre className="mt-3 max-h-32 overflow-auto rounded-lg border border-[#2a2a2a] bg-[#151515] p-2 text-left text-[11px] text-[#ff8a7a]">
              {error.message}
            </pre>
          ) : null}
          <div className="mt-4 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => this.setState({ error: null })}
              className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#2e2e2e] bg-transparent px-3 text-xs font-medium text-[#f2efe6] transition-colors hover:bg-[#262626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex h-8 cursor-pointer items-center rounded-lg bg-[#f4e0ad] px-3 text-xs font-semibold text-[#1f1f1f] transition-colors hover:bg-[#fff1cc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40"
            >
              Reload page
            </button>
          </div>
        </div>
      </div>
    );
  }
}