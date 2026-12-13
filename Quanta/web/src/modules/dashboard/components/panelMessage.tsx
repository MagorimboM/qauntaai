/**
 * panelMessage.tsx
 *
 * PanelMessage: a line of text inside a dashboard panel. It shows an empty
 * state, or, when given an onRetry function, a load failure with a "Try again"
 * button.
 */

// A line of text inside a dashboard panel: an empty state ("Nothing is
// overdue.") or, with onRetry, a load failure with a "Try again" button.
// (The shared LoadError is still the light version, so the dark dashboard has
// its own.)
export function PanelMessage({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 py-2">
      <p className="px-5 py-10 text-center text-[13px] text-[#a8a496]">
        {message}
      </p>
      {onRetry ? (
        <button
          onClick={onRetry}
          className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[2px] border border-[#3a3a3a] bg-transparent px-3.5 text-sm font-medium text-[#f2efe6] transition-colors hover:bg-[#262626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/40 disabled:cursor-not-allowed disabled:opacity-50 mb-4"
        >
          Try again
        </button>
      ) : null}
    </div>
  );
}