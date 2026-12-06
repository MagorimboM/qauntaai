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
      <p className="text-xs text-[#ff8a7a]">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-7 cursor-pointer items-center rounded-lg border border-[#2e2e2e] bg-transparent px-3 text-xs font-medium text-[#f2efe6] transition-colors hover:bg-[#262626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4e0ad]/30"
        >
          Try again
        </button>
      ) : null}
    </div>
  );
}