import {
  emptyMessage,
  secondaryButton,
} from "@/modules/dashboard/components/darkTheme";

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
      <p className={emptyMessage}>{message}</p>
      {onRetry ? (
        <button onClick={onRetry} className={`${secondaryButton} mb-4`}>
          Try again
        </button>
      ) : null}
    </div>
  );
}